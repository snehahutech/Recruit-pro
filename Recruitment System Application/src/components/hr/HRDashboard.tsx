import { useState } from 'react';
import { User } from '../../App';
import { Users, LayoutDashboard, UserCheck, Bell } from 'lucide-react';
import { CandidateList } from './CandidateList';
import { HRStats } from './HRStats';
import { NotificationsPage } from '../notifications/NotificationsPage';

interface HRDashboardProps {
  user: User;
}

type Tab = 'overview' | 'candidates' | 'notifications';

export function HRDashboard({ user }: HRDashboardProps) {
  const [activeTab, setActiveTab] = useState<Tab>('overview');

  const tabs = [
    { id: 'overview' as Tab, label: 'Overview', icon: LayoutDashboard },
    { id: 'candidates' as Tab, label: 'Candidate Review', icon: UserCheck },
    { id: 'notifications' as Tab, label: 'Notifications', icon: Bell }
  ];

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-gray-800 mb-2">HR Dashboard</h2>
        <p className="text-gray-600">Review candidates and manage interview process</p>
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
      {activeTab === 'overview' && <HRStats user={user} />}
      {activeTab === 'candidates' && <CandidateList user={user} />}
      {activeTab === 'notifications' && <NotificationsPage user={user} />}
    </div>
  );
}