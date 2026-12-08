
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useForm } from 'react-hook-form';
import {
  ShieldCheck,
  ArrowRight,
  TrendingDown
} from 'lucide-react';

export default function AuthPage({ signup = false, admin = false }) {
  const [isSignup, setIsSignup] = useState(signup && !admin);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const { login, register } = useAuth();
  const nav = useNavigate();

  const {
    register: field,
    handleSubmit,
    formState: { errors }
  } = useForm();

  const submit = async (data) => {
    setBusy(true);
    setError('');

    try {
      if (isSignup && !admin) {
        await register({
          name: data.name.trim(),
          email: data.email.trim(),
          password: data.password
        });

        nav('/app');
      } else {
        await login(
          {
            email: data.email.trim(),
            password: data.password
          },
          admin ? 'admin' : 'user'
        );

        nav(admin ? '/admin' : '/app');
      }
    } catch (e) {
      setError(e.message || 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const switchMode = () => {
    setIsSignup((current) => !current);
    setError('');
  };

  return (
    <div className="auth-page">
      <div className="auth-aside">
        <Link className="brand auth-brand" to="/">
          <span className="brand-mark">c</span>
          <span>
            Cove
            <small>SUBSCRIPTION INTELLIGENCE</small>
          </span>
        </Link>

        <div>
          <span className="eyebrow">
            A clearer view of recurring costs
          </span>

          <h1>
            Know what you're paying. Catch what you shouldn't.
          </h1>

          <p>
            Cove brings your subscriptions, renewals and unexpected
            charges into one calm, clear workspace.
          </p>

          <div className="auth-proof">
            <span>
              <ShieldCheck /> Financial protection
            </span>
            <span>
              <TrendingDown /> Smarter recurring spend
            </span>
          </div>
        </div>

        <small className="aside-note">
          Your subscriptions, in clearer water.
        </small>
      </div>

      <main className="auth-main">
        <form
          className="auth-card"
          onSubmit={handleSubmit(submit)}
        >
          <span className="eyebrow">
            {admin ? 'ADMIN ACCESS' : 'WELCOME TO COVE'}
          </span>

          <h2>
            {admin
              ? 'Administrator sign in'
              : isSignup
                ? 'Create your account'
                : 'Welcome back'}
          </h2>

          <p>
            {isSignup
              ? 'Start getting clarity on your recurring expenses.'
              : 'Sign in to review your subscription health.'}
          </p>

          {error && (
            <div className="alert alert-danger" role="alert">
              {error}
            </div>
          )}

          {isSignup && !admin && (
            <label>
              Full name
              <input
                {...field('name', {
                  required: 'Name is required.',
                  validate: (value) =>
                    value.trim().length > 0 || 'Name is required.'
                })}
                placeholder="Your name"
              />

              {errors.name && (
                <small className="field-error">
                  {errors.name.message}
                </small>
              )}
            </label>
          )}

          <label>
            Email address
            <input
              type="email"
              {...field('email', {
                required: 'Email is required.',
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: 'Enter a valid email address.'
                }
              })}
              placeholder="you@example.com"
            />

            {errors.email && (
              <small className="field-error">
                {errors.email.message}
              </small>
            )}
          </label>

          <label>
            Password
            <input
              type="password"
              {...field('password', {
                required: 'Password is required.',
                minLength: {
                  value: 6,
                  message: 'Use at least 6 characters.'
                }
              })}
              placeholder="At least 6 characters"
            />

            {errors.password && (
              <small className="field-error">
                {errors.password.message}
              </small>
            )}
          </label>

          <button
            className="btn btn-primary btn-full"
            type="submit"
            disabled={busy}
          >
            {busy
              ? 'Please wait...'
              : isSignup
                ? 'Create account'
                : 'Sign in'}

            <ArrowRight size={17} />
          </button>

          {!admin && (
            <>
              <div className="auth-switch">
                {isSignup
                  ? 'Already have an account?'
                  : 'New to Cove?'}

                <button
                  type="button"
                  onClick={switchMode}
                >
                  {isSignup ? 'Sign in' : 'Create an account'}
                </button>
              </div>

              <Link className="muted-link" to="/admin-login">
                Administrator access
              </Link>
            </>
          )}
        </form>
      </main>
    </div>
  );
}
