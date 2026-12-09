
import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  History,
  Plus,
  TrendingUp
} from 'lucide-react';
import { api, json } from '../services/api';
import { money } from '../utils/finance';
import { useForm } from 'react-hook-form';
import Modal from '../components/Modal';
import EmptyState from '../components/EmptyState';

const getId = (item) => item?.id || item?._id || '';

export default function PriceHikes() {
  const [data, setData] = useState({
    history: [],
    changes: []
  });

  const [subs, setSubs] = useState([]);
  const [modal, setModal] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors }
  } = useForm({
    defaultValues: {
      subscriptionId: '',
      amount: '',
      billingCycle: 'monthly'
    }
  });

  const selectedSubscriptionId = watch('subscriptionId');

  const load = async () => {
    setLoading(true);
    setError('');

    try {
      const [historyResult, subscriptionsResult] =
        await Promise.all([
          api('/intelligence/price-history'),
          api('/subscriptions')
        ]);

      setData({
        history: historyResult.history || [],
        changes: historyResult.changes || []
      });

      setSubs(
        (subscriptionsResult.subscriptions || []).filter(
          (s) => s.status !== 'cancelled'
        )
      );
    } catch (e) {
      setError(e.message || 'Unable to load price history.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  // Update the billing cycle when a subscription is selected.
  useEffect(() => {
    const selected = subs.find(
      (s) => getId(s) === selectedSubscriptionId
    );

    if (selected?.billingCycle) {
      reset(
        (current) => ({
          ...current,
          billingCycle: selected.billingCycle
        }),
        { keepErrors: true }
      );
    }
  }, [selectedSubscriptionId, subs, reset]);

  const save = async (formData) => {
    setError('');
    setSaving(true);

    try {
      await api(
        '/intelligence/price-history',
        json('POST', {
          ...formData,
          amount: Number(formData.amount)
        })
      );

      setModal(false);

      reset({
        subscriptionId: '',
        amount: '',
        billingCycle: 'monthly'
      });

      await load();
    } catch (e) {
      setError(e.message || 'Unable to save price record.');
    } finally {
      setSaving(false);
    }
  };

  const changes = data.changes || [];
  const history = data.history || [];

  const increases = changes.filter(
    (c) => Number(c.monthlyIncrease) > 0
  );

  const additionalMonthlyCost = changes.reduce(
    (total, c) =>
      total + Math.max(0, Number(c.monthlyIncrease) || 0),
    0
  );

  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">
            COST CHANGE MONITORING
          </span>

          <h1>Price hike detector</h1>

          <p>
            Track recorded price changes and understand their
            long-term impact.
          </p>
        </div>

        <button
          className="btn btn-primary"
          onClick={() => {
            setError('');
            setModal(true);
          }}
        >
          <Plus size={17} />
          Record price change
        </button>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className="panel">
          <p className="muted-copy">
            Loading price history...
          </p>
        </div>
      ) : (
        <>
          <div className="stat-grid">
            <div className="stat-card tone-amber">
              <div className="stat-top">
                Recorded price increases
                <TrendingUp size={18} />
              </div>

              <strong>{increases.length}</strong>

              <small>
                Based on price records you entered
              </small>
            </div>

            <div className="stat-card tone-purple">
              <div className="stat-top">
                Additional monthly cost
                <ArrowUpRight size={18} />
              </div>

              <strong>
                {money(additionalMonthlyCost)}
              </strong>

              <small>
                Across recorded increases
              </small>
            </div>

            <div className="stat-card tone-blue">
              <div className="stat-top">
                Price history entries
                <History size={18} />
              </div>

              <strong>{history.length}</strong>

              <small>
                Initial records and updates
              </small>
            </div>
          </div>

          <section className="panel section-panel">
            <div className="panel-heading">
              <div>
                <span className="eyebrow">
                  PRICE MOVEMENT
                </span>

                <h2>Subscriptions with recorded changes</h2>
              </div>
            </div>

            {changes.length > 0 ? (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Subscription</th>
                      <th>Previous</th>
                      <th>Current</th>
                      <th>Monthly impact</th>
                      <th>Annual impact</th>
                      <th>Change</th>
                    </tr>
                  </thead>

                  <tbody>
                    {changes.map((c) => (
                      <tr
                        key={
                          c.subscriptionId ||
                          `${c.name}-${c.currentAmount}`
                        }
                      >
                        <td>
                          <b>{c.name}</b>
                        </td>

                        <td>{money(c.previousAmount)}</td>

                        <td>{money(c.currentAmount)}</td>

                        <td
                          className={
                            c.monthlyIncrease > 0
                              ? 'text-danger'
                              : 'text-success'
                          }
                        >
                          {money(c.monthlyIncrease)}
                        </td>

                        <td>{money(c.annualIncrease)}</td>

                        <td>
                          <span
                            className={`status-pill ${
                              c.monthlyIncrease > 0
                                ? 'status-amber'
                                : 'status-green'
                            }`}
                          >
                            {c.percentageIncrease}%
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState
                icon={History}
                title="No price changes recorded"
                description="When you update a subscription's price, Cove will keep its previous value and calculate the difference."
              />
            )}
          </section>

          <section className="panel section-panel">
            <div className="panel-heading">
              <div>
                <span className="eyebrow">
                  AUDIT TRAIL
                </span>

                <h2>Price history</h2>
              </div>
            </div>

            {history.length > 0 ? (
              <div className="history-list">
                {history.map((h) => (
                  <div
                    className="history-row"
                    key={
                      getId(h) ||
                      `${h.subscriptionName}-${h.recordedAt}`
                    }
                  >
                    <span className="timeline-dot" />

                    <div>
                      <b>{h.subscriptionName}</b>

                      <small>
                        {h.recordedAt
                          ? new Date(h.recordedAt).toLocaleString('en-IN')
                          : 'Date unavailable'}
                        {' · '}
                        {h.source}
                      </small>
                    </div>

                    <strong>
                      {money(h.amount)} / {h.billingCycle}
                    </strong>
                  </div>
                ))}
              </div>
            ) : (
              <p className="muted-copy">
                Price history will appear here after subscriptions
                are created or updated.
              </p>
            )}
          </section>
        </>
      )}

      {modal && (
        <Modal
          title="Record a subscription price change"
          onClose={() => {
            if (!saving) setModal(false);
          }}
        >
          <form
            className="form-grid"
            onSubmit={handleSubmit(save)}
          >
            <label className="full-span">
              Subscription

              <select
                {...register('subscriptionId', {
                  required: 'Choose a subscription.'
                })}
              >
                <option value="">
                  Choose subscription
                </option>

                {subs.map((s) => (
                  <option
                    value={getId(s)}
                    key={getId(s)}
                  >
                    {s.name} · {money(s.cost)}
                  </option>
                ))}
              </select>

              {errors.subscriptionId && (
                <small className="field-error">
                  {errors.subscriptionId.message}
                </small>
              )}
            </label>

            <label>
              New amount

              <input
                type="number"
                min="0.01"
                step="0.01"
                {...register('amount', {
                  required: 'Enter the new amount.',
                  valueAsNumber: true,
                  min: {
                    value: 0.01,
                    message: 'Amount must be greater than zero.'
                  },
                  validate: (value) =>
                    Number.isFinite(value) ||
                    'Enter a valid amount.'
                })}
              />

              {errors.amount && (
                <small className="field-error">
                  {errors.amount.message}
                </small>
              )}
            </label>

            <label>
              Billing cycle

              <select
                {...register('billingCycle', {
                  required: true
                })}
              >
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
                <option value="weekly">Weekly</option>
              </select>
            </label>

            <p className="form-hint full-span">
              Cove compares this entry with the saved price.
              Price changes are not fetched automatically from providers.
            </p>

            <div className="form-actions full-span">
              <button
                type="button"
                className="btn btn-secondary"
                disabled={saving}
                onClick={() => setModal(false)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={saving || subs.length === 0}
              >
                {saving ? 'Saving...' : 'Save price record'}
              </button>
            </div>
          </form>

          {subs.length === 0 && (
            <p className="muted-copy">
              Add an active subscription before recording a price change.
            </p>
          )}
        </Modal>
      )}
    </>
  );
}
