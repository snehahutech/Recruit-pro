import { useState } from 'react';
import { User } from '../../App';
import { Bell, Trash2, CheckCheck, Info, CheckCircle, AlertTriangle, AlertCircle, Filter } from 'lucide-react';
import { useNotifications } from '../../contexts/NotificationContext';

interface NotificationsPageProps {
  user: User;
}

export function NotificationsPage({ user }: NotificationsPageProps) {
  const { notifications, markAsRead, markAllAsRead, deleteNotification } = useNotifications();
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');

  const filteredNotifications = notifications.filter(notif => {
    // Filter by read/unread
    if (filter === 'unread' && notif.read) return false;
    if (filter === 'read' && !notif.read) return false;

    // Filter by type
    if (typeFilter !== 'all' && notif.type !== typeFilter) return false;

    return true;
  });

  const handleNotificationClick = (id: string) => {
    markAsRead(id);
  };

  const typeConfig = {
    info: {
      bg: 'bg-blue-50',
      border: 'border-blue-200',
      text: 'text-blue-800',
      icon: Info,
      iconColor: 'text-blue-500',
      badge: 'bg-blue-100 text-blue-700'
    },
    success: {
      bg: 'bg-green-50',
      border: 'border-green-200',
      text: 'text-green-800',
      icon: CheckCircle,
      iconColor: 'text-green-500',
      badge: 'bg-green-100 text-green-700'
    },
    warning: {
      bg: 'bg-yellow-50',
      border: 'border-yellow-200',
      text: 'text-yellow-800',
      icon: AlertTriangle,
      iconColor: 'text-yellow-500',
      badge: 'bg-yellow-100 text-yellow-700'
    },
    error: {
      bg: 'bg-red-50',
      border: 'border-red-200',
      text: 'text-red-800',
      icon: AlertCircle,
      iconColor: 'text-red-500',
      badge: 'bg-red-100 text-red-700'
    }
  };

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h2 className="text-gray-800 mb-2">Notifications</h2>
          <p className="text-gray-600">View and manage all your notifications</p>
        </div>
        {notifications.filter(n => !n.read).length > 0 && (
          <button
            onClick={markAllAsRead}
            className="flex items-center gap-2 px-4 py-2 text-theme-primary hover-bg-theme-light rounded-lg transition-colors"
          >
            <CheckCheck className="w-5 h-5" />
            Mark all as read
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 mb-6">
        <div className="flex flex-wrap gap-4 items-center">
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-gray-600" />
            <span className="text-gray-700">Filter:</span>
          </div>
          
          <div className="flex gap-2">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded-lg transition-colors ${
                filter === 'all'
                  ? 'bg-theme-primary text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              All ({notifications.length})
            </button>
            <button
              onClick={() => setFilter('unread')}
              className={`px-4 py-2 rounded-lg transition-colors ${
                filter === 'unread'
                  ? 'bg-theme-primary text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Unread ({notifications.filter(n => !n.read).length})
            </button>
            <button
              onClick={() => setFilter('read')}
              className={`px-4 py-2 rounded-lg transition-colors ${
                filter === 'read'
                  ? 'bg-theme-primary text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Read ({notifications.filter(n => n.read).length})
            </button>
          </div>

          <div className="flex gap-2 ml-auto">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            >
              <option value="all">All Types</option>
              <option value="info">Info</option>
              <option value="success">Success</option>
              <option value="warning">Warning</option>
              <option value="error">Error</option>
            </select>
          </div>
        </div>
      </div>

      {/* Notifications List */}
      <div className="space-y-4">
        {filteredNotifications.length === 0 ? (
          <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
            <Bell className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-gray-800 mb-2">No notifications</h3>
            <p className="text-gray-600">
              {filter === 'unread'
                ? 'You have no unread notifications'
                : filter === 'read'
                ? 'You have no read notifications'
                : 'You have not received any notifications yet'}
            </p>
          </div>
        ) : (
          filteredNotifications.map(notif => {
            const config = typeConfig[notif.type];
            const Icon = config.icon;

            return (
              <div
                key={notif.id}
                onClick={() => handleNotificationClick(notif.id)}
                className={`bg-white rounded-lg border-2 transition-all cursor-pointer ${
                  notif.read
                    ? 'border-gray-200 hover:border-gray-300'
                    : 'border-blue-200 bg-blue-50/30 hover:border-blue-300'
                }`}
              >
                <div className="p-6">
                  <div className="flex items-start gap-4">
                    <div className={`p-3 rounded-lg ${config.bg} flex-shrink-0`}>
                      <Icon className={`w-6 h-6 ${config.iconColor}`} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4 mb-2">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="text-gray-800">{notif.title}</h3>
                            {!notif.read && (
                              <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                            )}
                          </div>
                          <p className="text-gray-600">{notif.message}</p>
                        </div>
                        <span className={`text-xs px-3 py-1 rounded-full ${config.badge} whitespace-nowrap`}>
                          {notif.type}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-4 mt-3">
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                          <span>From: {notif.createdBy}</span>
                          <span>•</span>
                          <span>
                            {new Date(notif.createdAt).toLocaleDateString()} at{' '}
                            {new Date(notif.createdAt).toLocaleTimeString()}
                          </span>
                          {notif.targetRoles && notif.targetRoles.length > 0 && (
                            <>
                              <span>•</span>
                              <span>To: {notif.targetRoles.join(', ')}</span>
                            </>
                          )}
                        </div>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (confirm('Are you sure you want to delete this notification?')) {
                              deleteNotification(notif.id);
                            }
                          }}
                          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
