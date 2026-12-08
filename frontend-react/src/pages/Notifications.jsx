
import { useEffect, useState } from 'react';
import { useNotifications } from '../context/NotificationContext';
import { Bell, CheckCheck } from 'lucide-react';
import EmptyState from '../components/EmptyState';

const getId = (notification) =>
  notification?.id || notification?._id || '';

export default function Notifications() {
  const {
    notifications = [],
    markRead,
    refresh
  } = useNotifications();

  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [markingId, setMarkingId] = useState('');

  const handleRefresh = async () => {
    setError('');
    setRefreshing(true);

    try {
      await refresh();
    } catch (e) {
      setError(e.message || 'Unable to refresh notifications.');
    } finally {
      setRefreshing(false);
    }
  };

  const handleMarkRead = async (id) => {
    if (!id) {
      setError('Invalid notification ID.');
      return;
    }

    setError('');
    setMarkingId(id);

    try {
      await markRead(id);
    } catch (e) {
      setError(e.message || 'Unable to mark notification as read.');
    } finally {
      setMarkingId('');
    }
  };

  useEffect(() => {
    // Notifications are loaded by NotificationContext.
  }, []);

  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">COVE ALERTS</span>
          <h1>Notifications</h1>
          <p>
            Trial reminders, recorded price changes and account updates.
          </p>
        </div>

        <button
          className="btn btn-secondary"
          onClick={handleRefresh}
          disabled={refreshing}
        >
          <CheckCheck size={16} />
          {refreshing ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {notifications.length > 0 ? (
        <div className="panel notification-list">
          {notifications.map((n) => {
            const id = getId(n);

            return (
              <article
                className={`notification-row ${
                  n.read ? 'is-read' : ''
                }`}
                key={id || `${n.title}-${n.createdAt}`}
              >
                <span className="notification-icon">
                  <Bell size={18} />
                </span>

                <div>
                  <b>{n.title}</b>
                  <p>{n.message}</p>
                  <small>
                    {n.createdAt
                      ? new Date(n.createdAt).toLocaleString('en-IN')
                      : 'Date unavailable'}
                  </small>
                </div>

                {!n.read && (
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleMarkRead(id)}
                    disabled={markingId === id}
                  >
                    {markingId === id ? 'Updating...' : 'Mark read'}
                  </button>
                )}
              </article>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={Bell}
          title="No notifications yet"
          description="Cove will show trial reminders and price-change alerts here."
        />
      )}
    </>
  );
}
