import { useState } from 'react';
import { User } from '../../App';
import { Calendar, LayoutDashboard, MessageSquare, Bell } from 'lucide-react';
import { InterviewSchedule } from './InterviewSchedule';
import { InterviewerStats } from './InterviewerStats';
import { NotificationsPage } from '../notifications/NotificationsPage';

interface InterviewerDashboardProps {
  user: User;
}

type Tab = 'overview' | 'schedule' | 'notifications';

export function InterviewerDashboard({ user }: InterviewerDashboardProps) {
  const [activeTab, setActiveTab] = useState<Tab>('overview');

  const tabs = [
    { id: 'overview' as Tab, label: 'Overview', icon: LayoutDashboard },
    { id: 'schedule' as Tab, label: 'Interview Schedule', icon: Calendar },
    { id: 'notifications' as Tab, label: 'Notifications', icon: Bell }
  ];

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-gray-800 mb-2">Interviewer Dashboard</h2>
        <p className="text-gray-600">View your interview schedule and submit feedback</p>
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
      {activeTab === 'overview' && <InterviewerStats user={user} />}
      {activeTab === 'schedule' && <InterviewSchedule user={user} />}
      {activeTab === 'notifications' && <NotificationsPage user={user} />}
    </div>
  );
}