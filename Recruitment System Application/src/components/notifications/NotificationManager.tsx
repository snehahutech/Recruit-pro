import { useState } from 'react';
import { User } from '../../App';
import { Send, Bell, Info, CheckCircle, AlertTriangle, AlertCircle } from 'lucide-react';
import { useNotifications } from '../../contexts/NotificationContext';

interface NotificationManagerProps {
  user: User;
}

type NotificationType = 'info' | 'success' | 'warning' | 'error';

export function NotificationManager({ user }: NotificationManagerProps) {
  const { addNotification, notifications } = useNotifications();
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [type, setType] = useState<NotificationType>('info');
  const [targetRoles, setTargetRoles] = useState<string[]>([]);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !message.trim()) {
      alert('Please fill in all required fields');
      return;
    }

    addNotification({
      title: title.trim(),
      message: message.trim(),
      type,
      createdBy: user.name,
      targetRoles: targetRoles.length > 0 ? targetRoles : undefined
    });

    // Reset form
    setTitle('');
    setMessage('');
    setType('info');
    setTargetRoles([]);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  const handleRoleToggle = (role: string) => {
    setTargetRoles(prev =>
      prev.includes(role)
        ? prev.filter(r => r !== role)
        : [...prev, role]
    );
  };

  const recentNotifications = notifications.slice(0, 5);

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-gray-800 mb-2">Notification Management</h2>
        <p className="text-gray-600">Send notifications to users across all modules</p>
      </div>

      {showSuccess && (
        <div className="mb-6 bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg flex items-center gap-2">
          <CheckCircle className="w-5 h-5" />
          Notification sent successfully to all users!
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Create Notification Form */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-gray-800 mb-4 flex items-center gap-2">
              <Bell className="w-5 h-5" />
              Create New Notification
            </h3>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-gray-700 mb-2">
                  Notification Type *
                </label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <button
                    type="button"
                    onClick={() => setType('info')}
                    className={`p-3 rounded-lg border-2 transition-all ${
                      type === 'info'
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <Info className="w-5 h-5 text-blue-500 mx-auto mb-1" />
                    <p className="text-sm text-gray-700">Info</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setType('success')}
                    className={`p-3 rounded-lg border-2 transition-all ${
                      type === 'success'
                        ? 'border-green-500 bg-green-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <CheckCircle className="w-5 h-5 text-green-500 mx-auto mb-1" />
                    <p className="text-sm text-gray-700">Success</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setType('warning')}
                    className={`p-3 rounded-lg border-2 transition-all ${
                      type === 'warning'
                        ? 'border-yellow-500 bg-yellow-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <AlertTriangle className="w-5 h-5 text-yellow-500 mx-auto mb-1" />
                    <p className="text-sm text-gray-700">Warning</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setType('error')}
                    className={`p-3 rounded-lg border-2 transition-all ${
                      type === 'error'
                        ? 'border-red-500 bg-red-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <AlertCircle className="w-5 h-5 text-red-500 mx-auto mb-1" />
                    <p className="text-sm text-gray-700">Error</p>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-gray-700 mb-2">
                  Title *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter notification title"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-gray-700 mb-2">
                  Message *
                </label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Enter notification message"
                  rows={4}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-gray-700 mb-2">
                  Target Audience
                </label>
                <p className="text-sm text-gray-500 mb-3">
                  Select specific roles or leave empty to send to all users
                </p>
                <div className="flex flex-wrap gap-2">
                  {['recruiter', 'hr', 'interviewer'].map(role => (
                    <label
                      key={role}
                      className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
                    >
                      <input
                        type="checkbox"
                        checked={targetRoles.includes(role)}
                        onChange={() => handleRoleToggle(role)}
                        className="rounded"
                      />
                      <span className="text-gray-700 capitalize">{role}</span>
                    </label>
                  ))}
                </div>
                {targetRoles.length === 0 && (
                  <p className="text-sm text-gray-500 mt-2">
                    📢 Will be sent to all users
                  </p>
                )}
              </div>

              <button
                type="submit"
                className="w-full bg-theme-primary text-white py-3 rounded-lg bg-theme-primary-hover transition-colors flex items-center justify-center gap-2"
              >
                <Send className="w-5 h-5" />
                Send Notification
              </button>
            </form>
          </div>
        </div>

        {/* Recent Notifications */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-gray-800 mb-4">Recent Notifications</h3>
            
            {recentNotifications.length === 0 ? (
              <p className="text-gray-500 text-center py-8">
                No notifications sent yet
              </p>
            ) : (
              <div className="space-y-3">
                {recentNotifications.map(notif => {
                  const typeColors = {
                    info: 'bg-blue-100 text-blue-700',
                    success: 'bg-green-100 text-green-700',
                    warning: 'bg-yellow-100 text-yellow-700',
                    error: 'bg-red-100 text-red-700'
                  };

                  return (
                    <div
                      key={notif.id}
                      className="p-3 border border-gray-200 rounded-lg"
                    >
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <p className="text-gray-800 text-sm">{notif.title}</p>
                        <span className={`text-xs px-2 py-0.5 rounded ${typeColors[notif.type]}`}>
                          {notif.type}
                        </span>
                      </div>
                      <p className="text-gray-600 text-xs line-clamp-2 mb-1">
                        {notif.message}
                      </p>
                      <p className="text-gray-500 text-xs">
                        {new Date(notif.createdAt).toLocaleDateString()} at{' '}
                        {new Date(notif.createdAt).toLocaleTimeString()}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Stats */}
          <div className="bg-white rounded-lg border border-gray-200 p-6 mt-4">
            <h3 className="text-gray-800 mb-4">Statistics</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Total Sent</span>
                <span className="text-theme-primary">{notifications.length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Today</span>
                <span className="text-theme-primary">
                  {notifications.filter(n => {
                    const today = new Date();
                    const notifDate = new Date(n.createdAt);
                    return notifDate.toDateString() === today.toDateString();
                  }).length}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">This Week</span>
                <span className="text-theme-primary">
                  {notifications.filter(n => {
                    const weekAgo = new Date();
                    weekAgo.setDate(weekAgo.getDate() - 7);
                    return new Date(n.createdAt) >= weekAgo;
                  }).length}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
