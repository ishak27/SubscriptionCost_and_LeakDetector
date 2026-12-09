
export const monthlyCost=(cost,cycle)=>cycle==='weekly'?Number(cost)*52/12:cycle==='yearly'?Number(cost)/12:Number(cost);
export const annualCost=(cost,cycle)=>monthlyCost(cost,cycle)*12;
const currencyInfo={INR:{rate:1,locale:'en-IN'},USD:{rate:.012,locale:'en-US'},EUR:{rate:.011,locale:'de-DE'},GBP:{rate:.0095,locale:'en-GB'}};
export const money=(amount,currency)=>{const code=currency||localStorage.getItem('cove_currency')||'INR';const info=currencyInfo[code]||currencyInfo.INR;return new Intl.NumberFormat(info.locale,{style:'currency',currency:code,maximumFractionDigits:2}).format((Number(amount)||0)*info.rate)};
export const daysUntil=(date)=>Math.ceil((new Date(date).setHours(0,0,0,0)-new Date().setHours(0,0,0,0))/86400000);
export function nextRenewalDate(date,cycle,now=new Date()){if(!date)return null;const next=new Date(`${String(date).slice(0,10)}T00:00:00`);if(Number.isNaN(next.getTime()))return null;const today=new Date(now);today.setHours(0,0,0,0);let guard=0;while(next<today&&guard<1000){if(cycle==='weekly')next.setDate(next.getDate()+7);else if(cycle==='yearly')next.setFullYear(next.getFullYear()+1);else next.setMonth(next.getMonth()+1);guard++}return next}
