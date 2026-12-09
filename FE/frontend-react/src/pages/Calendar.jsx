
import { useEffect, useState } from 'react';
import { CalendarDays } from 'lucide-react';
import { api } from '../services/api';
import {
  money,
  daysUntil,
  nextRenewalDate
} from '../utils/finance';
import EmptyState from '../components/EmptyState';

const getId = (item) => item?.id || item?._id || '';

const formatDate = (date, options) => {
  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return 'Date unavailable';
  }

  return parsed.toLocaleDateString('en-IN', options);
};

export default function Calendar() {
  const [subs, setSubs] = useState([]);
  const [trials, setTrials] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadCalendar = async () => {
      setLoading(true);
      setError('');

      try {
        const [subscriptionsResult, trialsResult] =
          await Promise.all([
            api('/subscriptions'),
            api('/intelligence/trials')
          ]);

        setSubs(
          (subscriptionsResult.subscriptions || []).filter(
            (item) => item.status !== 'cancelled'
          )
        );

        setTrials(trialsResult.trials || []);
      } catch (e) {
        setError(e.message || 'Unable to load calendar.');
      } finally {
        setLoading(false);
      }
    };

    loadCalendar();
  }, []);

  const entries = [
    ...subs.map((s) => ({
      id: getId(s),
      name: s.name,
      date: nextRenewalDate(s.renewalDate, s.billingCycle),
      type: 'Renewal',
      amount: s.cost
    })),

    ...trials.map((t) => ({
      id: `trial-${getId(t)}`,
      name: t.name,
      date: t.trialEndDate,
      type: 'Trial expiry',
      amount: t.expectedPostTrialCost ?? t.cost
    }))
  ]
    .filter((entry) => {
      return (
        entry.date &&
        !Number.isNaN(new Date(entry.date).getTime())
      );
    })
    .sort(
      (a, b) => new Date(a.date) - new Date(b.date)
    );

  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">DATES THAT MATTER</span>
          <h1>Renewal calendar</h1>
          <p>
            See upcoming subscription renewals and trial expiry
            dates in one timeline.
          </p>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className="panel">
          <p className="muted-copy">Loading your calendar...</p>
        </div>
      ) : entries.length > 0 ? (
        <div className="panel calendar-panel">
          <div className="calendar-list">
            {entries.map((entry) => {
              const remainingDays = daysUntil(entry.date);

              return (
                <div
                  className="calendar-entry"
                  key={entry.id || `${entry.name}-${entry.date}`}
                >
                  <div className="calendar-date">
                    <b>
                      {formatDate(entry.date, { day: '2-digit' })}
                    </b>
                    <small>
                      {formatDate(entry.date, { month: 'short' })}
                    </small>
                  </div>

                  <div className="calendar-entry-main">
                    <b>{entry.name}</b>
                    <small>
                      {entry.type} ·{' '}
                      {formatDate(entry.date, {
                        weekday: 'long',
                        year: 'numeric'
                      })}
                    </small>
                  </div>

                  <div className="calendar-entry-right">
                    <span
                      className={`status-pill ${
                        entry.type === 'Trial expiry'
                          ? 'status-amber'
                          : 'status-green'
                      }`}
                    >
                      {entry.type}
                    </span>

                    <b>{money(entry.amount ?? 0)}</b>

                    <small>
                      {remainingDays < 0
                        ? `${Math.abs(remainingDays)} days ago`
                        : remainingDays === 0
                          ? 'Today'
                          : `In ${remainingDays} days`}
                    </small>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <EmptyState
          icon={CalendarDays}
          title="Your calendar is clear"
          description="Add subscription renewal dates or free trials to see them here."
        />
      )}
    </>
  );
}
