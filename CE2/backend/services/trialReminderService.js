const Subscription = require('../models/Subscription');
const Notification = require('../models/Notification');
const DAY = 24 * 60 * 60 * 1000;
async function createDueTrialReminders() {
  const now = new Date(); const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const trials = await Subscription.find({ subscriptionType:'trial', trialStatus:'active', status:{$ne:'cancelled'}, trialEndDate:{$ne:null} });
  for (const trial of trials) {
    const end = new Date(trial.trialEndDate); const endDay = new Date(end.getFullYear(),end.getMonth(),end.getDate());
    const days = Math.round((endDay-start)/DAY);
    const stages = [{days:3,key:'threeDays',label:'3 days'},{days:1,key:'oneDay',label:'1 day'},{days:0,key:'expiryDay',label:'today'}];
    if (days < 0) { if (trial.trialStatus !== 'expired') { trial.trialStatus='expired'; await trial.save(); } continue; }
    const stage = stages.find(s=>s.days===days && trial.reminderPreferences?.[s.key] !== false);
    if (!stage) continue;
    const dueKey = `trial-${trial._id}-${endDay.toISOString().slice(0,10)}-${stage.days}`;
    await Notification.updateOne({user:trial.user,dueKey},{$setOnInsert:{user:trial.user,subscription:trial._id,type:'trial-reminder',title:`${trial.name} trial expires ${stage.label}`,message:`Your free trial ends ${stage.label}. Expected post-trial charge: ${trial.expectedPostTrialCost ?? trial.cost}. Review the trial or cancellation options.`,dueKey}},{upsert:true});
  }
}
function startTrialReminderScheduler() {
  createDueTrialReminders().catch(err=>console.error('Trial reminder check failed:',err.message));
  setInterval(()=>createDueTrialReminders().catch(err=>console.error('Trial reminder check failed:',err.message)),60*60*1000);
}
module.exports = { startTrialReminderScheduler, createDueTrialReminders };
