import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  CalendarClock,
  Plus,
  Wallet,
  Repeat2,
  TrendingDown,
  ShieldAlert
} from 'lucide-react';

import { api } from '../services/api';
import StatCard from '../components/StatCard';
import EmptyState from '../components/EmptyState';
import {
  monthlyCost,
  money,
  daysUntil,
  nextRenewalDate
} from '../utils/finance';

const getId = (item) => item?.id || item?._id || '';

export default function Overview() {
  const [subs, setSubs] = useState([]);
  const [trials, setTrials] = useState([]);
  const [budget, setBudget] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadOverview = async () => {
      setLoading(true);
      setError('');

      const results = await Promise.allSettled([
        api('/subscriptions'),
        api('/intelligence/trials'),
        api('/budgets')
      ]);

      const [subscriptionsResult, trialsResult, budgetResult] = results;
      const errors = [];

      if (subscriptionsResult.status === 'fulfilled') {
        setSubs(subscriptionsResult.value.subscriptions || []);
      } else {
        setSubs([]);
        errors.push(subscriptionsResult.reason?.message || 'Subscriptions could not be loaded.');
      }

      if (trialsResult.status === 'fulfilled') {
        setTrials(trialsResult.value.trials || []);
      } else {
        setTrials([]);
        errors.push(trialsResult.reason?.message || 'Trial information could not be loaded.');
      }

      if (budgetResult.status === 'fulfilled') {
        setBudget(budgetResult.value.budget || null);
      } else {
        setBudget(null);
        errors.push(budgetResult.reason?.message || 'Budget information could not be loaded.');
      }

      if (errors.length) {
        setError(errors.join(' '));
      }

      setLoading(false);
    };

    loadOverview();
  }, []);

  const active = useMemo(
    () => subs.filter((s) => s.status !== 'cancelled'),
    [subs]
  );

  const currency = budget?.currency || 'INR';

  const total = useMemo(
    () =>
      active.reduce(
        (sum, s) => sum + monthlyCost(s.cost, s.billingCycle),
        0
      ),
    [active]
  );

  const overlapGroups = useMemo(() => {
    const grouped = {};

    active.forEach((s) => {
      const category = s.category || 'Uncategorized';

      if (!grouped[category]) {
        grouped[category] = [];
      }

      grouped[category].push(s);
    });

    return Object.entries(grouped).filter(
      ([, list]) => list.length > 1
    );
  }, [active]);

  const upcoming = useMemo(() => {
    return active
      .map((s) => ({
        ...s,
        nextDate: nextRenewalDate(
          s.renewalDate,
          s.billingCycle
        )
      }))
      .filter((s) => {
        if (!s.nextDate) return false;

        const days = daysUntil(s.nextDate);

        return days >= 0 && days <= 7;
      })
      .sort(
        (a, b) => new Date(a.nextDate) - new Date(b.nextDate)
      );
  }, [active]);

  const trialAlerts = useMemo(() => {
    return trials.filter((t) => {
      if (t.trialStatus !== 'active' || !t.trialEndDate) {
        return false;
      }

      const days = daysUntil(t.trialEndDate);

      return days >= 0 && days <= 3;
    });
  }, [trials]);

  const remaining = budget
    ? budget.monthlyBudget - total
    : null;

  const budgetPercentage =
    budget?.monthlyBudget > 0
      ? Math.min(100, (total / budget.monthlyBudget) * 100)
      : 0;

  if (loading) {
    return (
      <div className="loading-state">
        Loading your Cove workspace…
      </div>
    );
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">
            YOUR FINANCIAL OVERVIEW
          </span>

          <h1>Good to see you again.</h1>

          <p>
            Here's what's happening across your recurring subscriptions.
          </p>
        </div>

        <Link
          className="btn btn-primary"
          to="/app/subscriptions"
        >
          <Plus size={17} />
          Add subscription
        </Link>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      <div className="stat-grid">
        <StatCard
          label="Monthly recurring spend"
          value={money(total, currency)}
          detail="Normalized across billing cycles"
          icon={Wallet}
        />

        <StatCard
          label="Active subscriptions"
          value={active.length}
          detail="Services you're currently tracking"
          icon={Repeat2}
          tone="purple"
        />

        <StatCard
          label="Potential overlap groups"
          value={overlapGroups.length}
          detail="Categories worth reviewing"
          icon={TrendingDown}
          tone="amber"
        />
      </div>

      <div className="overview-grid">
        <section className="panel spend-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">
                SPENDING SNAPSHOT
              </span>
              <h2>Where your money goes</h2>
            </div>

            <Link
              to="/app/reports"
              className="text-link"
            >
              View reports <ArrowUpRight size={15} />
            </Link>
          </div>

          {active.length > 0 ? (
            <>
              <div className="spend-total">
                <strong>{money(total, currency)}</strong>
                <span>estimated per month</span>
              </div>

              <div className="category-bars">
                {Object.entries(
                  active.reduce((acc, s) => {
                    const category = s.category || 'Uncategorized';

                    acc[category] =
                      (acc[category] || 0) +
                      monthlyCost(s.cost, s.billingCycle);

                    return acc;
                  }, {})
                )
                  .sort((a, b) => b[1] - a[1])
                  .map(([category, value], index) => (
                    <div className="bar-row" key={category}>
                      <div>
                        <span>{category}</span>
                        <b>{money(value, currency)}</b>
                      </div>

                      <div className="bar-track">
                        <i
                          style={{
                            width: `${Math.max(
                              4,
                              (value / Math.max(total, 1)) * 100
                            )}%`
                          }}
                          className={`bar-fill bar-${index % 5}`}
                        />
                      </div>
                    </div>
                  ))}
              </div>
            </>
          ) : (
            <EmptyState
              title="Your overview is ready"
              description="Add your first subscription to see your recurring spend breakdown."
              action={
                <Link
                  className="btn btn-secondary"
                  to="/app/subscriptions"
                >
                  Add a subscription
                </Link>
              }
            />
          )}
        </section>

        <section className="panel attention-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">
                NEEDS YOUR ATTENTION
              </span>
              <h2>Protection inbox</h2>
            </div>

            <Link
              to="/app/notifications"
              className="text-link"
            >
              See all <ArrowUpRight size={15} />
            </Link>
          </div>

          {trialAlerts.length === 0 ? (
            <div className="calm-state">
              <span>
                <ShieldAlert size={22} />
              </span>

              <b>You're all caught up</b>

              <p>
                No urgent trial expiries or renewals need your attention.
              </p>
            </div>
          ) : (
            <div className="attention-list">
              {trialAlerts.map((t) => (
                <div
                  className="attention-item"
                  key={getId(t) || t.name}
                >
                  <span className="attention-icon amber">
                    <CalendarClock size={18} />
                  </span>

                  <div>
                    <b>{t.name} trial expires soon</b>
                    <small>
                      {daysUntil(t.trialEndDate)} day(s) remaining
                      {' · '}
                      {money(
                        t.expectedPostTrialCost ?? t.cost,
                        currency
                      )}
                    </small>
                  </div>

                  <Link to="/app/trials">
                    Review
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="panel renewal-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">NEXT 7 DAYS</span>
              <h2>Upcoming renewals</h2>
            </div>

            <Link
              to="/app/calendar"
              className="text-link"
            >
              Calendar <ArrowUpRight size={15} />
            </Link>
          </div>

          {upcoming.length > 0 ? (
            <div className="renewal-list">
              {upcoming.slice(0, 5).map((s) => (
                <div
                  className="renewal-row"
                  key={getId(s) || s.name}
                >
                  <div className="service-avatar">
                    {s.name?.[0]?.toUpperCase() || '?'}
                  </div>

                  <div className="renewal-name">
                    <b>{s.name}</b>
                    <small>
                      {new Date(s.nextDate).toLocaleDateString(
                        'en-IN',
                        {
                          day: 'numeric',
                          month: 'short'
                        }
                      )}
                    </small>
                  </div>

                  <strong>
                    {money(s.cost, currency)}
                  </strong>
                </div>
              ))}
            </div>
          ) : (
            <p className="muted-copy">
              No renewals due in the next seven days.
            </p>
          )}
        </section>

        <section className="panel budget-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">MONTHLY BUDGET</span>
              <h2>Spending guardrail</h2>
            </div>

            <Link
              to="/app/budget"
              className="text-link"
            >
              Manage <ArrowUpRight size={15} />
            </Link>
          </div>

          {budget ? (
            <>
              <div className="budget-numbers">
                <strong>{money(total, currency)}</strong>
                <span>
                  of {money(budget.monthlyBudget, currency)}
                </span>
              </div>

              <div className="progress-track">
                <i
                  style={{
                    width: `${budgetPercentage}%`
                  }}
                />
              </div>

              <p className="muted-copy">
                {remaining >= 0
                  ? `${money(remaining, currency)} remaining this month`
                  : `${money(Math.abs(remaining), currency)} over budget`}
              </p>
            </>
          ) : (
            <div className="calm-state compact">
              <Wallet size={22} />

              <p>
                Set a monthly budget to keep recurring costs in check.
              </p>

              <Link
                to="/app/budget"
                className="text-link"
              >
                Set budget
              </Link>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
