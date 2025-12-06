import { User } from '../../App';
import { Users, UserCheck, UserX, Clock } from 'lucide-react';

interface HRStatsProps {
  user: User;
}

export function HRStats({ user }: HRStatsProps) {
  const stats = [
    { label: 'Total Candidates', value: '45', icon: Users, color: 'indigo' },
    { label: 'Shortlisted', value: '18', icon: UserCheck, color: 'green' },
    { label: 'Rejected', value: '12', icon: UserX, color: 'red' },
    { label: 'Pending Review', value: '15', icon: Clock, color: 'yellow' }
  ];

  const recentCandidates = [
    { name: 'John Smith', job: 'Senior Full Stack Developer', relevancy: 92, status: 'pending' },
    { name: 'Sarah Johnson', job: 'Product Manager', relevancy: 88, status: 'shortlisted' },
    { name: 'Michael Chen', job: 'UI/UX Designer', relevancy: 85, status: 'pending' },
    { name: 'Emily Davis', job: 'Senior Full Stack Developer', relevancy: 78, status: 'later' }
  ];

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
            <p className="text-gray-600">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Recent Candidates */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-gray-800 mb-4">Recent Candidates (High Relevancy)</h3>
        <div className="space-y-4">
          {recentCandidates.map((candidate, index) => (
            <div key={index} className="flex items-center justify-between pb-4 border-b border-gray-100 last:border-0">
              <div className="flex-1">
                <p className="text-gray-800">{candidate.name}</p>
                <p className="text-gray-500 text-sm">{candidate.job}</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-gray-600">Relevancy</p>
                  <div className="flex items-center gap-2">
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${
                          candidate.relevancy >= 90 ? 'bg-green-600' :
                          candidate.relevancy >= 80 ? 'bg-blue-600' :
                          'bg-yellow-600'
                        }`}
                        style={{ width: `${candidate.relevancy}%` }}
                      />
                    </div>
                    <span className="text-gray-700">{candidate.relevancy}%</span>
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm whitespace-nowrap ${
                  candidate.status === 'shortlisted' 
                    ? 'bg-green-100 text-green-700'
                    : candidate.status === 'pending'
                    ? 'bg-yellow-100 text-yellow-700'
                    : 'bg-gray-100 text-gray-700'
                }`}>
                  {candidate.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
