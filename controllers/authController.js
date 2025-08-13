const { generateToken } = require('../config/jwt');
const User = require('../models/User');
const ErrorResponse = require('../utils/ErrorResponse');
const { logAction } = require('../utils/logger');
const connectDB = require('../config/db');

exports.register = async (req, res, next) => {
  const { username, email, password, role } = req.body;

  try {
    await connectDB();
    // Create user
    const user = await User.create({ username, email, password, role });

    // Create token
    const token = generateToken(user._id, user.role);

    logAction('user_registered', user._id);

    res.status(201).json({
      success: true,
      token,
      data: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role
      }
    });
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  const { email, password } = req.body;

  try {
    // Check for user
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return next(new ErrorResponse('Invalid credentials', 401));
    }

    // Check if password matches
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return next(new ErrorResponse('Invalid credentials', 401));
    }

    // Create token
    const token = generateToken(user._id, user.role);

    logAction('user_logged_in', user._id);

    res.status(200).json({
      success: true,
      token,
      data: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role
      }
    });
  } catch (err) {
    next(err);
  }
};

exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (err) {
    next(err);
  }
};