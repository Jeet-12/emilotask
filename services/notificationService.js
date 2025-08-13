const User = require('../models/User');
const { getIO } = require('./socketService');
const { logAction } = require('../utils/logger');

class NotificationService {
  static async sendNotification(userId, message, data = {}) {
    try {
      const user = await User.findById(userId);
      if (!user) return;
      
      const io = getIO();
      io.to(`user_${userId}`).emit('notification', { message, ...data });
      
      logAction('notification_sent', null, { userId, message });
    } catch (err) {
      console.error('Error sending notification:', err);
    }
  }
  
  static async broadcastToRole(role, message, data = {}) {
    try {
      const users = await User.find({ role });
      const io = getIO();
      
      users.forEach(user => {
        io.to(`user_${user._id}`).emit('notification', { message, ...data });
      });
      
      logAction('broadcast_notification', null, { role, message });
    } catch (err) {
      console.error('Error broadcasting notification:', err);
    }
  }
}

module.exports = NotificationService;