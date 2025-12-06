import { useState, useEffect } from 'react';
import { User } from '../../App';
import { Briefcase, Users, UserCheck, TrendingUp, Calendar, CheckCircle, Loader } from 'lucide-react';

interface OverviewStatsProps {
  user: User;
}

export function OverviewStats({ user }: OverviewStatsProps) {
  const [stats, setStats] = useState([
    { label: 'Active Jobs', value: '0', icon: Briefcase, color: 'indigo', change: '' },
    { label: 'Total Candidates', value: '0', icon: Users, color: 'blue', change: '' },
    { label: 'Shortlisted', value: '0', icon: UserCheck, color: 'green', change: '' },
    { label: 'Interviews Scheduled', value: '0', icon: Calendar, color: 'purple', change: '' }
  ]);

  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [jobPerformance, setJobPerformance] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`http://localhost:5000/api/stats/overview/company/${user.companyId}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.ok) {
          const data = await response.json();
          const { stats: apiStats, jobPerformance: jobs, recentActivity: activity } = data;

          // Update stats
          setStats([
            { label: 'Active Jobs', value: apiStats.activeJobs.toString(), icon: Briefcase, color: 'indigo', change: '' },
            { label: 'Total Candidates', value: apiStats.totalCandidates.toString(), icon: Users, color: 'blue', change: '' },
            { label: 'Shortlisted', value: apiStats.shortlisted.toString(), icon: UserCheck, color: 'green', change: '' },
            { label: 'Interviews Scheduled', value: apiStats.interviewed.toString(), icon: Calendar, color: 'purple', change: '' }
          ]);

          setJobPerformance(jobs);
          setRecentActivity(activity);
        } else {
          setError('Failed to fetch stats');
        }
      } catch (err: any) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStats();
  }, [user.companyId]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <Loader className="w-12 h-12 text-indigo-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-red-700">
        <p>Failed to load dashboard: {error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-white p-6 rounded-lg border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <stat.icon className={`w-8 h-8 text-${stat.color}-600`} />
              <span className={`text-${stat.color}-600`}>{stat.value}</span>
            </div>
            <p className="text-gray-600 mb-1">{stat.label}</p>
            <p className="text-gray-500 text-sm">{stat.change}</p>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-gray-800 mb-4">Recent Activity</h3>
          <div className="space-y-4">
            {recentActivity.map((activity, index) => (
              <div key={index} className="flex items-start gap-3">
                <div className={`p-2 rounded-lg bg-${activity.color}-50`}>
                  <activity.icon className={`w-5 h-5 text-${activity.color}-600`} />
                </div>
                <div className="flex-1">
                  <p className="text-gray-800">{activity.message}</p>
                  <p className="text-gray-500 text-sm">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Job Performance */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-gray-800 mb-4">Job Performance</h3>
          <div className="space-y-4">
            {jobPerformance.length > 0 ? (
              jobPerformance.map((job, index) => (
                <div key={index} className="border-b border-gray-100 pb-4 last:border-0">
                  <p className="text-gray-800 mb-2">{job.title}</p>
                  <div className="grid grid-cols-3 gap-2 text-sm">
                    <div>
                      <p className="text-gray-500">Candidates</p>
                      <p className="text-gray-700">{job.totalCandidates}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Shortlisted</p>
                      <p className="text-green-600">{job.shortlisted}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Interviewed</p>
                      <p className="text-indigo-600">{job.interviewed}</p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-4">No jobs posted yet</p>
            )}
          </div>
        </div>
      </div>

      {/* Hiring Funnel */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-gray-800 mb-6">Recruitment Funnel</h3>
        <div className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-700">Applications Received</span>
              <span className="text-gray-800">{stats[1].value}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div className="bg-indigo-600 h-3 rounded-full" style={{ width: '100%' }}></div>
            </div>
          </div>
          
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-700">Shortlisted</span>
              <span className="text-gray-800">{stats[2].value} ({stats[1].value ? Math.round((parseInt(stats[2].value) / parseInt(stats[1].value)) * 100) : 0}%)</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div className="bg-blue-600 h-3 rounded-full" style={{ width: `${stats[1].value ? Math.round((parseInt(stats[2].value) / parseInt(stats[1].value)) * 100) : 0}%` }}></div>
            </div>
          </div>
          
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-700">Interviewed</span>
              <span className="text-gray-800">{stats[3].value} ({stats[1].value ? Math.round((parseInt(stats[3].value) / parseInt(stats[1].value)) * 100) : 0}%)</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div className="bg-green-600 h-3 rounded-full" style={{ width: `${stats[1].value ? Math.round((parseInt(stats[3].value) / parseInt(stats[1].value)) * 100) : 0}%` }}></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
