import { User } from '../App';
import { Building2, LogOut, User as UserIcon, Bell } from 'lucide-react';
import { useNotifications } from '../contexts/NotificationContext';

interface HeaderProps {
  user: User;
  onLogout: () => void;
}

export function Header({ user, onLogout }: HeaderProps) {
  const { unreadCount } = useNotifications();
  const roleLabels = {
    admin: 'Company Admin',
    recruiter: 'Recruiter',
    hr: 'HR Manager',
    interviewer: 'Interviewer'
  };

  return (
    <header className="sticky top-0 z-50 shadow-lg" style={{ backgroundColor: 'var(--color-primary)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Building2 className="w-8 h-8 text-white" />
            <div>
              <h1 className="text-white">RecruitPro</h1>
              <p className="text-white/80 text-sm">by Hutech Solutions</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-lg backdrop-blur-sm">
              <UserIcon className="w-5 h-5 text-white" />
              <div className="hidden sm:block">
                <p className="text-white">{user.name}</p>
                <p className="text-white/80 text-sm">{roleLabels[user.role]}</p>
              </div>
            </div>
            
            <button
              onClick={onLogout}
              className="flex items-center gap-2 px-4 py-2 text-white hover:bg-white/10 rounded-lg transition-colors"
            >
              <LogOut className="w-5 h-5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}