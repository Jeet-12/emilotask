const { verifyToken } = require('../config/jwt');
const User = require('../models/User');

module.exports = async (socket, next) => {
  try {
    const token = socket.handshake.query.token;
    if (!token) {
      throw new Error('Authentication error');
    }
    
    const decoded = verifyToken(token);
    const user = await User.findById(decoded.id);
    
    if (!user) {
      throw new Error('Authentication error');
    }
    
    socket.user = user;
    next();
  } catch (err) {
    next(new Error('Authentication error'));
  }
};