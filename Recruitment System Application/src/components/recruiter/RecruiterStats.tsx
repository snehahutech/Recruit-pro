import { useState, useEffect } from 'react';
import { User } from '../../App';
import { Upload, CheckCircle, Clock, TrendingUp, Loader } from 'lucide-react';

interface RecruiterStatsProps {
  user: User;
}

interface Stats {
  totalUploaded: number;
  shortlisted: number;
  pendingReview: number;
  hired: number;
  successRate: string;
}

interface Activity {
  id: string;
  name: string;
  status: string;
  uploadedAt: Date;
}

export function RecruiterStats({ user }: RecruiterStatsProps) {
  const [stats, setStats] = useState<Stats>({
    totalUploaded: 0,
    shortlisted: 0,
    pendingReview: 0,
    hired: 0,
    successRate: '0'
  });
  const [recentActivity, setRecentActivity] = useState<Activity[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(
          `http://localhost:5000/api/candidates/stats/recruiter/${user.companyId}`,
          {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          }
        );

        if (response.ok) {
          const data = await response.json();
          setStats(data.stats);
          setRecentActivity(data.recentActivity);
        } else {
          setError('Failed to load stats');
        }
      } catch (err) {
        console.error('Failed to fetch recruiter stats:', err);
        setError('Error loading stats');
      } finally {
        setIsLoading(false);
      }
    };

    fetchStats();
  }, [user.companyId]);

  const statCards = [
    { label: 'CVs Uploaded', value: stats.totalUploaded.toString(), icon: Upload, color: 'indigo' },
    { label: 'Shortlisted', value: stats.shortlisted.toString(), icon: CheckCircle, color: 'green' },
    { label: 'Pending Review', value: stats.pendingReview.toString(), icon: Clock, color: 'yellow' },
    { label: 'Success Rate', value: `${stats.successRate}%`, icon: TrendingUp, color: 'blue' }
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <Loader className="w-12 h-12 text-indigo-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading stats...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-red-700">
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat) => (
          <div key={stat.label} className="bg-white p-6 rounded-lg border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <stat.icon className={`w-8 h-8 text-${stat.color}-600`} />
              <span className={`text-${stat.color}-600 text-2xl font-bold`}>{stat.value}</span>
            </div>
            <p className="text-gray-600">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-gray-800 mb-4">Recent Activity</h3>
        {recentActivity.length > 0 ? (
          <div className="space-y-4">
            {recentActivity.map((activity) => (
              <div
                key={activity.id}
                className="flex items-start justify-between pb-4 border-b border-gray-100 last:border-0"
              >
                <div>
                  <p className="text-gray-800">Uploaded CV for {activity.name}</p>
                  <p className="text-gray-500 text-sm">
                    {new Date(activity.uploadedAt).toLocaleDateString()} at{' '}
                    {new Date(activity.uploadedAt).toLocaleTimeString()}
                  </p>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-sm whitespace-nowrap ${
                    activity.status === 'shortlisted'
                      ? 'bg-green-100 text-green-700'
                      : activity.status === 'hired'
                      ? 'bg-blue-100 text-blue-700'
                      : activity.status === 'rejected'
                      ? 'bg-red-100 text-red-700'
                      : 'bg-yellow-100 text-yellow-700'
                  }`}
                >
                  {activity.status}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-center py-4">No recent activity</p>
        )}
      </div>
    </div>
  );
}
