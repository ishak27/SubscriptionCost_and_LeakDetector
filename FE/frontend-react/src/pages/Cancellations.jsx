
import { useEffect, useState } from 'react';
import {
  ExternalLink,
  ClipboardList,
  LoaderCircle,
  CheckCircle2
} from 'lucide-react';

import { api, json } from '../services/api';
import { money, monthlyCost } from '../utils/finance';
import EmptyState from '../components/EmptyState';

export default function Cancellations() {
  const [subs, setSubs] = useState([]);
  const [requests, setRequests] = useState([]);

  const [selected, setSelected] = useState('');
  const [status, setStatus] = useState('in-progress');
  const [notes, setNotes] = useState('');
  const [link, setLink] = useState('');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  // Load subscriptions and cancellation history
  const load = async () => {
    try {
      setError('');

      const [subscriptionData, cancellationData] = await Promise.all([
        api('/subscriptions'),
        api('/intelligence/cancellations')
      ]);

      const subscriptionList =
        subscriptionData.subscriptions || [];

      setSubs(
        subscriptionList.filter(
          subscription => subscription.status !== 'cancelled'
        )
      );

      setRequests(cancellationData.requests || []);
    } catch (err) {
      setError(err.message || 'Unable to load cancellation details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  // Support both MongoDB _id and serialized id
  const getSubscriptionId = subscription =>
    subscription?.id || subscription?._id || '';

  const chosen = subs.find(
    subscription =>
      String(getSubscriptionId(subscription)) === String(selected)
  );

  // Save cancellation progress
  const save = async () => {
    if (!selected) {
      setError('Please select a subscription first.');
      return;
    }

    if (link.trim()) {
      try {
        new URL(link);
      } catch {
        setError('Please enter a valid cancellation URL.');
        return;
      }
    }

    setBusy(true);
    setError('');
    setSuccess('');

    try {
      await api(
        '/intelligence/cancellations',
        json('POST', {
          subscriptionId: selected,
          status,
          notes: notes.trim(),
          cancellationLink: link.trim()
        })
      );

      setNotes('');
      setLink('');
      setSelected('');
      setStatus('in-progress');

      await load();

      setSuccess('Cancellation progress saved successfully!');
    } catch (err) {
      setError(
        err.message || 'Unable to save cancellation progress.'
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">
            TAKE CONTROL OF RENEWALS
          </span>

          <h1>Cancellation assistant</h1>

          <p>
            Plan a cancellation, follow the provider's steps
            and track potential savings.
          </p>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      {success && (
        <div className="alert alert-success">
          <CheckCircle2 size={17} />
          {success}
        </div>
      )}

      <div className="cancellation-layout">

        {/* Cancellation form */}
        <section className="panel">
          <span className="eyebrow">
            START A CANCELLATION PLAN
          </span>

          <h2>Choose a subscription</h2>

          {loading ? (
            <p>Loading subscriptions...</p>
          ) : (
            <>
              <label className="field-label">
                Subscription

                <select
                  value={selected}
                  onChange={e => {
                    setSelected(e.target.value);
                    setError('');
                  }}
                >
                  <option value="">
                    Select subscription
                  </option>

                  {subs.map(subscription => {
                    const id = getSubscriptionId(subscription);

                    return (
                      <option key={id} value={id}>
                        {subscription.name} ·{' '}
                        {money(subscription.cost)} /{' '}
                        {subscription.billingCycle}
                      </option>
                    );
                  })}
                </select>
              </label>

              {chosen && (
                <div className="savings-preview">
                  <small>
                    Potential annual savings if you stop
                    future renewals
                  </small>

                  <strong>
                    {money(
                      monthlyCost(
                        chosen.cost,
                        chosen.billingCycle
                      ) * 12
                    )}
                  </strong>

                  <span>
                    Next renewal:{' '}
                    {chosen.renewalDate
                      ? new Date(
                          chosen.renewalDate
                        ).toLocaleDateString('en-IN')
                      : 'Not specified'}
                  </span>
                </div>
              )}
            </>
          )}

          <label className="field-label">
            Progress status

            <select
              value={status}
              onChange={e => setStatus(e.target.value)}
            >
              <option value="not-started">
                Not started
              </option>

              <option value="in-progress">
                In progress
              </option>

              <option value="cancelled">
                Cancelled by me
              </option>
            </select>
          </label>

          <label className="field-label">
            Official cancellation URL (optional)

            <input
              type="url"
              value={link}
              onChange={e => setLink(e.target.value)}
              placeholder="https://provider.example/cancel"
            />
          </label>

          <label className="field-label">
            Notes

            <textarea
              rows="3"
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Steps completed, confirmation reference, etc."
            />
          </label>

          <button
            className="btn btn-primary btn-full"
            onClick={save}
            disabled={busy || loading}
          >
            {busy ? (
              <>
                <LoaderCircle size={17} />
                Saving...
              </>
            ) : (
              'Save cancellation progress'
            )}
          </button>

          <p className="form-hint">
            Cove guides and tracks the process. It does not
            log into providers or cancel subscriptions
            automatically.
          </p>
        </section>

        {/* Cancellation history */}
        <section className="panel">
          <span className="eyebrow">
            YOUR CANCELLATION PLANS
          </span>

          <h2>Progress history</h2>

          {loading ? (
            <p>Loading cancellation history...</p>
          ) : requests.length > 0 ? (
            <div className="history-list">
              {requests.map(request => (
                <div
                  className="history-row"
                  key={request._id || request.id}
                >
                  <span className="timeline-dot" />

                  <div>
                    <b>
                      {request.subscriptionName ||
                        'Subscription'}
                    </b>

                    <small>
                      {request.notes || 'No notes added'}
                      {' · '}
                      {request.updatedAt
                        ? new Date(
                            request.updatedAt
                          ).toLocaleDateString('en-IN')
                        : ''}
                    </small>

                    {request.cancellationLink && (
                      <a
                        href={request.cancellationLink}
                        target="_blank"
                        rel="noreferrer"
                        className="text-link"
                      >
                        Open provider cancellation page
                        <ExternalLink size={13} />
                      </a>
                    )}
                  </div>

                  <span
                    className={`status-pill ${
                      request.status === 'cancelled'
                        ? 'status-green'
                        : request.status === 'in-progress'
                        ? 'status-amber'
                        : 'status-muted'
                    }`}
                  >
                    {request.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={ClipboardList}
              title="No cancellation plans yet"
              description="Select a subscription to start tracking a cancellation."
            />
          )}
        </section>

      </div>
    </>
  );
}
