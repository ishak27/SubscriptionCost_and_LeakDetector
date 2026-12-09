
import { useEffect, useState } from 'react';
import {
  BellRing,
  CalendarClock,
  ShieldCheck,
  RefreshCw
} from 'lucide-react';

import { api } from '../services/api';
import { money, daysUntil } from '../utils/finance';
import EmptyState from '../components/EmptyState';

const getId = (item) => item?.id || item?._id || '';

export default function Trials() {
  const [trials, setTrials] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async (showLoader = true) => {
    if (showLoader) {
      setLoading(true);
    }

    setError('');

    try {
      const result = await api('/intelligence/trials');
      setTrials(result.trials || []);
    } catch (e) {
      setError(e.message || 'Unable to load trial information.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    await load(false);
  };

  const activeTrials = trials.filter(
    (t) =>
      t.trialStatus === 'active' &&
      t.status !== 'cancelled' &&
      t.trialEndDate &&
      !Number.isNaN(new Date(t.trialEndDate).getTime())
  );

  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">
            AVOID UNWANTED TRIAL CHARGES
          </span>

          <h1>Free trial protection</h1>

          <p>
            Track trial deadlines and see the amount you may be
            charged when a trial ends.
          </p>
        </div>

        <div className="page-actions">
          <span className="feature-chip">
            <BellRing size={16} />
            Backend reminders
          </span>

          <button
            className="btn btn-secondary"
            onClick={handleRefresh}
            disabled={refreshing}
          >
            <RefreshCw size={16} />
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className="panel">
          <p className="muted-copy">
            Loading your free trials...
          </p>
        </div>
      ) : (
        <>
          <div className="info-banner">
            <ShieldCheck size={20} />

            <div>
              <b>Backend trial reminders</b>

              <p>
                When the backend reminder scheduler is running,
                Cove can create reminders for active trials at
                3 days, 1 day and expiry day, according to your
                reminder preferences.
              </p>
            </div>
          </div>

          {activeTrials.length > 0 ? (
            <div className="subscription-grid">
              {activeTrials.map((t) => {
                const days = daysUntil(t.trialEndDate);

                return (
                  <article
                    className="subscription-card trial-card"
                    key={getId(t) || t.name}
                  >
                    <div className="subscription-card-top">
                      <span className="service-avatar large">
                        {t.name?.[0]?.toUpperCase() || '?'}
                      </span>

                      <span
                        className={`status-pill ${
                          days <= 1
                            ? 'status-rose'
                            : days <= 3
                              ? 'status-amber'
                              : 'status-green'
                        }`}
                      >
                        {t.trialStatus}
                      </span>
                    </div>

                    <h3>{t.name}</h3>
                    <p>{t.category}</p>

                    <div className="trial-countdown">
                      <strong>
                        {days < 0
                          ? 'Expired'
                          : days === 0
                            ? 'Today'
                            : days}
                      </strong>

                      <span>
                        {days < 0
                          ? 'days ago'
                          : days === 0
                            ? 'trial ends'
                            : 'days left'}
                      </span>
                    </div>

                    <div className="subscription-meta">
                      <span>
                        <CalendarClock size={15} />
                        Ends{' '}
                        {new Date(
                          t.trialEndDate
                        ).toLocaleDateString('en-IN')}
                      </span>

                      <span>
                        Expected charge:{' '}
                        {money(
                          t.expectedPostTrialCost ?? t.cost
                        )}
                      </span>
                    </div>

                    <p className="form-hint">
                      Cove does not automatically cancel or pay
                      for this subscription. Use the cancellation
                      assistant if you do not want to continue.
                    </p>
                  </article>
                );
              })}
            </div>
          ) : (
            <EmptyState
              icon={ShieldCheck}
              title="No active trials to protect"
              description="When adding a subscription, choose Free trial and enter its start and end dates. Cove will track the countdown and schedule reminders."
            />
          )}
        </>
      )}
    </>
  );
}
