import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Link
} from 'react-router-dom';

import { AuthProvider, useAuth } from './context/AuthContext';
import { CurrencyProvider } from './context/CurrencyContext';
import { ThemeProvider } from './context/ThemeContext';
import { NotificationProvider } from './context/NotificationContext';

import AppLayout from './layouts/AppLayout';

import AuthPage from './pages/AuthPage';
import Overview from './pages/Overview';
import Subscriptions from './pages/Subscriptions';
import Overlaps from './pages/Overlaps';
import PriceHikes from './pages/PriceHikes';
import Trials from './pages/Trials';
import Cancellations from './pages/Cancellations';
import Budget from './pages/Budget';
import Calendar from "./pages/Calendar.jsx";
import Reports from './pages/Reports';
import Notifications from './pages/Notifications';
import Settings from './pages/Settings';
import AdminPage from './pages/AdminPage';

import {
  ArrowRight,
  ShieldCheck,
  TrendingDown,
  CalendarClock,
  AlertTriangle
} from 'lucide-react';

function Protected({ children, role = 'user' }) {
  const { user, checking } = useAuth();

  if (checking) {
    return (
      <div className="loading-state">
        Checking your session…
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (role === 'admin' && user.role !== 'admin') {
    return <Navigate to="/app" replace />;
  }

  if (role === 'user' && user.role === 'admin') {
    return <Navigate to="/admin" replace />;
  }

  return children;
}

function Landing() {
  return (
    <div className="landing">
      <nav className="landing-nav">
        <Link className="brand" to="/">
          <span className="brand-mark">c</span>
          <span>
            Cove
            <small>SUBSCRIPTION INTELLIGENCE</small>
          </span>
        </Link>

        <div>
          <Link to="/login" className="nav-plain">
            Sign in
          </Link>

          <Link to="/signup" className="btn btn-primary">
            Get started <ArrowRight size={16} />
          </Link>
        </div>
      </nav>

      <main className="landing-hero">
        <div className="hero-copy">
          <span className="eyebrow">
            <i /> FINANCIAL CLARITY FOR RECURRING COSTS
          </span>

          <h1>
            Your subscriptions.
            <br />
            <em>Under control.</em>
          </h1>

          <p>
            Find overlapping services, catch unexpected charges,
            protect free trials and stay ahead of every renewal —
            all in one place.
          </p>

          <div className="hero-actions">
            <Link className="btn btn-primary" to="/signup">
              Explore Cove <ArrowRight size={17} />
            </Link>

            <span>
              No bank connection. No payment processing.
            </span>
          </div>

          <div className="hero-trust">
            <span>
              <ShieldCheck size={16} /> You stay in control
            </span>

            <span>
              <TrendingDown size={16} /> Find recurring cost leaks
            </span>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-glow" />

          <div className="mock-window">
            <div className="mock-top">
              <span />
              <span />
              <span />
              <small>cove / overview</small>
            </div>

            <div className="mock-content">
              <div className="mock-greeting">
                Your recurring spend
                <b>₹4,280</b>
                <small>estimated monthly</small>
              </div>

              <div className="mock-stats">
                <div>
                  <small>Active services</small>
                  <b>08</b>
                </div>

                <div>
                  <small>Potential overlaps</small>
                  <b>02</b>
                </div>
              </div>

              <div className="mock-alert">
                <AlertTriangle size={17} />

                <span>
                  <b>Price change recorded</b>
                  <small>
                    A subscription increased by ₹150/mo
                  </small>
                </span>
              </div>

              <div className="mock-lines">
                <i />
                <i />
                <i />
              </div>
            </div>
          </div>

          <div className="float-card float-one">
            <CalendarClock size={18} />

            <span>
              <b>Trial protection</b>
              <small>Reminder scheduled</small>
            </span>
          </div>

          <div className="float-card float-two">
            <ShieldCheck size={18} />

            <span>
              <b>Charge reviewed</b>
              <small>You're in control</small>
            </span>
          </div>
        </div>
      </main>

      <section className="landing-features">
        <div className="landing-section-heading">
          <span className="eyebrow">
            A BETTER WAY TO STAY ON TOP
          </span>

          <h2>More than a list of subscriptions.</h2>

          <p>
            Tools that help you understand, question and manage
            recurring charges.
          </p>
        </div>

        <div className="landing-feature-grid">
          <article>
            <TrendingDown />
            <h3>Find the overlap</h3>
            <p>
              Spot multiple services in the same category and
              decide what is worth keeping.
            </p>
          </article>

          <article>
            <AlertTriangle />
            <h3>Track price changes</h3>
            <p>
              Record subscription price changes and understand
              their impact on your monthly spend.
            </p>
          </article>

          <article>
            <CalendarClock />
            <h3>Protect your free trials</h3>
            <p>
              Track expiry dates and receive reminders before
              an unwanted renewal.
            </p>
          </article>

          <article>
            <ShieldCheck />
            <h3>Make confident decisions</h3>
            <p>
              Track cancellation plans and see the potential
              savings before your next renewal.
            </p>
          </article>
        </div>
      </section>

      <footer className="landing-footer">
        Cove · Subscription intelligence & financial protection

        <span>
          No payment processing or bank-account access.
        </span>
      </footer>
    </div>
  );
}

function Providers() {
  return (
    <AuthProvider>
      <CurrencyProvider>
        <ThemeProvider>
          <BrowserRouter>
            <NotificationProvider>
              <Routes>
                <Route path="/" element={<Landing />} />

                <Route
                  path="/login"
                  element={<AuthPage />}
                />

                <Route
                  path="/signup"
                  element={<AuthPage signup />}
                />

                <Route
                  path="/admin-login"
                  element={<AuthPage admin />}
                />

                <Route
                  path="/app"
                  element={
                    <Protected>
                      <AppLayout />
                    </Protected>
                  }
                >
                  <Route index element={<Overview />} />

                  <Route
                    path="subscriptions"
                    element={<Subscriptions />}
                  />

                  <Route
                    path="overlaps"
                    element={<Overlaps />}
                  />

                  <Route
                    path="price-hikes"
                    element={<PriceHikes />}
                  />

                  <Route
                    path="trials"
                    element={<Trials />}
                  />

                  <Route
                    path="cancellations"
                    element={<Cancellations />}
                  />

                  <Route
                    path="budget"
                    element={<Budget />}
                  />

                  <Route
                    path="calendar"
                    element={<Calendar />}
                  />

                  <Route
                    path="reports"
                    element={<Reports />}
                  />

                  <Route
                    path="notifications"
                    element={<Notifications />}
                  />

                  <Route
                    path="settings"
                    element={<Settings />}
                  />
                </Route>

                <Route
                  path="/admin"
                  element={
                    <Protected role="admin">
                      <AdminPage />
                    </Protected>
                  }
                />

                <Route
                  path="*"
                  element={<Navigate to="/" replace />}
                />
              </Routes>
            </NotificationProvider>
          </BrowserRouter>
        </ThemeProvider>
      </CurrencyProvider>
    </AuthProvider>
  );
}

export default function App() {
  return <Providers />;
}
