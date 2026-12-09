
const mongoose = require('mongoose');

const Subscription = require('../models/Subscription');
const PriceHistory = require('../models/PriceHistory');
const Notification = require('../models/Notification');

// Convert subscription cost into monthly cost
const monthly = (amount, cycle) => {
  if (cycle === 'weekly') return amount * 52 / 12;
  if (cycle === 'yearly') return amount / 12;
  return amount;
};

// Validate MongoDB ObjectId
const validId = (id) => {
  return (
    typeof id === 'string' &&
    mongoose.Types.ObjectId.isValid(id) &&
    String(new mongoose.Types.ObjectId(id)) === id
  );
};

// Prepare subscription data
function cleanInput(body, partial = false) {
  const data = {};

  const fields = [
    'name',
    'category',
    'billingCycle',
    'renewalDate',
    'paymentMethod',
    'cardLast4',
    'subscriptionType',
    'trialStartDate',
    'trialEndDate',
    'expectedPostTrialCost',
    'trialStatus',
    'reminderPreferences',
    'status',
    'cancellationStatus',
    'cancelledAt',
    'cancellationNotes'
  ];

  fields.forEach((key) => {
    if (!partial || body[key] !== undefined) {
      if (body[key] !== undefined) {
        data[key] = body[key];
      }
    }
  });

  if (!partial || body.cost !== undefined) {
    if (body.cost !== undefined && body.cost !== '') {
      data.cost = Number(body.cost);
    } else if (!partial) {
      data.cost = NaN;
    }
  }

  // Handle optional empty dates
  ['trialStartDate', 'trialEndDate', 'cancelledAt'].forEach((key) => {
    if (data[key] === '') {
      data[key] = null;
    }
  });

  if (data.expectedPostTrialCost === '') {
    data.expectedPostTrialCost = null;
  } else if (data.expectedPostTrialCost !== undefined) {
    data.expectedPostTrialCost = Number(data.expectedPostTrialCost);
  }

  // Trial subscriptions do not require payment details
  if (data.subscriptionType === 'trial') {
    data.paymentMethod = '';
    data.cardLast4 = '';
  }

  return data;
}

// CREATE SUBSCRIPTION
exports.create = async (req, res, next) => {
  try {
    if (!req.user || !req.user._id) {
      return res.status(401).json({
        message: 'Authentication required.'
      });
    }

    const input = cleanInput(req.body);

    if (
      !input.name ||
      !input.category ||
      !input.billingCycle ||
      !input.renewalDate ||
      !Number.isFinite(input.cost) ||
      input.cost <= 0
    ) {
      return res.status(400).json({
        message: 'Please provide valid subscription details.'
      });
    }

    const subscription = await Subscription.create({
      ...input,
      user: req.user._id
    });

    // Record initial price
    await PriceHistory.create({
      user: req.user._id,
      subscription: subscription._id,
      subscriptionName: subscription.name,
      amount: subscription.cost,
      billingCycle: subscription.billingCycle,
      recordedAt: new Date(),
      source: 'initial-record'
    });

    return res.status(201).json({
      message: 'Subscription created successfully.',
      subscription
    });

  } catch (error) {
    next(error);
  }
};

// GET ALL SUBSCRIPTIONS
exports.list = async (req, res, next) => {
  try {
    if (!req.user || !req.user._id) {
      return res.status(401).json({
        message: 'Authentication required.'
      });
    }

    const subscriptions = await Subscription.find({
      user: req.user._id
    }).sort({ createdAt: -1 });

    return res.json({
      subscriptions
    });

  } catch (error) {
    next(error);
  }
};

// GET SINGLE SUBSCRIPTION
exports.getOne = async (req, res, next) => {
  try {
    const id = req.params.id;

    if (!validId(id)) {
      return res.status(400).json({
        message: 'Invalid subscription ID.'
      });
    }

    const subscription = await Subscription.findOne({
      _id: id,
      user: req.user._id
    });

    if (!subscription) {
      return res.status(404).json({
        message: 'Subscription not found.'
      });
    }

    return res.json({
      subscription
    });

  } catch (error) {
    next(error);
  }
};

// UPDATE SUBSCRIPTION
exports.update = async (req, res, next) => {
  try {
    const id = req.params.id;

    if (!validId(id)) {
      return res.status(400).json({
        message: 'Invalid subscription ID.'
      });
    }

    const existing = await Subscription.findOne({
      _id: id,
      user: req.user._id
    });

    if (!existing) {
      return res.status(404).json({
        message: 'Subscription not found.'
      });
    }

    const input = cleanInput(req.body, true);

    // Preserve existing values when fields are not provided
    const oldCost = existing.cost;
    const oldCycle = existing.billingCycle;

    Object.assign(existing, input);

    await existing.save();

    // Record price changes only when cost or billing cycle changes
    const priceChanged =
      Number(existing.cost) !== Number(oldCost) ||
      existing.billingCycle !== oldCycle;

    if (priceChanged) {
      const record = await PriceHistory.create({
        user: req.user._id,
        subscription: existing._id,
        subscriptionName: existing.name,
        amount: existing.cost,
        billingCycle: existing.billingCycle,
        previousAmount: oldCost,
        previousBillingCycle: oldCycle,
        recordedAt: new Date(),
        source: 'user-updated'
      });

      const increase =
        monthly(existing.cost, existing.billingCycle) -
        monthly(oldCost, oldCycle);

      // Notify only when the monthly cost increases
      if (increase > 0) {
        await Notification.create({
          user: req.user._id,
          subscription: existing._id,
          type: 'price-hike',
          title: `${existing.name} price increased`,
          message: `Your recorded price increased by ${increase.toFixed(2)} per month. Review the new cost.`,
          dueKey: `price-${record._id}`
        });
      }
    }

    return res.json({
      message: 'Subscription updated successfully.',
      subscription: existing
    });

  } catch (error) {
    next(error);
  }
};

// DELETE SUBSCRIPTION
exports.remove = async (req, res, next) => {
  try {
    const id = req.params.id;

    if (!validId(id)) {
      return res.status(400).json({
        message: 'Invalid subscription ID.'
      });
    }

    const subscription = await Subscription.findOneAndDelete({
      _id: id,
      user: req.user._id
    });

    if (!subscription) {
      return res.status(404).json({
        message: 'Subscription not found.'
      });
    }

    return res.json({
      message: 'Subscription deleted successfully.'
    });

  } catch (error) {
    next(error);
  }
};
