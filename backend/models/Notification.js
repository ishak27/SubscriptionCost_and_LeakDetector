const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  subscription: { type: mongoose.Schema.Types.ObjectId, ref: 'Subscription', default: null },
  type: { type: String, enum: ['trial-reminder','price-hike','unexpected-charge','system'], default: 'system' },
  title: { type: String, required: true },
  message: { type: String, required: true },
  dueKey: { type: String, default: '' },
  read: { type: Boolean, default: false }
}, { timestamps: true });
schema.index({ user: 1, dueKey: 1 }, { unique: true, sparse: true });
module.exports = mongoose.model('Notification', schema);
