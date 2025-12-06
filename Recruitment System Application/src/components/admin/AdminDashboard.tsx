import { useState } from 'react';
import { User } from '../../App';
import { Users, Briefcase, TrendingUp, UserPlus, LayoutDashboard, UserCheck, Settings as SettingsIcon, Bell } from 'lucide-react';
import { JobBoard } from '../jobs/JobBoard';
import { UserManagement } from './UserManagement';
import { OverviewStats } from '../dashboard/OverviewStats';
import { CandidatesList } from './CandidatesList';
import { Settings } from './Settings';
import { NotificationManager } from '../notifications/NotificationManager';

interface AdminDashboardProps {
  user: User;
}

type Tab = 'overview' | 'jobs' | 'users' | 'candidates' | 'notifications' | 'settings';

export function AdminDashboard({ user }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<Tab>('overview');

  const tabs = [
    { id: 'overview' as Tab, label: 'Overview', icon: LayoutDashboard },
    { id: 'jobs' as Tab, label: 'Job Board', icon: Briefcase },
    { id: 'candidates' as Tab, label: 'All Candidates', icon: UserCheck },
    { id: 'users' as Tab, label: 'User Management', icon: Users },
    { id: 'notifications' as Tab, label: 'Notifications', icon: Bell },
    { id: 'settings' as Tab, label: 'Settings', icon: SettingsIcon }
  ];

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-gray-800 mb-2">{user.companyName} - Admin Dashboard</h2>
        <p className="text-gray-600">Welcome, {user.name}. Manage your recruitment process, jobs, and team members</p>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="flex gap-4 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? 'border-theme-primary text-theme-primary'
                  : 'border-transparent text-gray-600 hover:text-gray-800'
              }`}
            >
              <tab.icon className="w-5 h-5" />
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Content */}
      {activeTab === 'overview' && <OverviewStats user={user} />}
      {activeTab === 'jobs' && <JobBoard user={user} canManage={true} />}
      {activeTab === 'candidates' && <CandidatesList user={user} />}
      {activeTab === 'users' && <UserManagement user={user} />}
      {activeTab === 'notifications' && <NotificationManager user={user} />}
      {activeTab === 'settings' && <Settings user={user} />}
    </div>
  );
}