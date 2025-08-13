const { body, validationResult } = require('express-validator');
const User = require('../models/User');

exports.validateRegister = [
  body('username')
    .trim()
    .notEmpty().withMessage('Username is required')
    .isLength({ min: 3 }).withMessage('Username must be at least 3 characters')
    .custom(async username => {
      const user = await User.findOne({ username });
      if (user) {
        throw new Error('Username already in use');
      }
    }),
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email')
    .custom(async email => {
      const user = await User.findOne({ email });
      if (user) {
        throw new Error('Email already in use');
      }
    }),
  body('password')
    .trim()
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role')
    .optional()
    .isIn(['user', 'account', 'admin']).withMessage('Invalid role')
];

exports.validateLogin = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email'),
  body('password')
    .trim()
    .notEmpty().withMessage('Password is required')
];

exports.validatePost = [
  body('content')
    .trim()
    .notEmpty().withMessage('Content is required')
    .isLength({ min: 10 }).withMessage('Content must be at least 10 characters'),
  body('mediaUrl')
    .optional()
    .isURL().withMessage('Media URL must be a valid URL')
];

exports.validateClaim = [
  body('posts')
    .isArray({ min: 1 }).withMessage('At least one post must be selected')
    .custom(posts => {
      return posts.every(post => 
        post.postId && post.views !== undefined && post.likes !== undefined
      );
    }).withMessage('Each post must have postId, views, and likes')
];

exports.validateDeduction = [
  body('amount')
    .isFloat({ gt: 0 }).withMessage('Amount must be greater than 0'),
  body('reason')
    .trim()
    .notEmpty().withMessage('Reason is required')
    .isLength({ min: 10 }).withMessage('Reason must be at least 10 characters')
];

exports.handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      success: false, 
      errors: errors.array() 
    });
  }
  next();
};