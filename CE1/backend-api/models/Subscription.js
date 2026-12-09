const mongoose = require('mongoose');

const priceHistorySchema = new mongoose.Schema({
  oldCost: { type: Number, required: true, min: 0 },
  newCost: { type: Number, required: true, min: 0 },
  changedAt: { type: Date, default: Date.now },
  note: { type: String, trim: true, maxlength: 250, default: '' }
}, { _id: true });

const reminderSentSchema = new mongoose.Schema({
  renewalDate: { type: Date, required: true },
  daysBefore: { type: Number, enum: [7, 3, 1], required: true },
  sentAt: { type: Date, default: Date.now }
}, { _id: false });

const subscriptionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 100 },
  category: { type: String, required: true, trim: true, maxlength: 60 },
  cost: { type: Number, required: true, min: 0.01 },
  billingCycle: { type: String, enum: ['weekly', 'monthly', 'yearly'], required: true },
  renewalDate: { type: Date, required: true },
  paymentMethod: { type: String, trim: true, default: '' },
  cardLast4: { type: String, match: [/^$|^\\d{4}$/, 'Enter only the last four digits'], default: '' },
  priceHistory: { type: [priceHistorySchema], default: [] },
  remindersSent: { type: [reminderSentSchema], default: [] }
}, { timestamps: true, toJSON: { virtuals: true, transform: (_doc, ret) => { ret.id = ret._id.toString(); if (ret.renewalDate) ret.renewalDate = new Date(ret.renewalDate).toISOString().slice(0, 10); delete ret._id; delete ret.__v; return ret; } } });

module.exports = mongoose.model('Subscription', subscriptionSchema);
