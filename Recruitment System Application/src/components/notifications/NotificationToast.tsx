import { useEffect } from 'react';
import { X, Info, CheckCircle, AlertTriangle, AlertCircle } from 'lucide-react';
import { useNotifications } from '../../contexts/NotificationContext';

export function NotificationToast() {
  const { currentToast, dismissToast } = useNotifications();

  useEffect(() => {
    if (currentToast) {
      // Auto-dismiss after 5 seconds
      const timer = setTimeout(() => {
        dismissToast();
      }, 5000);

      return () => clearTimeout(timer);
    }
  }, [currentToast, dismissToast]);

  if (!currentToast) return null;

  const typeConfig = {
    info: {
      bg: 'bg-blue-50',
      border: 'border-blue-200',
      text: 'text-blue-800',
      icon: Info,
      iconColor: 'text-blue-500'
    },
    success: {
      bg: 'bg-green-50',
      border: 'border-green-200',
      text: 'text-green-800',
      icon: CheckCircle,
      iconColor: 'text-green-500'
    },
    warning: {
      bg: 'bg-yellow-50',
      border: 'border-yellow-200',
      text: 'text-yellow-800',
      icon: AlertTriangle,
      iconColor: 'text-yellow-500'
    },
    error: {
      bg: 'bg-red-50',
      border: 'border-red-200',
      text: 'text-red-800',
      icon: AlertCircle,
      iconColor: 'text-red-500'
    }
  };

  const config = typeConfig[currentToast.type];
  const Icon = config.icon;

  return (
    <div className="fixed top-20 right-4 z-[100] animate-slide-in-right">
      <div
        className={`${config.bg} ${config.border} border rounded-lg shadow-lg p-4 max-w-md min-w-[300px]`}
      >
        <div className="flex items-start gap-3">
          <Icon className={`w-6 h-6 ${config.iconColor} flex-shrink-0 mt-0.5`} />
          <div className="flex-1">
            <h4 className={`${config.text} mb-1`}>{currentToast.title}</h4>
            <p className={`${config.text} text-sm opacity-90`}>
              {currentToast.message}
            </p>
            <p className={`${config.text} text-xs opacity-70 mt-2`}>
              From: {currentToast.createdBy}
            </p>
          </div>
          <button
            onClick={dismissToast}
            className={`${config.text} hover:opacity-70 transition-opacity flex-shrink-0`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
