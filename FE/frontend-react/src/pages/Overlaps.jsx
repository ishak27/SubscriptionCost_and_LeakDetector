import { useEffect, useState } from 'react';
import { Layers3, TrendingDown } from 'lucide-react';
import { api } from '../services/api';
import { money, monthlyCost } from '../utils/finance';
import EmptyState from '../components/EmptyState';

const getId = (item) => item?.id || item?._id || '';

export default function Overlaps() {
  const [subs, setSubs] = useState([]);
  const [selected, setSelected] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadSubscriptions = async () => {
      setLoading(true);
      setError('');

      try {
        const result = await api('/subscriptions');

        setSubs(
          (result.subscriptions || []).filter(
            (s) => s.status !== 'cancelled'
          )
        );
      } catch (e) {
        setError(e.message || 'Unable to load subscriptions.');
      } finally {
        setLoading(false);
      }
    };

    loadSubscriptions();
  }, []);

  // Group active subscriptions by category.
  const groups = Object.entries(
    subs.reduce((acc, subscription) => {
      const category = subscription.category || 'Uncategorized';

      if (!acc[category]) {
        acc[category] = [];
      }

      acc[category].push(subscription);
      return acc;
    }, {})
  ).filter(([, list]) => list.length > 1);

  // Estimate overlap by keeping the lowest-cost service in each category.
  const total = groups.reduce((totalAmount, [, list]) => {
    const costs = list.map((s) =>
      monthlyCost(s.cost, s.billingCycle)
    );

    return (
      totalAmount +
      costs.reduce((sum, cost) => sum + cost, 0) -
      Math.min(...costs)
    );
  }, 0);

  // Calculate the monthly cost of selected subscriptions.
  const selectedMonthly = subs
    .filter((s) => selected.includes(getId(s)))
    .reduce(
      (totalAmount, s) =>
        totalAmount + monthlyCost(s.cost, s.billingCycle),
      0
    );

  const toggleSubscription = (id, checked) => {
    if (!id) return;

    setSelected((previous) =>
      checked
        ? [...previous, id]
        : previous.filter((item) => item !== id)
    );
  };

  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">POTENTIAL COST LEAKS</span>
          <h1>Overlap detector</h1>
          <p>
            Find categories where you may be paying for multiple
            similar services.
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
          <p className="muted-copy">
            Loading your subscriptions...
          </p>
        </div>
      ) : (
        <>
          <div className="info-banner">
            <Layers3 size={20} />

            <div>
              <b>Overlap is a signal, not a verdict.</b>
              <p>
                Services in the same category may serve different
                needs. Review what each service provides before
                cancelling anything.
              </p>
            </div>
          </div>

          <div className="stat-grid">
            <div className="stat-card tone-amber">
              <div className="stat-top">
                Potential monthly overlap spend
              </div>
              <strong>{money(total)}</strong>
              <small>
                Assumes keeping the lowest-cost service in each
                shared category
              </small>
            </div>

            <div className="stat-card tone-blue">
              <div className="stat-top">
                Categories to review
              </div>
              <strong>{groups.length}</strong>
              <small>
                Categories with more than one active service
              </small>
            </div>
          </div>

          <section className="panel section-panel savings-selector">
            <div className="panel-heading">
              <div>
                <span className="eyebrow">
                  PERSONAL SAVINGS CALCULATOR
                </span>
                <h2>Select subscriptions to estimate savings</h2>
              </div>
            </div>

            {subs.length > 0 ? (
              <div className="savings-select-list">
                {subs.map((s) => {
                  const id = getId(s);

                  return (
                    <label key={id || s.name}>
                      <input
                        type="checkbox"
                        checked={selected.includes(id)}
                        disabled={!id}
                        onChange={(e) =>
                          toggleSubscription(id, e.target.checked)
                        }
                      />

                      <span>
                        {s.name}
                        <small>{s.category}</small>
                      </span>

                      <b>
                        {money(
                          monthlyCost(s.cost, s.billingCycle)
                        )}/mo
                      </b>
                    </label>
                  );
                })}
              </div>
            ) : (
              <p className="muted-copy">
                Add subscriptions to use the savings calculator.
              </p>
            )}

            <div className="savings-result">
              <span>Selected monthly subscription cost</span>
              <strong>{money(selectedMonthly)} / month</strong>
              <small>
                {money(selectedMonthly * 12)} annualized
              </small>
            </div>
          </section>

          {groups.length > 0 ? (
            <div className="overlap-grid">
              {groups.map(([category, list]) => {
                const sorted = [...list].sort(
                  (a, b) =>
                    monthlyCost(a.cost, a.billingCycle) -
                    monthlyCost(b.cost, b.billingCycle)
                );

                const possible = sorted
                  .slice(1)
                  .reduce(
                    (sum, s) =>
                      sum + monthlyCost(s.cost, s.billingCycle),
                    0
                  );

                return (
                  <article
                    className="panel overlap-card"
                    key={category}
                  >
                    <div className="panel-heading">
                      <div>
                        <span className="eyebrow">
                          CATEGORY REVIEW
                        </span>
                        <h2>{category}</h2>
                      </div>

                      <span className="status-pill status-amber">
                        {list.length} services
                      </span>
                    </div>

                    <p className="muted-copy">
                      Potential savings if you decide the additional
                      services are unnecessary.
                    </p>

                    <strong className="overlap-saving">
                      {money(possible)}
                      <small>/ month</small>
                    </strong>

                    <div className="overlap-services">
                      {sorted.map((s, index) => (
                        <div
                          className="overlap-service"
                          key={getId(s) || s.name}
                        >
                          <span className="service-avatar">
                            {s.name?.[0]?.toUpperCase() || '?'}
                          </span>

                          <div>
                            <b>{s.name}</b>
                            <small>
                              {index === 0
                                ? 'Lowest normalized monthly cost'
                                : 'Review for possible overlap'}
                            </small>
                          </div>

                          <strong>
                            {money(
                              monthlyCost(s.cost, s.billingCycle)
                            )}
                            /mo
                          </strong>
                        </div>
                      ))}
                    </div>

                    <div className="form-hint">
                      Cove suggests reviewing these services; it
                      does not assume they are duplicates.
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <EmptyState
              icon={TrendingDown}
              title="No potential overlaps found"
              description="Add services in shared categories to see where you may have overlapping subscriptions."
            />
          )}
        </>
      )}
    </>
  );
}
