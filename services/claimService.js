const Claim = require('../models/Claim');
const Deduction = require('../models/Deduction');
const Report = require('../models/Report');
const User = require('../models/User');
const { getIO } = require('./socketService');
const { logAction } = require('../utils/logger');
const mongoose = require('mongoose');

class ClaimService {
  static async submitClaim(userId, posts) {
  // Validate posts
if (!posts.every(p => mongoose .Types.ObjectId.isValid(p.post))) {
    throw new Error('One or more post IDs are invalid');
  }

  // Validate each post
  posts.forEach(post => {
    if (!post.post || !post.views || !post.likes || !post.mediaProof) {
      throw new Error('Each post must include post ID, views, likes and mediaProof');
    }
  });

  // Calculate earnings
  const expectedEarnings = posts.reduce((sum, post) => {
    return sum + (post.views * 0.001) + (post.likes * 0.01);
  }, 0);
  
  const claim = new Claim({
    user: userId,
    posts,
    expectedEarnings,
    status: 'pending'
  });
  
  await claim.save();
  
  // Add claim to user's claims
  await User.findByIdAndUpdate(userId, {
    $push: { claims: claim._id }
  });
  
  logAction('claim_submitted', userId, { claimId: claim._id });
  
  return claim;
}
  
  static async applyDeduction(claimId, accountId, amount, reason) {
    const claim = await Claim.findById(claimId);
    if (!claim) throw new Error('Claim not found');
    
    if (claim.status !== 'pending') {
      throw new Error('Claim cannot be deducted in its current state');
    }
    
    const deduction = new Deduction({
      claim: claimId,
      amount,
      reason,
      createdBy: accountId
    });
    
    await deduction.save();
    
    claim.deductions.push(deduction._id);
    claim.status = 'deducted';
    claim.accountApprover = accountId;
    await claim.save();
    
    // Notify user via WebSocket
    const io = getIO();
    io.to(`user_${claim.user}`).emit('claimUpdated', {
      claimId,
      status: 'deducted',
      deduction: { amount, reason }
    });
    
    logAction('deduction_applied', accountId, { claimId, amount, reason });
    
    return claim;
  }
  
  static async respondToDeduction(claimId, userId, accept) {
    const claim = await Claim.findById(claimId).populate('deductions');
    if (!claim) throw new Error('Claim not found');
    
    if (claim.user.toString() !== userId) {
      throw new Error('Unauthorized action');
    }
    
    if (claim.status !== 'deducted') {
      throw new Error('Claim is not in deducted state');
    }
    
    if (accept) {
      // Update all deductions to accepted
      await Deduction.updateMany(
        { _id: { $in: claim.deductions } },
        { $set: { status: 'accepted' } }
      );
      
      claim.status = 'confirmed';
      await claim.save();
      
      logAction('deduction_accepted', userId, { claimId });
    } else {
      // Update all deductions to rejected
      await Deduction.updateMany(
        { _id: { $in: claim.deductions } },
        { $set: { status: 'rejected' } }
      );
      
      claim.status = 'pending';
      claim.deductions = [];
      await claim.save();
      
      logAction('deduction_rejected', userId, { claimId });
    }
    
    return claim;
  }
  
  static async approveClaim(claimId, approverId, role) {
    const claim = await Claim.findById(claimId).populate('deductions');
    if (!claim) throw new Error('Claim not found');
    
    if (role === 'account') {
      if (claim.status !== 'pending') {
        throw new Error('Account can only approve pending claims');
      }
      claim.status = 'approved';
      claim.accountApprover = approverId;
    } else if (role === 'admin') {
      if (claim.status !== 'confirmed') {
        throw new Error('Admin can only approve confirmed claims');
      }
      claim.status = 'approved';
      claim.adminApprover = approverId;
      
      // Generate final report
      await this.generateFinalReport(claim);
    } else {
      throw new Error('Invalid role for approval');
    }
    
    await claim.save();
    
    // Unlock claim if it was locked
    if (claim.locked) {
      const io = getIO();
      io.emit('claimUnlocked', claimId);
    }
    
    logAction('claim_approved', approverId, { claimId, role });
    
    return claim;
  }
  
  static async generateFinalReport(claim) {
    const totalDeductions = claim.deductions.reduce((sum, deduction) => {
      return sum + deduction.amount;
    }, 0);
    
    const approvedAmount = claim.expectedEarnings - totalDeductions;
    
    const report = new Report({
      claim: claim._id,
      user: claim.user,
      approvedAmount,
      totalDeductions,
      accountApprover: claim.accountApprover,
      adminApprover: claim.adminApprover
    });
    
    await report.save();
    
    logAction('report_generated', claim.adminApprover, { claimId: claim._id });
    
    return report;
  }
  
  static async getFilteredClaims(filters) {
    let query = Claim.find();
    
    // Apply filters
    if (filters.status) {
      query = query.where('status').equals(filters.status);
    }
    
    if (filters.userId) {
      query = query.where('user').equals(filters.userId);
    }
    
    if (filters.hasDeductions) {
      query = query.where('deductions').exists(filters.hasDeductions);
    }
    
    if (filters.minAmount) {
      query = query.where('expectedEarnings').gte(filters.minAmount);
    }
    
    if (filters.maxAmount) {
      query = query.where('expectedEarnings').lte(filters.maxAmount);
    }
    
    if (filters.startDate && filters.endDate) {
      query = query.where('createdAt')
        .gte(new Date(filters.startDate))
        .lte(new Date(filters.endDate));
    }
    
    // Apply sorting
    if (filters.sortBy) {
      const sortOrder = filters.sortOrder === 'desc' ? '-' : '';
      query = query.sort(`${sortOrder}${filters.sortBy}`);
    } else {
      query = query.sort('-createdAt');
    }
    
    // Apply pagination
    if (filters.page && filters.limit) {
      const skip = (filters.page - 1) * filters.limit;
      query = query.skip(skip).limit(filters.limit);
    }
    
    return await query.populate('user', 'username email')
      .populate('accountApprover', 'username')
      .populate('adminApprover', 'username')
      .populate('deductions')
      .populate('posts.post', 'content mediaUrl');
  }
}

module.exports = ClaimService;