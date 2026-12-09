
import { useEffect, useState } from 'react';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  CalendarDays,
  Repeat2
} from 'lucide-react';

import { useForm } from 'react-hook-form';
import { api, json } from '../services/api';
import { money, monthlyCost } from '../utils/finance';
import Modal from '../components/Modal';
import EmptyState from '../components/EmptyState';

const blank = {
  name: '',
  category: 'Entertainment',
  cost: '',
  billingCycle: 'monthly',
  renewalDate: '',
  subscriptionType: 'paid',
  trialStartDate: '',
  trialEndDate: '',
  expectedPostTrialCost: '',
  reminderPreferences: {
    threeDays: true,
    oneDay: true,
    expiryDay: true
  }
};

// Supports both MongoDB _id and serialized id
const getId = (item) => item?.id || item?._id || '';

const formatDate = (date) => {
  if (!date) return 'Not specified';

  const parsed = new Date(date);

  return Number.isNaN(parsed.getTime())
    ? 'Not specified'
    : parsed.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      });
};

export default function Subscriptions() {
  const [items, setItems] = useState([]);
  const [editing, setEditing] = useState(null);
  const [query, setQuery] = useState('');
  const [modal, setModal] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors }
  } = useForm({
    defaultValues: blank
  });

  const type = watch('subscriptionType');

  // Fetch subscriptions
  const load = async () => {
    try {
      setError('');

      const data = await api('/subscriptions');

      setItems(data.subscriptions || []);
    } catch (err) {
      setError(err.message || 'Unable to load subscriptions.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  // Open add modal
  const openAdd = () => {
    setEditing(null);
    setError('');
    setSuccess('');
    reset(blank);
    setModal(true);
  };

  // Open edit modal
  const openEdit = (subscription) => {
    setEditing(subscription);
    setError('');
    setSuccess('');

    reset({
      ...blank,
      ...subscription,
      cost: String(subscription.cost ?? ''),
      expectedPostTrialCost:
        subscription.expectedPostTrialCost == null
          ? ''
          : String(subscription.expectedPostTrialCost),
      subscriptionType: subscription.subscriptionType || 'paid',
      renewalDate: subscription.renewalDate?.slice(0, 10) || '',
      trialStartDate: subscription.trialStartDate?.slice(0, 10) || '',
      trialEndDate: subscription.trialEndDate?.slice(0, 10) || '',
      reminderPreferences: {
        ...blank.reminderPreferences,
        ...(subscription.reminderPreferences || {})
      }
    });

    setModal(true);
  };

  // Add or update subscription
  const save = async (data) => {
    const subscriptionId = getId(editing);

    if (editing && !subscriptionId) {
      setError('Subscription ID is missing. Please refresh and try again.');
      return;
    }

    const renewalDate =
      data.subscriptionType === 'trial'
        ? data.trialEndDate
        : data.renewalDate;

    if (!renewalDate) {
      setError('Please select a renewal or trial end date.');
      return;
    }

    setBusy(true);
    setError('');
    setSuccess('');

    try {
      const payload = {
        ...data,
        cost: Number(data.cost),
        renewalDate,
        expectedPostTrialCost:
          data.expectedPostTrialCost === ''
            ? null
            : Number(data.expectedPostTrialCost),
        paymentMethod: '',
        cardLast4: ''
      };

      if (data.subscriptionType === 'trial') {
        payload.trialStatus = editing?.trialStatus || 'active';
      } else {
        payload.trialStartDate = null;
        payload.trialEndDate = null;
        payload.expectedPostTrialCost = null;
      }

      const isEditing = Boolean(editing);

      const endpoint = isEditing
        ? `/subscriptions/${subscriptionId}`
        : '/subscriptions';

      await api(
        endpoint,
        json(isEditing ? 'PUT' : 'POST', payload)
      );

      setModal(false);
      setEditing(null);
      reset(blank);

      setSuccess(
        isEditing
          ? 'Subscription updated successfully!'
          : 'Subscription added successfully!'
      );

      await load();
    } catch (err) {
      setError(err.message || 'Unable to save subscription.');
    } finally {
      setBusy(false);
    }
  };

  // Delete subscription
  const remove = async (subscription) => {
    const id = getId(subscription);

    if (!id) {
      setError('Invalid subscription ID. Please refresh the page.');
      return;
    }

    if (!window.confirm(
      `Delete ${subscription.name} from Cove?`
    )) {
      return;
    }

    setError('');
    setSuccess('');

    try {
      await api(`/subscriptions/${id}`, {
        method: 'DELETE'
      });

      setSuccess(`${subscription.name} deleted successfully!`);

      await load();
    } catch (err) {
      setError(err.message || 'Unable to delete subscription.');
    }
  };

  // Search subscriptions
  const filtered = items.filter((subscription) =>
    `${subscription.name} ${subscription.category}`
      .toLowerCase()
      .includes(query.toLowerCase())
  );

  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">
            YOUR RECURRING SERVICES
          </span>

          <h1>My subscriptions</h1>

          <p>
            Keep every recurring commitment visible and organized.
          </p>
        </div>

        <button
          className="btn btn-primary"
          onClick={openAdd}
        >
          <Plus size={17} />
          Add subscription
        </button>
      </div>

      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      {success && (
        <div className="alert alert-success">
          {success}
        </div>
      )}

      <div className="toolbar">
        <div className="search-box">
          <Search size={17} />

          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search subscriptions or categories"
          />
        </div>

        <span className="muted-copy">
          {filtered.length} subscription(s)
        </span>
      </div>

      {loading ? (
        <div className="panel">
          Loading subscriptions...
        </div>
      ) : filtered.length > 0 ? (
        <div className="subscription-grid">
          {filtered.map((subscription) => {
            const id = getId(subscription);

            return (
              <article
                className="subscription-card"
                key={id}
              >
                <div className="subscription-card-top">
                  <span className="service-avatar large">
                    {subscription.name?.[0]?.toUpperCase() || '?'}
                  </span>

                  <span
                    className={`status-pill ${
                      subscription.status === 'cancelled'
                        ? 'status-muted'
                        : subscription.subscriptionType === 'trial'
                        ? 'status-amber'
                        : 'status-green'
                    }`}
                  >
                    {subscription.status === 'cancelled'
                      ? 'Cancelled'
                      : subscription.subscriptionType === 'trial'
                      ? 'Free trial'
                      : 'Active'}
                  </span>
                </div>

                <h3>{subscription.name}</h3>

                <p>{subscription.category}</p>

                <div className="subscription-price">
                  <strong>
                    {money(subscription.cost)}
                  </strong>

                  <span>
                    / {subscription.billingCycle}
                  </span>
                </div>

                <div className="subscription-meta">
                  <span>
                    <CalendarDays size={15} />
                    Renews {formatDate(subscription.renewalDate)}
                  </span>

                  <span>
                    <Repeat2 size={15} />
                    {money(
                      monthlyCost(
                        subscription.cost,
                        subscription.billingCycle
                      )
                    )}
                    /mo normalized
                  </span>
                </div>

                {subscription.subscriptionType === 'trial' && (
                  <div className="trial-mini">
                    Trial ends {formatDate(subscription.trialEndDate)}
                  </div>
                )}

                <div className="card-actions">
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => openEdit(subscription)}
                  >
                    <Edit2 size={14} />
                    Edit
                  </button>

                  <button
                    className="icon-btn danger-icon"
                    onClick={() => remove(subscription)}
                    title="Delete"
                    aria-label={`Delete ${subscription.name}`}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={Repeat2}
          title={
            query
              ? 'No matching subscriptions'
              : 'No subscriptions yet'
          }
          description={
            query
              ? 'Try another name or category.'
              : 'Add your recurring services to start identifying cost leaks.'
          }
          action={
            !query && (
              <button
                className="btn btn-primary"
                onClick={openAdd}
              >
                <Plus size={16} />
                Add subscription
              </button>
            )
          }
        />
      )}

      {modal && (
        <Modal
          title={
            editing
              ? 'Edit subscription'
              : 'Add a subscription'
          }
          onClose={() => {
            if (!busy) {
              setModal(false);
              setEditing(null);
              reset(blank);
            }
          }}
        >
          <form
            className="form-grid"
            onSubmit={handleSubmit(save)}
          >
            <label>
              Service name

              <input
                {...register('name', {
                  required: 'Enter a service name'
                })}
                placeholder="e.g. Netflix"
              />

              {errors.name && (
                <small className="field-error">
                  {errors.name.message}
                </small>
              )}
            </label>

            <label>
              Category

              <select {...register('category')}>
                <option>Entertainment</option>
                <option>Music</option>
                <option>Cloud Storage</option>
                <option>Productivity</option>
                <option>Education</option>
                <option>Fitness</option>
                <option>Shopping</option>
                <option>Other</option>
              </select>
            </label>

            <label>
              Amount

              <input
                type="number"
                min="0.01"
                step="0.01"
                {...register('cost', {
                  required: 'Enter an amount',
                  valueAsNumber: true,
                  min: {
                    value: 0.01,
                    message: 'Amount must be positive'
                  }
                })}
                placeholder="649"
              />

              {errors.cost && (
                <small className="field-error">
                  {errors.cost.message}
                </small>
              )}
            </label>

            <label>
              Billing cycle

              <select {...register('billingCycle')}>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
              </select>
            </label>

            <label>
              Subscription type

              <select {...register('subscriptionType')}>
                <option value="paid">Paid subscription</option>
                <option value="trial">Free trial</option>
              </select>
            </label>

            {type === 'paid' && (
              <label>
                Next renewal date

                <input
                  type="date"
                  {...register('renewalDate', {
                    required: 'Choose a renewal date'
                  })}
                />

                {errors.renewalDate && (
                  <small className="field-error">
                    {errors.renewalDate.message}
                  </small>
                )}
              </label>
            )}

            {type === 'trial' && (
              <>
                <label>
                  Trial start date

                  <input
                    type="date"
                    {...register('trialStartDate', {
                      required: 'Choose trial start date'
                    })}
                  />

                  {errors.trialStartDate && (
                    <small className="field-error">
                      {errors.trialStartDate.message}
                    </small>
                  )}
                </label>

                <label>
                  Trial end date

                  <input
                    type="date"
                    {...register('trialEndDate', {
                      required: 'Choose trial end date'
                    })}
                  />

                  {errors.trialEndDate && (
                    <small className="field-error">
                      {errors.trialEndDate.message}
                    </small>
                  )}
                </label>

                <label>
                  Expected charge after trial

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    {...register('expectedPostTrialCost')}
                    placeholder="Optional"
                  />
                </label>

                <div className="reminder-options full-span">
                  <b>Trial reminder preferences</b>

                  <label>
                    <input
                      type="checkbox"
                      {...register('reminderPreferences.threeDays')}
                    />
                    3 days before
                  </label>

                  <label>
                    <input
                      type="checkbox"
                      {...register('reminderPreferences.oneDay')}
                    />
                    1 day before
                  </label>

                  <label>
                    <input
                      type="checkbox"
                      {...register('reminderPreferences.expiryDay')}
                    />
                    On expiry day
                  </label>
                </div>

                <p className="form-hint full-span">
                  Cove tracks trial dates and reminders. It does
                  not process payments or automatically convert
                  a trial into a paid plan.
                </p>
              </>
            )}

            <div className="form-actions full-span">
              <button
                type="button"
                className="btn btn-secondary"
                disabled={busy}
                onClick={() => {
                  setModal(false);
                  setEditing(null);
                  reset(blank);
                }}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={busy}
              >
                {busy
                  ? 'Saving...'
                  : editing
                  ? 'Save changes'
                  : 'Add subscription'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
