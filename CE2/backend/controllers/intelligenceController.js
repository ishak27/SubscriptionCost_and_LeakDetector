const mongoose = require('mongoose');
const Subscription = require('../models/Subscription');
const PriceHistory = require('../models/PriceHistory');
const CancellationRequest = require('../models/CancellationRequest');
const Notification = require('../models/Notification');

const monthly = (amount, cycle) => cycle === 'weekly' ? amount * 52 / 12 : cycle === 'yearly' ? amount / 12 : amount;
const validId = (id) => mongoose.Types.ObjectId.isValid(id);

exports.priceHistory = async (req, res, next) => {
  try {
    const filter = { user: req.user._id };
    if (req.query.subscriptionId && validId(req.query.subscriptionId)) filter.subscription = req.query.subscriptionId;
    const history = await PriceHistory.find(filter).sort({ recordedAt: -1 }).limit(300);
    const grouped = {};
    history.forEach((item) => { const key = String(item.subscription); (grouped[key] ||= []).push(item); });
    const changes = Object.values(grouped).map((items) => {
      const latest = items[0]; const previous = items.find((x) => x.previousAmount != null);
      if (!previous) return null;
      const oldMonthly = monthly(previous.previousAmount, previous.previousBillingCycle || latest.billingCycle);
      const newMonthly = monthly(latest.amount, latest.billingCycle);
      return { subscriptionId: latest.subscription, name: latest.subscriptionName, previousAmount: previous.previousAmount, currentAmount: latest.amount, billingCycle: latest.billingCycle, monthlyIncrease: +(newMonthly-oldMonthly).toFixed(2), annualIncrease: +((newMonthly-oldMonthly)*12).toFixed(2), percentageIncrease: oldMonthly ? +(((newMonthly-oldMonthly)/oldMonthly)*100).toFixed(2) : 0, recordedAt: latest.recordedAt, history: items };
    }).filter(Boolean);
    res.json({ history, changes });
  } catch (error) { next(error); }
};
exports.addPriceRecord = async (req, res, next) => {
  try {
    const { subscriptionId, amount, billingCycle } = req.body;
    if (!validId(subscriptionId) || !Number.isFinite(Number(amount)) || Number(amount) <= 0 || !['weekly','monthly','yearly'].includes(billingCycle)) return res.status(400).json({ message: 'Provide a valid subscription, amount and billing cycle.' });
    const sub = await Subscription.findOne({ _id: subscriptionId, user: req.user._id });
    if (!sub) return res.status(404).json({ message: 'Subscription not found.' });
    const previousAmount = sub.cost; const previousBillingCycle = sub.billingCycle;
    sub.cost = Number(amount); sub.billingCycle = billingCycle; await sub.save();
    const record = await PriceHistory.create({ user: req.user._id, subscription: sub._id, subscriptionName: sub.name, amount: sub.cost, billingCycle, previousAmount, previousBillingCycle, source: 'user-updated' });
    const delta = monthly(Number(amount), billingCycle) - monthly(previousAmount, previousBillingCycle);
    if (delta > 0) await Notification.create({ user: req.user._id, subscription: sub._id, type: 'price-hike', title: `${sub.name} price increased`, message: `Your recorded price increased by ${delta.toFixed(2)} per month. Review the new cost.`, dueKey: `price-${record._id}` });
    res.status(201).json({ message: 'Price history updated.', record, subscription: sub, monthlyIncrease: +delta.toFixed(2) });
  } catch (error) { next(error); }
};

exports.trials = async (req,res,next) => { try { const trials=await Subscription.find({user:req.user._id,subscriptionType:'trial'}).sort({trialEndDate:1}); res.json({trials}); } catch(e){next(e);} };
exports.cancellations = async (req,res,next) => { try { const requests=await CancellationRequest.find({user:req.user._id}).sort({updatedAt:-1}); res.json({requests}); } catch(e){next(e);} };
exports.saveCancellation = async (req,res,next) => { try { const {subscriptionId,status,notes,cancellationLink}=req.body; if(!validId(subscriptionId)||!['not-started','in-progress','cancelled'].includes(status)) return res.status(400).json({message:'Invalid cancellation details.'}); const sub=await Subscription.findOne({_id:subscriptionId,user:req.user._id}); if(!sub) return res.status(404).json({message:'Subscription not found.'}); let safeLink=''; if(cancellationLink){try{const parsed=new URL(cancellationLink);if(!['http:','https:'].includes(parsed.protocol))return res.status(400).json({message:'Cancellation link must use http or https.'});safeLink=parsed.toString();}catch{return res.status(400).json({message:'Enter a valid cancellation URL.'});}} const request=await CancellationRequest.findOneAndUpdate({user:req.user._id,subscription:sub._id},{user:req.user._id,subscription:sub._id,subscriptionName:sub.name,status,nextRenewalDate:sub.renewalDate,monthlySavings:monthly(sub.cost,sub.billingCycle),notes:notes||'',cancellationLink:safeLink,completedAt:status==='cancelled'?new Date():null},{new:true,upsert:true,runValidators:true}); sub.cancellationStatus=status; if(status==='cancelled'){sub.status='cancelled';sub.cancelledAt=new Date();if(sub.subscriptionType==='trial')sub.trialStatus='cancelled';} else if(sub.status==='cancelled'){sub.status='active';sub.cancelledAt=null;if(sub.subscriptionType==='trial')sub.trialStatus='active';} sub.cancellationNotes=notes||''; await sub.save(); res.json({message:'Cancellation progress saved.',request,subscription:sub}); } catch(e){next(e);} };
exports.notifications = async (req,res,next) => { try { const notifications=await Notification.find({user:req.user._id}).sort({createdAt:-1}).limit(100); res.json({notifications}); } catch(e){next(e);} };
exports.markNotification = async (req,res,next) => { try { const notification=await Notification.findOneAndUpdate({_id:req.params.id,user:req.user._id},{read:true},{new:true}); if(!notification) return res.status(404).json({message:'Notification not found.'}); res.json({notification}); } catch(e){next(e);} };
