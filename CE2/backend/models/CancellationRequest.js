const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  subscription: { type: mongoose.Schema.Types.ObjectId, ref: 'Subscription', required: true },
  subscriptionName: { type: String, required: true },
  status: { type: String, enum: ['not-started','in-progress','cancelled'], default: 'not-started' },
  nextRenewalDate: { type: Date, default: null },
  monthlySavings: { type: Number, default: 0 },
  notes: { type: String, maxlength: 2000, default: '' },
  cancellationLink: { type: String, default: '' },
  completedAt: { type: Date, default: null }
}, { timestamps: true });
module.exports = mongoose.model('CancellationRequest', schema);
