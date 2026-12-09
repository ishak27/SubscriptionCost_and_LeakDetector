const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  subscription: { type: mongoose.Schema.Types.ObjectId, ref: 'Subscription', required: true, index: true },
  subscriptionName: { type: String, required: true, trim: true },
  amount: { type: Number, required: true, min: 0 },
  billingCycle: { type: String, enum: ['weekly','monthly','yearly'], required: true },
  previousAmount: { type: Number, default: null },
  previousBillingCycle: { type: String, default: null },
  recordedAt: { type: Date, default: Date.now },
  source: { type: String, enum: ['initial-record','user-updated','imported'], default: 'user-updated' }
}, { timestamps: true });
schema.index({ user: 1, subscription: 1, recordedAt: -1 });
module.exports = mongoose.model('PriceHistory', schema);
