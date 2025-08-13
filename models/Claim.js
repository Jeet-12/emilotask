const mongoose = require('mongoose');

const claimSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  posts: [{
    post: { type: mongoose.Schema.Types.ObjectId, ref: 'Post', required: true },
    views: { type: Number, required: true },
    likes: { type: Number, required: true },
    mediaProof: { type: String, required: true }
  }],
  expectedEarnings: { type: Number, required: true },
  approvedEarnings: { type: Number },
  deductions: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Deduction' }],
  status: { 
    type: String, 
    enum: ['pending', 'deducted', 'confirmed', 'approved', 'rejected'], 
    default: 'pending' 
  },
  accountApprover: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  adminApprover: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  locked: { type: Boolean, default: false },
  lockedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, {
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

claimSchema.virtual('totalDeductions').get(function() {
  if (!this.deductions || this.deductions.length === 0) return 0;
  return this.deductions.reduce((sum, deduction) => sum + deduction.amount, 0);
});

module.exports = mongoose.model('Claim', claimSchema);