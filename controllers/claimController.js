const Claim = require('../models/Claim');
const mongoose = require('mongoose');
const Deduction = require('../models/Deduction');
const ErrorResponse = require('../utils/ErrorResponse');
const { getIO } = require('../services/socketService');
const { logAction } = require('../utils/logger');
const ClaimService = require('../services/claimService');

exports.getClaims = async (req, res, next) => {
  try {
    // Filtering
    let query;
    let queryStr = JSON.stringify({ ...req.query });
    queryStr = queryStr.replace(/\b(gt|gte|lt|lte|in)\b/g, match => `$${match}`);
    
    query = Claim.find(JSON.parse(queryStr))
      .populate('user', 'username email')
      .populate('accountApprover', 'username')
      .populate('adminApprover', 'username')
      .populate('deductions')
      .populate('posts.post', 'content mediaUrl');

    // Sorting
    if (req.query.sort) {
      const sortBy = req.query.sort.split(',').join(' ');
      query = query.sort(sortBy);
    } else {
      query = query.sort('-createdAt');
    }

    // Pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 25;
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const total = await Claim.countDocuments();

    query = query.skip(startIndex).limit(limit);

    // Executing query
    const claims = await query;

    // Pagination result
    const pagination = {};
    if (endIndex < total) {
      pagination.next = {
        page: page + 1,
        limit
      };
    }

    if (startIndex > 0) {
      pagination.prev = {
        page: page - 1,
        limit
      };
    }

    res.status(200).json({
      success: true,
      count: claims.length,
      pagination,
      data: claims
    });
  } catch (err) {
    next(err);
  }
};

exports.getClaim = async (req, res, next) => {
  try {
    const claim = await Claim.findById(req.params.id)
      .populate('user', 'username email')
      .populate('accountApprover', 'username')
      .populate('adminApprover', 'username')
      .populate('deductions')
      .populate('posts.post', 'content mediaUrl');

    if (!claim) {
      return next(new ErrorResponse(`Claim not found with id of ${req.params.id}`, 404));
    }

    res.status(200).json({
      success: true,
      data: claim
    });
  } catch (err) {
    next(err);
  }
};


exports.createClaim = async (req, res, next) => {
  try {
    // Validate request body structure
    if (!req.body.posts || !Array.isArray(req.body.posts) || req.body.posts.length === 0) {
      return next(new ErrorResponse('A non-empty posts array is required', 400));
    }

    // Validate each post object
    const validatedPosts = req.body.posts.map((post, index) => {
      if (!post || typeof post !== 'object') {
        throw new Error(`Post at index ${index} is not a valid object`);
      }
      if (!post.postId && !post.post) {  // Accept either postId or post
        throw new Error(`Post at index ${index} is missing the post ID`);
      }
      
      const postId = post.postId || post.post;  // Use whichever exists
      
      if (!mongoose.Types.ObjectId.isValid(postId)) {
        throw new Error(`Invalid post ID format at index ${index}: ${postId}`);
      }
      return {
        post: postId,  // Use the ID
        views: Number(post.views) || 0,
        likes: Number(post.likes) || 0,
        mediaProof: post.mediaProof || ''
      };
    });

    const claim = await ClaimService.submitClaim(req.user.id, validatedPosts);

    res.status(201).json({
      success: true,
      data: claim
    });
  } catch (err) {
    next(new ErrorResponse(err.message, 400));
  }
};

exports.applyDeduction = async (req, res, next) => {
  try {
    const { amount, reason } = req.body;
    
    const claim = await ClaimService.applyDeduction(
      req.params.id,
      req.user.id,
      amount,
      reason
    );

    res.status(200).json({
      success: true,
      data: claim
    });
  } catch (err) {
    next(err);
  }
};

exports.respondToDeduction = async (req, res, next) => {
  try {
    const { accept } = req.body;
    
    const claim = await ClaimService.respondToDeduction(
      req.params.id,
      req.user.id,
      accept
    );

    res.status(200).json({
      success: true,
      data: claim
    });
  } catch (err) {
    next(err);
  }
};

exports.approveClaim = async (req, res, next) => {
  try {
    const claim = await ClaimService.approveClaim(
      req.params.id,
      req.user.id,
      req.user.role
    );

    res.status(200).json({
      success: true,
      data: claim
    });
  } catch (err) {
    next(err);
  }
};

exports.lockClaim = async (req, res, next) => {
  try {
    const io = getIO();
    io.emit('lockClaim', req.params.id);

    res.status(200).json({
      success: true,
      data: `Claim ${req.params.id} locked`
    });
  } catch (err) {
    next(err);
  }
};

exports.unlockClaim = async (req, res, next) => {
  try {
    const io = getIO();
    io.emit('unlockClaim', req.params.id);

    res.status(200).json({
      success: true,
      data: `Claim ${req.params.id} unlocked`
    });
  } catch (err) {
    next(err);
  }
};