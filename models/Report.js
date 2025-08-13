const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  claim: { type: mongoose.Schema.Types.ObjectId, ref: 'Claim', required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  approvedAmount: { type: Number, required: true },
  totalDeductions: { type: Number, required: true },
  accountApprover: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  adminApprover: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  finalizedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Report', reportSchema);