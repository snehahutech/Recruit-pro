import { useState } from 'react';
import { User } from '../../App';
import { Briefcase, Upload, LayoutDashboard, Users, Bell } from 'lucide-react';
import { JobBoard } from '../jobs/JobBoard';
import { UploadCandidate } from './UploadCandidate';
import { RecruiterStats } from './RecruiterStats';
import { CandidatesTable } from './CandidatesTable';
import { NotificationsPage } from '../notifications/NotificationsPage';

interface RecruiterDashboardProps {
  user: User;
}

type Tab = 'overview' | 'jobs' | 'upload' | 'candidates' | 'notifications';

export function RecruiterDashboard({ user }: RecruiterDashboardProps) {
  const [activeTab, setActiveTab] = useState<Tab>('overview');

  const tabs = [
    { id: 'overview' as Tab, label: 'Overview', icon: LayoutDashboard },
    { id: 'jobs' as Tab, label: 'Job Openings', icon: Briefcase },
    { id: 'upload' as Tab, label: 'Upload Candidates', icon: Upload },
    { id: 'candidates' as Tab, label: 'My Candidates', icon: Users },
    { id: 'notifications' as Tab, label: 'Notifications', icon: Bell }
  ];

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-gray-800 mb-2">Recruiter Dashboard</h2>
        <p className="text-gray-600">View job openings and submit candidate profiles</p>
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
      {activeTab === 'overview' && <RecruiterStats user={user} />}
      {activeTab === 'jobs' && <JobBoard user={user} canManage={false} />}
      {activeTab === 'upload' && <UploadCandidate user={user} />}
      {activeTab === 'candidates' && <CandidatesTable user={user} />}
      {activeTab === 'notifications' && <NotificationsPage user={user} />}
    </div>
  );
}