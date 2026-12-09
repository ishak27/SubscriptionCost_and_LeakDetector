const nodemailer = require('nodemailer');
const Subscription = require('../models/Subscription');
const User = require('../models/User');

function daysBetween(dateA, dateB) {
  const a = new Date(dateA); a.setHours(0, 0, 0, 0);
  const b = new Date(dateB); b.setHours(0, 0, 0, 0);
  return Math.round((a - b) / 86400000);
}

function nextRenewalDate(subscription, now = new Date()) {
  const date = new Date(subscription.renewalDate);
  date.setHours(0, 0, 0, 0);
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  let guard = 0;
  while (date < today && guard < 1200) {
    if (subscription.billingCycle === 'weekly') date.setDate(date.getDate() + 7);
    else if (subscription.billingCycle === 'yearly') date.setFullYear(date.getFullYear() + 1);
    else date.setMonth(date.getMonth() + 1);
    guard += 1;
  }
  return date;
}

function getTransport() {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) return null;
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: String(process.env.SMTP_SECURE || 'false') === 'true',
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
  });
}

async function checkRenewals() {
  const transport = getTransport();
  if (!transport) {
    console.log('[renewal-reminders] SMTP is not configured; email reminders are paused.');
    return;
  }

  const subscriptions = await Subscription.find({})
    .populate('user', 'name email')
    .select('name cost billingCycle renewalDate remindersSent user');

  const today = new Date();
  for (const sub of subscriptions) {
    if (!sub.user || !sub.user.email || !sub.renewalDate) continue;
    const nextRenewal = nextRenewalDate(sub, today);
    if (nextRenewal.getTime() !== new Date(sub.renewalDate).setHours(0, 0, 0, 0)) {
      sub.renewalDate = nextRenewal;
      await sub.save();
    }
    const days = daysBetween(nextRenewal, today);
    if (![7, 3, 1].includes(days)) continue;
    const renewalKey = nextRenewal.toISOString().slice(0, 10);
    const alreadySent = sub.remindersSent.some((r) =>
      new Date(r.renewalDate).toISOString().slice(0, 10) === renewalKey && r.daysBefore === days
    );
    if (alreadySent) continue;

    const currency = process.env.REMINDER_CURRENCY || 'your selected currency';
    await transport.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to: sub.user.email,
      subject: `Cove reminder: ${sub.name} renews in ${days} day${days === 1 ? '' : 's'}`,
      text: `Hi ${sub.user.name || 'there'},\n\nYour subscription "${sub.name}" is scheduled to renew on ${nextRenewal.toLocaleDateString()}. Current listed price: ${sub.cost} ${currency} per ${sub.billingCycle}.\n\nThis is an automated reminder from Cove. If your renewal date has changed, update it in your dashboard.`
    });
    sub.remindersSent.push({ renewalDate: nextRenewal, daysBefore: days, sentAt: new Date() });
    await sub.save();
    console.log(`[renewal-reminders] Sent ${days}-day reminder for ${sub.name} to ${sub.user.email}`);
  }
}

function startRenewalReminderScheduler() {
  const run = () => checkRenewals().catch((err) => console.error('[renewal-reminders] Check failed:', err.message));
  run();
  // Hourly checks allow reminders to be sent on the configured day without duplicate emails.
  setInterval(run, 60 * 60 * 1000);
}

module.exports = { checkRenewals, startRenewalReminderScheduler };
