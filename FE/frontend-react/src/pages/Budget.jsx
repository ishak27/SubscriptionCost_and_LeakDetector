
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Wallet } from 'lucide-react';
import { api, json } from '../services/api';
import { money, monthlyCost } from '../utils/finance';

export default function Budget() {
  const [subs, setSubs] = useState([]);
  const [budget, setBudget] = useState(null);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    defaultValues: {
      monthlyBudget: '',
      currency: 'INR'
    }
  });

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setError('');

      try {
        const [subscriptionsResult, budgetResult] = await Promise.all([
          api('/subscriptions'),
          api('/budgets')
        ]);

        const subscriptionList =
          subscriptionsResult.subscriptions || [];

        setSubs(subscriptionList);

        const currentBudget = budgetResult.budget || null;
        setBudget(currentBudget);

        if (currentBudget) {
          reset({
            monthlyBudget: currentBudget.monthlyBudget,
            currency: currentBudget.currency || 'INR'
          });
        }
      } catch (e) {
        setError(e.message || 'Unable to load budget information.');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [reset]);

  const spend = subs
    .filter((s) => s.status !== 'cancelled')
    .reduce(
      (total, s) =>
        total + monthlyCost(s.cost, s.billingCycle),
      0
    );

  const currency = budget?.currency || 'INR';

  const remaining = budget
    ? budget.monthlyBudget - spend
    : null;

  const percentage = budget?.monthlyBudget > 0
    ? (spend / budget.monthlyBudget) * 100
    : 0;

  const save = async (formData) => {
    setError('');
    setSaved('');
    setSaving(true);

    try {
      const result = await api(
        '/budgets',
        json('PUT', {
          monthlyBudget: Number(formData.monthlyBudget),
          currency: formData.currency
        })
      );

      setBudget(result.budget);

      setSaved('Your monthly budget has been saved.');
    } catch (e) {
      setError(e.message || 'Unable to save your budget.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">SPENDING GUARDRAIL</span>
          <h1>Budget & savings</h1>
          <p>
            Set a recurring-spend limit and see how much room remains.
          </p>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {saved && (
        <div className="alert alert-success" role="status">
          {saved}
        </div>
      )}

      {loading ? (
        <div className="panel">
          <p className="muted-copy">Loading budget information...</p>
        </div>
      ) : (
        <div className="budget-layout">
          <section className="panel">
            <span className="eyebrow">MONTHLY LIMIT</span>
            <h2>Set your subscription budget</h2>

            <form
              onSubmit={handleSubmit(save)}
              className="stack-form"
            >
              <label>
                Monthly budget

                <input
                  type="number"
                  min="1"
                  step="0.01"
                  placeholder="5000"
                  {...register('monthlyBudget', {
                    required: 'Enter your monthly budget.',
                    valueAsNumber: true,
                    min: {
                      value: 1,
                      message: 'Budget must be greater than zero.'
                    },
                    validate: (value) =>
                      Number.isFinite(value) ||
                      'Enter a valid budget amount.'
                  })}
                />

                {errors.monthlyBudget && (
                  <small className="field-error">
                    {errors.monthlyBudget.message}
                  </small>
                )}
              </label>

              <label>
                Currency

                <select {...register('currency')}>
                  <option value="INR">INR — Indian Rupee</option>
                  <option value="USD">USD — US Dollar</option>
                  <option value="EUR">EUR — Euro</option>
                  <option value="GBP">GBP — Pound Sterling</option>
                </select>
              </label>

              <button
                className="btn btn-primary"
                type="submit"
                disabled={saving}
              >
                {saving ? 'Saving...' : 'Save budget'}
              </button>
            </form>
          </section>

          <section className="panel budget-summary">
            <span className="eyebrow">
              CURRENT MONTHLY COMMITMENT
            </span>

            <Wallet size={24} />

            <strong>{money(spend, currency)}</strong>

            <span>Normalized active subscription spend</span>

            {budget && (
              <>
                <div className="progress-track">
                  <i
                    style={{
                      width: `${Math.min(100, percentage)}%`
                    }}
                  />
                </div>

                <div className="budget-breakdown">
                  <span>
                    Budget
                    <b>{money(budget.monthlyBudget, currency)}</b>
                  </span>

                  <span>
                    {remaining >= 0 ? 'Remaining' : 'Over budget'}
                    <b>{money(Math.abs(remaining), currency)}</b>
                  </span>

                  <span>
                    Used
                    <b>{Math.round(percentage)}%</b>
                  </span>
                </div>
              </>
            )}

            {!budget && (
              <p className="muted-copy">
                Set a monthly budget to see your remaining balance.
              </p>
            )}
          </section>
        </div>
      )}
    </>
  );
}
