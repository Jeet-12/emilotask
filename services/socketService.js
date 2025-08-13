const socketIO = require('socket.io');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Claim = require('../models/Claim');
const { logAction } = require('../utils/logger');

let io;

const initSocket = (server) => {
  io = socketIO(server, {
    cors: {
      origin: process.env.CLIENT_URL,
      methods: ["GET", "POST"]
    }
  });

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.query.token;
      if (!token) {
        throw new Error('Authentication error');
      }
      
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id);
      
      if (!user) {
        throw new Error('Authentication error');
      }
      
      socket.user = user;
      next();
    } catch (err) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.user._id}`);
    
    // Join user's room
    socket.join(`user_${socket.user._id}`);
    
    // Handle claim locking
    socket.on('lockClaim', async (claimId) => {
      try {
        const claim = await Claim.findById(claimId);
        if (!claim) {
          return socket.emit('lockError', { message: 'Claim not found' });
        }
        
        if (claim.locked && claim.lockedBy.toString() !== socket.user._id) {
          return socket.emit('lockError', {
            message: 'Claim is already locked by another user',
            lockedBy: claim.lockedBy
          });
        }
        
        claim.locked = true;
        claim.lockedBy = socket.user._id;
        await claim.save();
        
        // Notify all users about the lock
        io.emit('claimLocked', { claimId, lockedBy: socket.user._id });
        socket.emit('lockSuccess', claimId);
        
        logAction('claim_locked', socket.user._id, { claimId });
      } catch (err) {
        socket.emit('lockError', { message: err.message });
      }
    });
    
    // Handle claim unlocking
    socket.on('unlockClaim', async (claimId) => {
      try {
        const claim = await Claim.findById(claimId);
        if (!claim) {
          return socket.emit('error', { message: 'Claim not found' });
        }
        
        if (claim.lockedBy.toString() !== socket.user._id) {
          return socket.emit('error', { message: 'You cannot unlock this claim' });
        }
        
        claim.locked = false;
        claim.lockedBy = null;
        await claim.save();
        
        // Notify all users about the unlock
        io.emit('claimUnlocked', claimId);
        socket.emit('unlockSuccess', claimId);
        
        logAction('claim_unlocked', socket.user._id, { claimId });
      } catch (err) {
        socket.emit('error', { message: err.message });
      }
    });
    
    // Handle disconnection
    socket.on('disconnect', async () => {
      console.log(`User disconnected: ${socket.user._id}`);
      
      // Unlock all claims locked by this user
      await Claim.updateMany(
        { lockedBy: socket.user._id },
        { $set: { locked: false, lockedBy: null } }
      );
      
      io.emit('userDisconnected', socket.user._id);
      logAction('socket_disconnected', socket.user._id);
    });
  });

  return io;
};

const getIO = () => {
  if (!io) {
    throw new Error('Socket.io not initialized');
  }
  return io;
};

module.exports = { initSocket, getIO };