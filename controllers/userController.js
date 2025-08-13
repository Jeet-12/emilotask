const User = require('../models/User');
const ErrorResponse = require('../utils/ErrorResponse');
const { logAction } = require('../utils/logger');
const bcrypt = require('bcrypt');

exports.getUsers = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      data: await User.find().select('-password')
    });
  } catch (err) {
    next(err);
  }
};

exports.getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password')
      .populate('posts')
      .populate('claims');

    if (!user) {
      return next(new ErrorResponse(`User not found with id of ${req.params.id}`, 404));
    }

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (err) {
    next(err);
  }
};

exports.updateUser = async (req, res, next) => {
  try {
    if (req.params.id !== req.user.id && req.user.role !== 'admin') {
      return next(new ErrorResponse(`User ${req.user.id} is not authorized to update this user`, 401));
    }

    if (req.body.password) {
      req.body.password = await bcrypt.hash(req.body.password, 12);
    }

    const user = await User.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    }).select('-password');

    logAction('user_updated', req.user.id, { userId: user._id });

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (err) {
    next(err);
  }
};

exports.deleteUser = async (req, res, next) => {
  try {
    if (req.params.id !== req.user.id && req.user.role !== 'admin') {
      return next(new ErrorResponse(`User ${req.user.id} is not authorized to delete this user`, 401));
    }

    const user = await User.findByIdAndDelete(req.params.id);

    logAction('user_deleted', req.user.id, { userId: user._id });

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (err) {
    next(err);
  }
};