
const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },

    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },

    category: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60
    },

    cost: {
      type: Number,
      required: true,
      min: 0.01
    },

    billingCycle: {
      type: String,
      enum: ['weekly', 'monthly', 'yearly'],
      required: true
    },

    renewalDate: {
      type: Date,
      required: true
    },

    // Trial information
    subscriptionType: {
      type: String,
      enum: ['paid', 'trial'],
      default: 'paid'
    },

    trialStartDate: {
      type: Date,
      default: null
    },

    trialEndDate: {
      type: Date,
      default: null
    },

    expectedPostTrialCost: {
      type: Number,
      min: 0,
      default: null
    },

    trialStatus: {
      type: String,
      enum: ['active', 'converted', 'cancelled', 'expired'],
      default: 'active'
    },

    reminderPreferences: {
      threeDays: {
        type: Boolean,
        default: true
      },
      oneDay: {
        type: Boolean,
        default: true
      },
      expiryDay: {
        type: Boolean,
        default: true
      }
    },

    // Subscription status
    status: {
      type: String,
      enum: ['active', 'cancelled'],
      default: 'active'
    },

    // Cancellation tracking
    cancellationStatus: {
      type: String,
      enum: ['not-started', 'in-progress', 'cancelled'],
      default: 'not-started'
    },

    cancelledAt: {
      type: Date,
      default: null
    },

    cancellationNotes: {
      type: String,
      default: '',
      maxlength: 2000
    },

    // Payment information
    paymentMethod: {
      type: String,
      trim: true,
      default: ''
    },

    cardLast4: {
      type: String,
      match: [/^$|^\d{4}$/, 'Enter only the last four digits'],
      default: ''
    }
  },
  {
    timestamps: true,

    toJSON: {
      virtuals: true,

      transform: (doc, ret) => {
        // Keep both IDs for frontend and backend compatibility
        if (ret._id) {
          ret.id = ret._id.toString();
        }

        // Format dates safely
        const dateFields = [
          'renewalDate',
          'trialStartDate',
          'trialEndDate',
          'cancelledAt'
        ];

        dateFields.forEach(field => {
          if (ret[field]) {
            ret[field] = new Date(ret[field])
              .toISOString()
              .slice(0, 10);
          }
        });

        // Remove internal version field only
        delete ret.__v;

        return ret;
      }
    }
  }
);

module.exports = mongoose.model(
  'Subscription',
  subscriptionSchema
);
