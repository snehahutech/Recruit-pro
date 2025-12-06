import { useState } from 'react';
import { User } from '../App';
import { AdminDashboard } from './admin/AdminDashboard';
import { RecruiterDashboard } from './recruiter/RecruiterDashboard';
import { HRDashboard } from './hr/HRDashboard';
import { InterviewerDashboard } from './interviewer/InterviewerDashboard';

interface DashboardProps {
  user: User;
}

export function Dashboard({ user }: DashboardProps) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {user.role === 'admin' && <AdminDashboard user={user} />}
      {user.role === 'recruiter' && <RecruiterDashboard user={user} />}
      {user.role === 'hr' && <HRDashboard user={user} />}
      {user.role === 'interviewer' && <InterviewerDashboard user={user} />}
    </div>
  );
}
