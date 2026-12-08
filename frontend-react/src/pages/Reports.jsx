
import { useEffect, useState } from 'react';
import { Download, FileSpreadsheet } from 'lucide-react';
import { api } from '../services/api';
import {
  money,
  monthlyCost,
  annualCost
} from '../utils/finance';

export default function Reports() {
  const [subs, setSubs] = useState([]);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadReports = async () => {
      setLoading(true);
      setError('');

      try {
        const [subscriptionsResult, historyResult] =
          await Promise.all([
            api('/subscriptions'),
            api('/intelligence/price-history')
          ]);

        setSubs(subscriptionsResult.subscriptions || []);
        setHistory(historyResult.history || []);
      } catch (e) {
        setError(e.message || 'Unable to load reports.');
      } finally {
        setLoading(false);
      }
    };

    loadReports();
  }, []);

  const active = subs.filter(
    (s) => s.status !== 'cancelled'
  );

  const total = active.reduce(
    (sum, s) =>
      sum + monthlyCost(s.cost, s.billingCycle),
    0
  );

  const yearlyTotal = active.reduce(
    (sum, s) =>
      sum + annualCost(s.cost, s.billingCycle),
    0
  );

  const categories = Object.entries(
    active.reduce((acc, s) => {
      const category = s.category || 'Uncategorized';

      acc[category] =
        (acc[category] || 0) +
        monthlyCost(s.cost, s.billingCycle);

      return acc;
    }, {})
  ).sort((a, b) => b[1] - a[1]);

  const exportCsv = () => {
    if (!active.length) {
      setError('There are no active subscriptions to export.');
      return;
    }

    setError('');

    const rows = [
      [
        'Subscription',
        'Category',
        'Cost',
        'Billing cycle',
        'Monthly normalized',
        'Annual normalized',
        'Renewal date'
      ],
      ...active.map((s) => [
        s.name,
        s.category,
        s.cost,
        s.billingCycle,
        monthlyCost(s.cost, s.billingCycle).toFixed(2),
        annualCost(s.cost, s.billingCycle).toFixed(2),
        s.renewalDate
      ])
    ];

    const csv = rows
      .map((row) =>
        row
          .map((value) => {
            const safeValue = String(value ?? '').replace(/"/g, '""');
            return `"${safeValue}"`;
          })
          .join(',')
      )
      .join('\r\n');

    // UTF-8 BOM helps spreadsheet applications display text correctly.
    const blob = new Blob(
      ['\uFEFF', csv],
      { type: 'text/csv;charset=utf-8;' }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = 'cove-subscription-report.csv';

    document.body.appendChild(link);
    link.click();
    link.remove();

    // Delay cleanup to allow the browser to start the download.
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  if (loading) {
    return (
      <div className="loading-state">
        Loading your reports...
      </div>
    );
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">
            YOUR RECURRING COST REPORT
          </span>

          <h1>Analytics & reports</h1>

          <p>
            Review the cost of active subscriptions and export
            your records.
          </p>
        </div>

        <button
          className="btn btn-primary"
          onClick={exportCsv}
          disabled={!active.length}
        >
          <Download size={16} />
          Export CSV
        </button>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      <div className="stat-grid">
        <div className="stat-card tone-blue">
          <div className="stat-top">
            Monthly normalized spend
          </div>

          <strong>{money(total)}</strong>

          <small>Active subscriptions</small>
        </div>

        <div className="stat-card tone-purple">
          <div className="stat-top">
            Annualized spend
          </div>

          <strong>{money(yearlyTotal)}</strong>

          <small>
            Projection if current prices remain unchanged
          </small>
        </div>

        <div className="stat-card tone-amber">
          <div className="stat-top">
            Price history records
          </div>

          <strong>{history.length}</strong>

          <small>
            Manually recorded or observed changes
          </small>
        </div>
      </div>

      <section className="panel section-panel">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">
              CATEGORY BREAKDOWN
            </span>

            <h2>Monthly recurring spend</h2>
          </div>
        </div>

        {categories.length > 0 ? (
          categories.map(([name, value], index) => (
            <div
              className="bar-row report-bar"
              key={name}
            >
              <div>
                <span>{name}</span>
                <b>{money(value)}</b>
              </div>

              <div className="bar-track">
                <i
                  className={`bar-fill bar-${index % 5}`}
                  style={{
                    width: `${
                      total > 0 ? (value / total) * 100 : 0
                    }%`
                  }}
                />
              </div>
            </div>
          ))
        ) : (
          <p className="muted-copy">
            Add subscriptions to populate your report.
          </p>
        )}
      </section>

      <div className="info-banner">
        <FileSpreadsheet size={20} />

        <div>
          <b>Export is subscription data only.</b>

          <p>
            The CSV contains your saved subscription amounts,
            categories and normalized costs. It does not contain
            card numbers or banking credentials.
          </p>
        </div>
      </div>
    </>
  );
}
