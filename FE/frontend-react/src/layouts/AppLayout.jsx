
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowDownRight,
  BarChart3,
  Bell,
  CalendarDays,
  ChevronDown,
  CircleDollarSign,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Repeat2,
  Settings,
  ShieldCheck,
  Sun,
  Tags,
  Wallet,
  X,
  LifeBuoy
} from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useNotifications } from '../context/NotificationContext';

const nav = [
  {
    label: 'Workspace',
    items: [
      ['Overview', '/app', LayoutDashboard],
      ['Subscriptions', '/app/subscriptions', Repeat2],
      ['Overlap detector', '/app/overlaps', Activity]
    ]
  },
  {
    label: 'Protection',
    items: [
      ['Price hike detector', '/app/price-hikes', Tags],
      ['Free trial protection', '/app/trials', ShieldCheck],
      ['Cancellation assistant', '/app/cancellations', ArrowDownRight]
    ]
  },
  {
    label: 'Manage',
    items: [
      ['Renewal calendar', '/app/calendar', CalendarDays],
      ['Budget & savings', '/app/budget', Wallet],
      ['Analytics & reports', '/app/reports', BarChart3],
      ['Notifications', '/app/notifications', Bell],
      ['Settings', '/app/settings', Settings]
    ]
  }
];

export default function AppLayout() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { unreadCount } = useNotifications();
  const navigate = useNavigate();

  return (
    <div className="app-shell">
      <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <span className="brand-mark">c</span>
          <span>
            Cove
            <small>SUBSCRIPTION INTELLIGENCE</small>
          </span>
          <button
            className="mobile-close"
            onClick={() => setOpen(false)}
          >
            <X />
          </button>
        </div>

        <div className="workspace-chip">
          <span className="avatar">
            {user?.name?.[0]?.toUpperCase() || 'C'}
          </span>
          <span>
            <b>{user?.name || 'My workspace'}</b>
            <small>Personal workspace</small>
          </span>
          <ChevronDown size={15} />
        </div>

        <nav>
          {nav.map(group => (
            <div className="nav-group" key={group.label}>
              <p>{group.label}</p>

              {group.items.map(([label, to, Icon]) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === '/app'}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `nav-link ${isActive ? 'active' : ''}`
                  }
                >
                  <Icon size={17} />
                  <span>{label}</span>

                  {label === 'Notifications' && unreadCount > 0 && (
                    <em>{unreadCount}</em>
                  )}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="help-card">
            <LifeBuoy size={18} />
            <b>Need a hand?</b>
            <small>Keep your recurring costs under control.</small>
          </div>

          <button
            className="nav-link"
            onClick={() => {
              logout();
              navigate('/login');
            }}
          >
            <LogOut size={17} />
            Sign out
          </button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button
            className="mobile-menu icon-btn"
            onClick={() => setOpen(true)}
          >
            <Menu />
          </button>

          <div className="breadcrumb">
            Workspace <span>/</span> <b>Cove</b>
          </div>

          <div className="top-actions">
            <button
              className="icon-btn"
              onClick={toggleTheme}
              title="Toggle theme"
            >
              {theme === 'light' ? (
                <Moon size={18} />
              ) : (
                <Sun size={18} />
              )}
            </button>

            <button
              className="notification-button"
              onClick={() => navigate('/app/notifications')}
            >
              <Bell size={18} />
              {unreadCount > 0 && <i>{unreadCount}</i>}
            </button>

            <div className="profile-mini">
              <span className="avatar">
                {user?.name?.[0]?.toUpperCase() || 'U'}
              </span>
              <span>{user?.name}</span>
            </div>
          </div>
        </header>

        <div className="page-content">
          <Outlet />
        </div>

        <footer className="app-footer">
          Cove · Subscription intelligence & financial protection
          <span>Organize recurring costs. Catch the leaks.</span>
        </footer>
      </main>

      {open && (
        <button
          className="sidebar-scrim"
          onClick={() => setOpen(false)}
          aria-label="Close navigation"
        />
      )}
    </div>
  );
}
