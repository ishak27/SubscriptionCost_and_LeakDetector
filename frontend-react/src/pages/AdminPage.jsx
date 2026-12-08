
import { useEffect, useState, useCallback } from 'react';
import {
  Users,
  ShieldCheck,
  RefreshCw,
  Trash2,
  UserPlus,
  LogOut
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { api, json } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { money } from '../utils/finance';

export default function AdminPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState('');

  const { logout, user } = useAuth();
  const nav = useNavigate();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm();

  const load = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const result = await api('/admin/overview');
      setData(result);
    } catch (e) {
      setError(e.message || 'Unable to load admin overview.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const create = async (formData) => {
    setBusy(true);
    setError('');
    setSuccess('');

    try {
      await api('/admin/users', json('POST', formData));

      setSuccess('User created successfully.');
      reset();
      await load();
    } catch (e) {
      setError(e.message || 'Unable to create user.');
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id) => {
    if (!id) {
      setError('Invalid user ID.');
      return;
    }

    if (
      !window.confirm(
        'Delete this user and their subscription and budget data?'
      )
    ) {
      return;
    }

    setDeletingId(id);
    setError('');
    setSuccess('');

    try {
      await api(`/admin/users/${encodeURIComponent(id)}`, {
        method: 'DELETE'
      });

      setSuccess('User and their project data deleted.');
      await load();
    } catch (e) {
      setError(e.message || 'Unable to delete user.');
    } finally {
      setDeletingId('');
    }
  };

  const signOut = () => {
    logout();
    nav('/admin-login');
  };

  return (
    <div className="admin-page">
      <header className="admin-top">
        <div className="brand">
          <span className="brand-mark">c</span>
          <span>
            Cove Admin
            <small>PLATFORM CONTROL</small>
          </span>
        </div>

        <div className="profile-mini">
          <span>{user?.name}</span>
          <button
            className="btn btn-secondary btn-sm"
            onClick={signOut}
          >
            <LogOut size={14} /> Sign out
          </button>
        </div>
      </header>

      <main className="admin-content">
        <div className="page-heading">
          <div>
            <span className="eyebrow">ADMINISTRATION</span>
            <h1>Platform overview</h1>
            <p>
              Manage user accounts and review platform-wide
              subscription statistics.
            </p>
          </div>

          <button
            className="btn btn-secondary"
            onClick={load}
            disabled={loading}
          >
            <RefreshCw size={16} />
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>

        {error && (
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        )}

        {success && (
          <div className="alert alert-success" role="status">
            {success}
          </div>
        )}

        <div className="stat-grid">
          <div className="stat-card tone-blue">
            <div className="stat-top">
              Registered users <Users size={18} />
            </div>
            <strong>{data?.stats?.users ?? '—'}</strong>
            <small>User accounts</small>
          </div>

          <div className="stat-card tone-purple">
            <div className="stat-top">
              Subscriptions <ShieldCheck size={18} />
            </div>
            <strong>{data?.stats?.subscriptions ?? '—'}</strong>
            <small>Across all users</small>
          </div>

          <div className="stat-card tone-amber">
            <div className="stat-top">Monthly spending</div>
            <strong>
              {money(data?.stats?.monthlySpending || 0)}
            </strong>
            <small>Reported subscription costs</small>
          </div>

          <div className="stat-card tone-rose">
            <div className="stat-top">Potential annual overlap</div>
            <strong>
              {money(data?.stats?.annualLeak || 0)}
            </strong>
            <small>Category-based estimate</small>
          </div>
        </div>

        <div className="admin-grid">
          <section className="panel">
            <span className="eyebrow">ACCOUNT MANAGEMENT</span>
            <h2>Create user</h2>

            <form
              className="stack-form"
              onSubmit={handleSubmit(create)}
            >
              <label>
                Full name
                <input
                  {...register('name', {
                    required: 'Name is required.'
                  })}
                />
                {errors.name && (
                  <small className="field-error">
                    {errors.name.message}
                  </small>
                )}
              </label>

              <label>
                Email
                <input
                  type="email"
                  {...register('email', {
                    required: 'Email is required.'
                  })}
                />
                {errors.email && (
                  <small className="field-error">
                    {errors.email.message}
                  </small>
                )}
              </label>

              <label>
                Temporary password
                <input
                  type="password"
                  {...register('password', {
                    required: 'Password is required.',
                    minLength: {
                      value: 6,
                      message: 'At least 6 characters.'
                    }
                  })}
                />
                {errors.password && (
                  <small className="field-error">
                    {errors.password.message}
                  </small>
                )}
              </label>

              <button
                className="btn btn-primary"
                type="submit"
                disabled={busy}
              >
                <UserPlus size={15} />
                {busy ? 'Creating...' : 'Create user'}
              </button>
            </form>
          </section>

          <section className="panel">
            <span className="eyebrow">REGISTERED ACCOUNTS</span>
            <h2>User directory</h2>

            {loading && !data ? (
              <p className="muted-copy">Loading accounts...</p>
            ) : data?.summaries?.length ? (
              <div className="admin-users">
                {data.summaries.map((u) => (
                  <div className="admin-user-row" key={u.id}>
                    <span className="avatar">
                      {u.name?.[0]?.toUpperCase() || '?'}
                    </span>

                    <div>
                      <b>{u.name}</b>
                      <small>
                        {u.email} · {u.subs?.length || 0} subscription(s)
                      </small>
                    </div>

                    <button
                      className="icon-btn danger-icon"
                      onClick={() => remove(u.id)}
                      title="Delete user"
                      aria-label={`Delete ${u.name}`}
                      disabled={deletingId === u.id}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="muted-copy">
                {loading ? 'Loading accounts...' : 'No user accounts found.'}
              </p>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
