import { useState } from 'react';
import { Candidate } from '../../App';
import { ArrowLeft, FileText, Mail, Phone, Calendar, ThumbsUp, ThumbsDown, Clock, CheckCircle2, History, X, Video, AlignLeft } from 'lucide-react';

interface CandidateReviewProps {
  candidate: Candidate;
  onBack: () => void;
  onUpdateStatus: (candidateId: string, status: Candidate['status'], comment: string) => void;
}

interface StatusUpdate {
  status: Candidate['status'];
  comment: string;
  timestamp: Date;
}

export function CandidateReview({ candidate, onBack, onUpdateStatus }: CandidateReviewProps) {
  const [comment, setComment] = useState('');
  const [showScheduleInterview, setShowScheduleInterview] = useState(false);
  
  // Schedule Form State
  const [interviewDate, setInterviewDate] = useState('');
  const [interviewTime, setInterviewTime] = useState('');
  const [interviewRound, setInterviewRound] = useState('Screening');
  const [interviewPanel, setInterviewPanel] = useState('');
  const [meetingUrl, setMeetingUrl] = useState('');
  const [interviewInstructions, setInterviewInstructions] = useState('');
  
  const [currentStatus, setCurrentStatus] = useState(candidate.status);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [statusHistory, setStatusHistory] = useState<StatusUpdate[]>(
    candidate.hrComment 
      ? [{
          status: candidate.status,
          comment: candidate.hrComment,
          timestamp: new Date()
        }]
      : []
  );

  const jobTitles: Record<string, string> = {
    '1': 'Senior Full Stack Developer',
    '2': 'Product Manager',
    '3': 'UI/UX Designer'
  };

  const interviewRounds = [
    'Screening',
    'Tech Round 1',
    'Tech Round 2',
    'Hiring Manager Round',
    'HR Round'
  ];

  const interviewPanels = [
    { id: '4', name: 'Panel A - Emily Davis (Lead)' },
    { id: '5', name: 'Panel B - Robert Wilson' },
    { id: '6', name: 'Panel C - Amanda Brown' }
  ];

  const handleAction = (status: Candidate['status']) => {
    if (!comment.trim() && status !== 'shortlisted') {
      alert('Please add a comment before updating the status');
      return;
    }

    if (status === 'shortlisted' && !showScheduleInterview) {
      setShowScheduleInterview(true);
      // Don't update status yet, wait for interview scheduling
      return;
    }
    
    // Update status locally
    const newStatusUpdate: StatusUpdate = {
      status,
      comment: comment.trim(),
      timestamp: new Date()
    };
    
    setCurrentStatus(status);
    setStatusHistory([...statusHistory, newStatusUpdate]);
    setComment(''); // Clear comment field after submission
    
    // Show success message
    const statusMessages = {
      'shortlisted': 'Candidate shortlisted successfully!',
      'rejected': 'Candidate rejected',
      'later': 'Candidate marked for later consideration'
    };
    alert(statusMessages[status] || 'Status updated');
    
    // Call parent update function
    onUpdateStatus(candidate.id, status, comment);
  };

  const handleScheduleInterview = () => {
    if (!interviewDate || !interviewTime || !interviewPanel || !meetingUrl) {
      alert('Please fill in all required interview details');
      return;
    }
    
    const panelName = interviewPanels.find(p => p.id === interviewPanel)?.name;
    const interviewComment = `
Interview Scheduled:
Round: ${interviewRound}
Panel: ${panelName}
Date: ${new Date(interviewDate).toLocaleDateString()} at ${interviewTime}
Meeting URL: ${meetingUrl}

Instructions:
${interviewInstructions}

HR Note:
${comment.trim()}
    `.trim();
    
    const newStatusUpdate: StatusUpdate = {
      status: 'shortlisted',
      comment: interviewComment,
      timestamp: new Date()
    };
    
    setCurrentStatus('shortlisted');
    setStatusHistory([...statusHistory, newStatusUpdate]);
    
    // Clear form
    setComment(''); 
    setInterviewDate('');
    setInterviewTime('');
    setMeetingUrl('');
    setInterviewInstructions('');
    setShowScheduleInterview(false);
    
    alert('Interview scheduled! Email notification and calendar invite sent to candidate and interview panel.');
    
    onUpdateStatus(candidate.id, 'shortlisted', interviewComment);
  };

  const handleCancelSchedule = () => {
    setShowScheduleInterview(false);
    setInterviewDate('');
    setInterviewTime('');
    setMeetingUrl('');
    setInterviewInstructions('');
  };

  const getStatusColor = (status: Candidate['status']) => {
    switch (status) {
      case 'shortlisted':
        return 'bg-green-100 text-green-700 border-green-300';
      case 'rejected':
        return 'bg-red-100 text-red-700 border-red-300';
      case 'later':
        return 'bg-gray-100 text-gray-700 border-gray-300';
      default:
        return 'bg-yellow-100 text-yellow-700 border-yellow-300';
    }
  };

  const getStatusIcon = (status: Candidate['status']) => {
    switch (status) {
      case 'shortlisted':
        return <ThumbsUp className="w-5 h-5 text-green-600" />;
      case 'rejected':
        return <ThumbsDown className="w-5 h-5 text-red-600" />;
      case 'later':
        return <Clock className="w-5 h-5 text-gray-600" />;
      default:
        return <CheckCircle2 className="w-5 h-5 text-yellow-600" />;
    }
  };

  return (
    <div>
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-6"
      >
        <ArrowLeft className="w-5 h-5" />
        Back to Candidates
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sidebar - Left Panel */}
        <div className="space-y-6">
          {/* Actions Card - Moved to Top */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-gray-800 mb-4">Review Actions</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-gray-700 mb-2">Comments</label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  rows={4}
                  placeholder="Add your comments about this candidate..."
                />
              </div>

              <div className="space-y-2">
                <button
                  onClick={() => handleAction('shortlisted')}
                  className="w-full flex items-center justify-center gap-2 bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition-colors"
                >
                  <ThumbsUp className="w-5 h-5" />
                  Shortlist & Schedule
                </button>

                <button
                  onClick={() => handleAction('later')}
                  className="w-full flex items-center justify-center gap-2 bg-gray-600 text-white py-3 rounded-lg hover:bg-gray-700 transition-colors"
                >
                  <Clock className="w-5 h-5" />
                  Consider Later
                </button>

                <button
                  onClick={() => handleAction('rejected')}
                  className="w-full flex items-center justify-center gap-2 bg-red-600 text-white py-3 rounded-lg hover:bg-red-700 transition-colors"
                >
                  <ThumbsDown className="w-5 h-5" />
                  Reject
                </button>
              </div>
            </div>
          </div>
          
          {/* Current Status Card */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-gray-800 mb-4">Current Status</h3>
            
            <div className={`flex items-center gap-3 p-4 rounded-lg border-2 ${getStatusColor(currentStatus)}`}>
              {getStatusIcon(currentStatus)}
              <div className="flex-1">
                <p className="capitalize">{currentStatus}</p>
                <p className="text-sm opacity-75">Last updated: {new Date().toLocaleTimeString()}</p>
              </div>
            </div>

            {/* View Comment History Button */}
            {statusHistory.length > 0 && (
              <button
                onClick={() => setShowHistoryModal(true)}
                className="w-full mt-4 flex items-center justify-center gap-2 px-4 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                <History className="w-5 h-5" />
                View Comment History ({statusHistory.length})
              </button>
            )}
          </div>
        </div>

        {/* Main Content - Right Panel */}
        <div className="lg:col-span-2 space-y-6">
          {/* Candidate Info */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="text-gray-800 mb-2">{candidate.name}</h2>
                <p className="text-gray-600">{jobTitles[candidate.jobId]}</p>
              </div>
              <span className={`px-4 py-2 rounded-full ${getStatusColor(currentStatus)}`}>
                {currentStatus}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div className="flex items-center gap-2 text-gray-600">
                <Mail className="w-5 h-5" />
                {candidate.email}
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <Phone className="w-5 h-5" />
                {candidate.phone}
              </div>
            </div>

            <div className="mb-6">
              <h4 className="text-gray-800 mb-3">Skills</h4>
              <div className="flex flex-wrap gap-2">
                {candidate.skills.map((skill, i) => (
                  <span key={i} className="px-3 py-2 bg-indigo-100 text-indigo-700 rounded-lg">
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
              <div>
                <p className="text-gray-600 mb-1">Experience</p>
                <p className="text-gray-800">{candidate.experience}</p>
              </div>
              <div>
                <p className="text-gray-600 mb-1">Relevancy Score</p>
                <div className="flex items-center gap-2">
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${
                        candidate.relevancyScore >= 90 ? 'bg-green-600' :
                        candidate.relevancyScore >= 80 ? 'bg-blue-600' :
                        candidate.relevancyScore >= 70 ? 'bg-yellow-600' :
                        'bg-red-600'
                      }`}
                      style={{ width: `${candidate.relevancyScore}%` }}
                    />
                  </div>
                  <span className="text-gray-800">{candidate.relevancyScore}%</span>
                </div>
              </div>
            </div>
          </div>

          {/* CV Viewer */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-gray-800">Candidate CV</h3>
              <a
                href={candidate.cvUrl}
                download
                className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                <FileText className="w-4 h-4" />
                Download CV
              </a>
            </div>
            <div className="bg-gray-100 rounded-lg h-96 flex items-center justify-center">
              <div className="text-center">
                <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">CV Preview: {candidate.cvUrl}</p>
                <p className="text-gray-500 text-sm mt-2">Click Download to view full CV</p>
              </div>
            </div>
          </div>

          {/* Schedule Interview Form */}
          {showScheduleInterview && (
            <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-lg ring-1 ring-indigo-100">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-gray-800 font-semibold text-lg">Schedule Interview</h3>
                <button 
                  onClick={handleCancelSchedule}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* Interview Round */}
                  <div>
                    <label className="block text-gray-700 text-sm font-medium mb-2">Interview Round</label>
                    <select
                      value={interviewRound}
                      onChange={(e) => setInterviewRound(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white"
                    >
                      {interviewRounds.map(round => (
                        <option key={round} value={round}>{round}</option>
                      ))}
                    </select>
                  </div>

                  {/* Interview Panel */}
                  <div>
                    <label className="block text-gray-700 text-sm font-medium mb-2">Interview Panel</label>
                    <select
                      value={interviewPanel}
                      onChange={(e) => setInterviewPanel(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white"
                    >
                      <option value="">Select panel...</option>
                      {interviewPanels.map(panel => (
                        <option key={panel.id} value={panel.id}>{panel.name}</option>
                      ))}
                    </select>
                  </div>

                  {/* Date */}
                  <div>
                    <label className="block text-gray-700 text-sm font-medium mb-2">Interview Date</label>
                    <input
                      type="date"
                      value={interviewDate}
                      onChange={(e) => setInterviewDate(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    />
                  </div>

                  {/* Time */}
                  <div>
                    <label className="block text-gray-700 text-sm font-medium mb-2">Interview Time</label>
                    <input
                      type="time"
                      value={interviewTime}
                      onChange={(e) => setInterviewTime(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    />
                  </div>
                </div>

                {/* Meeting URL */}
                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">Meeting URL</label>
                  <div className="relative">
                    <Video className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="url"
                      value={meetingUrl}
                      onChange={(e) => setMeetingUrl(e.target.value)}
                      placeholder="https://meet.google.com/..."
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    />
                  </div>
                </div>

                {/* Instructions */}
                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">Interview Instructions & Details</label>
                  <div className="relative">
                    <AlignLeft className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                    <textarea
                      value={interviewInstructions}
                      onChange={(e) => setInterviewInstructions(e.target.value)}
                      placeholder="Enter instructions for the interview and email body details..."
                      rows={4}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    />
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-3 pt-4 border-t border-gray-100">
                  <button
                    onClick={handleScheduleInterview}
                    className="flex-1 flex items-center justify-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition-colors font-medium"
                  >
                    <Calendar className="w-5 h-5" />
                    Schedule Interview
                  </button>
                  <button
                    onClick={handleCancelSchedule}
                    className="px-6 py-3 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* History Modal */}
      {showHistoryModal && (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg w-full max-w-3xl max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div>
                <h3 className="text-gray-800">Review Comment History</h3>
                <p className="text-gray-600 text-sm mt-1">All status changes and comments for {candidate.name}</p>
              </div>
              <button
                onClick={() => setShowHistoryModal(false)}
                className="text-gray-600 hover:text-gray-800 hover:bg-gray-100 p-2 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="overflow-y-auto p-6 space-y-4">
              {statusHistory.slice().reverse().map((update, index) => (
                <div 
                  key={index} 
                  className={`p-4 rounded-lg border-2 ${getStatusColor(update.status)} ${index === 0 ? 'ring-2 ring-offset-2 ring-indigo-400' : ''}`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(update.status)}
                      <span className="capitalize">{update.status}</span>
                    </div>
                    {index === 0 && (
                      <span className="px-2 py-1 bg-indigo-600 text-white text-xs rounded-full">Latest</span>
                    )}
                  </div>
                  <div className="bg-white p-4 rounded-lg mb-3 shadow-sm">
                    <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-wrap">{update.comment}</p>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <Calendar className="w-3 h-3" />
                    <span className="text-gray-600">
                      {update.timestamp.toLocaleDateString('en-US', { 
                        year: 'numeric', 
                        month: 'short', 
                        day: 'numeric' 
                      })} at {update.timestamp.toLocaleTimeString('en-US', { 
                        hour: '2-digit', 
                        minute: '2-digit' 
                      })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
            <div className="p-4 border-t border-gray-200 bg-gray-50">
              <button
                onClick={() => setShowHistoryModal(false)}
                className="w-full px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}