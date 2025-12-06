import { User } from '../../App';
import { Calendar, CheckCircle, Clock, UserCheck } from 'lucide-react';

interface InterviewerStatsProps {
  user: User;
}

export function InterviewerStats({ user }: InterviewerStatsProps) {
  const stats = [
    { label: 'Total Interviews', value: '15', icon: Calendar, color: 'indigo' },
    { label: 'Completed', value: '8', icon: CheckCircle, color: 'green' },
    { label: 'Upcoming', value: '5', icon: Clock, color: 'yellow' },
    { label: 'Approved Candidates', value: '6', icon: UserCheck, color: 'blue' }
  ];

  const upcomingInterviews = [
    { 
      candidate: 'John Smith', 
      position: 'Senior Full Stack Developer', 
      date: '2025-01-25', 
      time: '10:00 AM',
      status: 'confirmed'
    },
    { 
      candidate: 'Michael Chen', 
      position: 'UI/UX Designer', 
      date: '2025-01-25', 
      time: '2:00 PM',
      status: 'confirmed'
    },
    { 
      candidate: 'Lisa Anderson', 
      position: 'Senior Full Stack Developer', 
      date: '2025-01-26', 
      time: '11:00 AM',
      status: 'pending'
    }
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

      {/* Upcoming Interviews */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-gray-800 mb-4">Upcoming Interviews</h3>
        <div className="space-y-4">
          {upcomingInterviews.map((interview, index) => (
            <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <p className="text-gray-800">{interview.candidate}</p>
                <p className="text-gray-600 text-sm">{interview.position}</p>
              </div>
              <div className="text-right">
                <p className="text-gray-800">{new Date(interview.date).toLocaleDateString()}</p>
                <p className="text-gray-600 text-sm">{interview.time}</p>
              </div>
              <span className={`px-3 py-1 rounded-full text-sm ${
                interview.status === 'confirmed'
                  ? 'bg-green-100 text-green-700'
                  : 'bg-yellow-100 text-yellow-700'
              }`}>
                {interview.status}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Feedback */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-gray-800 mb-4">Recent Feedback Submitted</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-4 border-b border-gray-100">
            <div>
              <p className="text-gray-800">Sarah Johnson</p>
              <p className="text-gray-600 text-sm">Product Manager</p>
            </div>
            <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm">
              Next Round
            </span>
          </div>
          <div className="flex items-center justify-between pb-4 border-b border-gray-100">
            <div>
              <p className="text-gray-800">Robert Wilson</p>
              <p className="text-gray-600 text-sm">Senior Developer</p>
            </div>
            <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
              Considered
            </span>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-800">Amanda Taylor</p>
              <p className="text-gray-600 text-sm">UI/UX Designer</p>
            </div>
            <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm">
              Rejected
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
