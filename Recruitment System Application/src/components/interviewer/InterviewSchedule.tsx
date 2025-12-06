import { useState } from 'react';
import { User, Interview, InterviewFeedback } from '../../App';
import { Calendar, FileText, Video, MessageSquare, CheckCircle, X, XCircle } from 'lucide-react';
import { FeedbackForm } from './FeedbackForm';

interface InterviewScheduleProps {
  user: User;
}

interface InterviewWithCandidate extends Interview {
  candidateName: string;
  candidateEmail: string;
  jobTitle: string;
  cvUrl: string;
  scheduledBy?: string;
  scheduledByEmail?: string;
  declineReason?: string;
}

export function InterviewSchedule({ user }: InterviewScheduleProps) {
  const [selectedInterview, setSelectedInterview] = useState<InterviewWithCandidate | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [showDeclineModal, setShowDeclineModal] = useState(false);
  const [declineInterviewId, setDeclineInterviewId] = useState<string | null>(null);
  const [declineReason, setDeclineReason] = useState('');
  const [filterScheduledBy, setFilterScheduledBy] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [interviews, setInterviews] = useState<InterviewWithCandidate[]>([
    {
      id: '1',
      candidateId: '1',
      candidateName: 'John Smith',
      candidateEmail: 'john.smith@email.com',
      jobTitle: 'Senior Full Stack Developer',
      cvUrl: '/cvs/john-smith.pdf',
      interviewerId: user.id,
      jobId: '1',
      scheduledDate: new Date('2025-01-25T10:00:00'),
      status: 'scheduled',
      meetingLink: 'https://meet.google.com/abc-defg-hij',
      scheduledBy: 'Emma Davis (HR)',
      scheduledByEmail: 'emma.davis@company.com'
    },
    {
      id: '2',
      candidateId: '3',
      candidateName: 'Michael Chen',
      candidateEmail: 'michael.chen@email.com',
      jobTitle: 'UI/UX Designer',
      cvUrl: '/cvs/michael-chen.pdf',
      interviewerId: user.id,
      jobId: '3',
      scheduledDate: new Date('2025-11-23T14:00:00'),
      status: 'accepted',
      meetingLink: 'https://zoom.us/j/123456789',
      scheduledBy: 'Emma Davis (HR)',
      scheduledByEmail: 'emma.davis@company.com'
    },
    {
      id: '3',
      candidateId: '2',
      candidateName: 'Sarah Johnson',
      candidateEmail: 'sarah.j@email.com',
      jobTitle: 'Product Manager',
      cvUrl: '/cvs/sarah-johnson.pdf',
      interviewerId: user.id,
      jobId: '2',
      scheduledDate: new Date('2025-01-22T11:00:00'),
      status: 'completed',
      meetingLink: 'https://meet.google.com/xyz-uvwx-rst',
      scheduledBy: 'Emma Davis (HR)',
      scheduledByEmail: 'emma.davis@company.com',
      feedback: {
        status: 'next-round',
        technicalSkills: 4,
        communication: 5,
        problemSolving: 4,
        cultureFit: 5,
        comments: 'Excellent candidate with strong product management skills',
        strengths: 'Great communication, strong analytical skills',
        weaknesses: 'Could improve technical knowledge'
      }
    },
    {
      id: '4',
      candidateId: '4',
      candidateName: 'David Martinez',
      candidateEmail: 'david.m@email.com',
      jobTitle: 'Backend Developer',
      cvUrl: '/cvs/david-martinez.pdf',
      interviewerId: user.id,
      jobId: '4',
      scheduledDate: new Date('2025-01-26T15:00:00'),
      status: 'reschedule-requested',
      meetingLink: 'https://meet.google.com/rst-uvwx-yz',
      scheduledBy: 'Lisa Chen (HR)',
      scheduledByEmail: 'lisa.chen@company.com'
    },
    {
      id: '5',
      candidateId: '5',
      candidateName: 'Emily White',
      candidateEmail: 'emily.white@email.com',
      jobTitle: 'Frontend Developer',
      cvUrl: '/cvs/emily-white.pdf',
      interviewerId: user.id,
      jobId: '5',
      scheduledDate: new Date('2025-01-28T09:30:00'),
      status: 'scheduled',
      meetingLink: 'https://zoom.us/j/987654321',
      scheduledBy: 'Lisa Chen (HR)',
      scheduledByEmail: 'lisa.chen@company.com'
    }
  ]);

  const handleAccept = (interviewId: string) => {
    setInterviews(interviews.map(int => 
      int.id === interviewId ? { ...int, status: 'accepted' as const } : int
    ));
  };

  const handleRequestReschedule = (interviewId: string) => {
    setInterviews(interviews.map(int => 
      int.id === interviewId ? { ...int, status: 'reschedule-requested' as const } : int
    ));
    alert('Reschedule request sent to HR');
  };

  const handleStartInterview = (interview: InterviewWithCandidate) => {
    window.open(interview.meetingLink, '_blank');
  };

  const handleSubmitFeedback = (interviewId: string, feedback: InterviewFeedback) => {
    setInterviews(interviews.map(int => 
      int.id === interviewId ? { ...int, status: 'completed' as const, feedback } : int
    ));
    setShowFeedback(false);
    setSelectedInterview(null);
    alert('Feedback submitted successfully! Status updated across the system.');
  };

  const handleDeclineInterview = (interviewId: string) => {
    setDeclineInterviewId(interviewId);
    setShowDeclineModal(true);
  };

  const handleConfirmDecline = () => {
    if (declineInterviewId) {
      setInterviews(interviews.map(int => 
        int.id === declineInterviewId ? { ...int, status: 'declined' as const, declineReason } : int
      ));
      setShowDeclineModal(false);
      setDeclineInterviewId(null);
      setDeclineReason('');
      alert('Interview declined successfully!');
    }
  };

  // Check if interview is within 10 minutes
  const isWithin10Minutes = (scheduledDate: Date): boolean => {
    const now = new Date();
    const timeDiff = scheduledDate.getTime() - now.getTime();
    const minutesDiff = timeDiff / (1000 * 60);
    return minutesDiff <= 10 && minutesDiff >= 0;
  };

  // Get unique schedulers
  const uniqueSchedulers = Array.from(new Set(interviews.map(int => int.scheduledBy))).filter(Boolean);

  // Filter interviews
  const filteredInterviews = interviews.filter(interview => {
    const matchesScheduledBy = filterScheduledBy === 'all' || interview.scheduledBy === filterScheduledBy;
    const matchesStatus = filterStatus === 'all' || interview.status === filterStatus;
    return matchesScheduledBy && matchesStatus;
  });

  // Count interviews by status
  const statusCounts = {
    all: interviews.length,
    scheduled: interviews.filter(int => int.status === 'scheduled').length,
    accepted: interviews.filter(int => int.status === 'accepted').length,
    completed: interviews.filter(int => int.status === 'completed').length,
    declined: interviews.filter(int => int.status === 'declined').length,
    'reschedule-requested': interviews.filter(int => int.status === 'reschedule-requested').length
  };

  if (showFeedback && selectedInterview) {
    return (
      <FeedbackForm
        interview={selectedInterview}
        onBack={() => {
          setShowFeedback(false);
          setSelectedInterview(null);
        }}
        onSubmit={handleSubmitFeedback}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Scheduled By Filter */}
          <div className="flex flex-col gap-2">
            <label className="text-gray-600 text-sm">Scheduled By</label>
            <select
              value={filterScheduledBy}
              onChange={(e) => setFilterScheduledBy(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white text-gray-700"
            >
              <option value="all">All Schedulers ({interviews.length})</option>
              {uniqueSchedulers.map((scheduler) => (
                <option key={scheduler} value={scheduler}>
                  {scheduler} ({interviews.filter(int => int.scheduledBy === scheduler).length})
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="flex flex-col gap-2">
            <label className="text-gray-600 text-sm">Status</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white text-gray-700"
            >
              <option value="all">All Statuses ({statusCounts.all})</option>
              <option value="scheduled">Scheduled ({statusCounts.scheduled})</option>
              <option value="accepted">Accepted ({statusCounts.accepted})</option>
              <option value="completed">Completed ({statusCounts.completed})</option>
              <option value="declined">Declined ({statusCounts.declined})</option>
              <option value="reschedule-requested">Reschedule Requested ({statusCounts['reschedule-requested']})</option>
            </select>
          </div>
        </div>

        {/* Active Filters Summary */}
        {(filterScheduledBy !== 'all' || filterStatus !== 'all') && (
          <div className="mt-4 flex items-center gap-2 flex-wrap">
            <span className="text-gray-600 text-sm">Active filters:</span>
            {filterScheduledBy !== 'all' && (
              <span className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm flex items-center gap-2">
                Scheduler: {filterScheduledBy}
                <button
                  onClick={() => setFilterScheduledBy('all')}
                  className="hover:text-indigo-900"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {filterStatus !== 'all' && (
              <span className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm flex items-center gap-2">
                Status: {filterStatus}
                <button
                  onClick={() => setFilterStatus('all')}
                  className="hover:text-indigo-900"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            <button
              onClick={() => {
                setFilterScheduledBy('all');
                setFilterStatus('all');
              }}
              className="px-3 py-1 text-indigo-600 hover:text-indigo-800 text-sm"
            >
              Clear all
            </button>
          </div>
        )}
      </div>

      {/* Scheduled Interviews */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-gray-800">Interview Schedule</h3>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-gray-700">Candidate</th>
                <th className="px-6 py-3 text-left text-gray-700">Position</th>
                <th className="px-6 py-3 text-left text-gray-700">Date & Time</th>
                <th className="px-6 py-3 text-left text-gray-700">Scheduled By</th>
                <th className="px-6 py-3 text-left text-gray-700">Status</th>
                <th className="px-6 py-3 text-left text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredInterviews.map((interview) => (
                <tr key={interview.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div>
                      <p className="text-gray-800">{interview.candidateName}</p>
                      <p className="text-gray-500 text-sm">{interview.candidateEmail}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-700">{interview.jobTitle}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-gray-600">
                      <Calendar className="w-4 h-4" />
                      <div>
                        <p>{interview.scheduledDate.toLocaleDateString()}</p>
                        <p className="text-sm">{interview.scheduledDate.toLocaleTimeString()}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div>
                      <p className="text-gray-800">{interview.scheduledBy}</p>
                      {interview.scheduledByEmail && (
                        <p className="text-gray-500 text-sm">{interview.scheduledByEmail}</p>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div>
                      <span className={`inline-flex px-3 py-1 rounded-full text-sm ${
                        interview.status === 'completed'
                          ? 'bg-green-100 text-green-700'
                          : interview.status === 'accepted'
                          ? 'bg-blue-100 text-blue-700'
                          : interview.status === 'declined'
                          ? 'bg-red-100 text-red-700'
                          : interview.status === 'reschedule-requested'
                          ? 'bg-orange-100 text-orange-700'
                          : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        {interview.status}
                      </span>
                      {interview.status === 'declined' && interview.declineReason && (
                        <p className="text-gray-600 text-sm mt-1">Reason: {interview.declineReason}</p>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      {interview.status === 'scheduled' && (
                        <>
                          <button
                            onClick={() => handleAccept(interview.id)}
                            className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                            title="Accept"
                          >
                            <CheckCircle className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => handleRequestReschedule(interview.id)}
                            className="p-2 text-orange-600 hover:bg-orange-50 rounded-lg transition-colors"
                            title="Request Reschedule"
                          >
                            <X className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => handleDeclineInterview(interview.id)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Decline"
                          >
                            <XCircle className="w-5 h-5" />
                          </button>
                        </>
                      )}
                      
                      <button
                        onClick={() => window.open(interview.cvUrl, '_blank')}
                        className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                        title="View CV"
                      >
                        <FileText className="w-5 h-5" />
                      </button>

                      {interview.status === 'accepted' && (
                        <>
                          <button
                            onClick={() => handleStartInterview(interview)}
                            disabled={!isWithin10Minutes(interview.scheduledDate)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                              isWithin10Minutes(interview.scheduledDate)
                                ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                            }`}
                            title={isWithin10Minutes(interview.scheduledDate) ? 'Start Interview' : 'Available 10 minutes before interview'}
                          >
                            <Video className="w-4 h-4" />
                            Start Interview
                          </button>
                          <button
                            onClick={() => {
                              setSelectedInterview(interview);
                              setShowFeedback(true);
                            }}
                            disabled={!isWithin10Minutes(interview.scheduledDate)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                              isWithin10Minutes(interview.scheduledDate)
                                ? 'bg-green-600 text-white hover:bg-green-700'
                                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                            }`}
                            title={isWithin10Minutes(interview.scheduledDate) ? 'Submit Feedback' : 'Available 10 minutes before interview'}
                          >
                            <MessageSquare className="w-4 h-4" />
                            {interview.feedback ? 'View Feedback' : 'Submit Feedback'}
                          </button>
                        </>
                      )}

                      {interview.status === 'completed' && (
                        <button
                          onClick={() => {
                            setSelectedInterview(interview);
                            setShowFeedback(true);
                          }}
                          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                        >
                          <MessageSquare className="w-4 h-4" />
                          {interview.feedback ? 'View Feedback' : 'Submit Feedback'}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Decline Modal */}
      {showDeclineModal && (
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="flex items-center gap-2 mb-4">
              <XCircle className="w-6 h-6 text-red-600" />
              <h3 className="text-gray-800">Decline Interview</h3>
            </div>
            <p className="text-gray-600 mb-4">Please provide a reason for declining this interview:</p>
            <textarea
              value={declineReason}
              onChange={(e) => setDeclineReason(e.target.value)}
              placeholder="Enter your reason for declining..."
              rows={4}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none"
            />
            <div className="flex justify-end gap-2 mt-6">
              <button
                onClick={() => {
                  setShowDeclineModal(false);
                  setDeclineReason('');
                  setDeclineInterviewId(null);
                }}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDecline}
                disabled={!declineReason.trim()}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Confirm Decline
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}