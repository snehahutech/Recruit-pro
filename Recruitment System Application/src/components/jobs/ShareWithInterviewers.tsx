import { useState } from 'react';
import { Job } from '../../App';
import { X, Send } from 'lucide-react';

interface ShareWithInterviewersProps {
  job: Job;
  onClose: () => void;
}

export function ShareWithInterviewers({ job, onClose }: ShareWithInterviewersProps) {
  const [selectedInterviewers, setSelectedInterviewers] = useState<string[]>([]);
  const [interviewRound, setInterviewRound] = useState('');
  const [interviewType, setInterviewType] = useState('');

  const interviewers = [
    { id: '4', name: 'Emily Davis - Technical Lead' },
    { id: '5', name: 'Robert Wilson - Senior Developer' },
    { id: '6', name: 'Amanda Brown - Product Director' },
    { id: '7', name: 'James Miller - Engineering Manager' },
    { id: '8', name: 'Lisa Anderson - HR Director' }
  ];

  const handleInterviewerToggle = (id: string) => {
    if (selectedInterviewers.includes(id)) {
      setSelectedInterviewers(selectedInterviewers.filter(i => i !== id));
    } else {
      setSelectedInterviewers([...selectedInterviewers, id]);
    }
  };

  const handleSendAssignment = () => {
    if (selectedInterviewers.length === 0) {
      alert('Please select at least one interviewer');
      return;
    }
    if (!interviewRound) {
      alert('Please select an interview round');
      return;
    }
    if (!interviewType) {
      alert('Please select an interview type');
      return;
    }

    // In a real app, this would update the backend and notify interviewers
    alert(`Job "${job.title}" assigned to ${selectedInterviewers.length} interviewer(s) for ${interviewType} interview (${interviewRound}). Status updated in their dashboards.`);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
          <h3 className="text-gray-800">Share with Interviewers</h3>
          <button
            onClick={onClose}
            className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Job Info */}
          <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
            <h4 className="text-gray-800 mb-1">{job.title}</h4>
            <p className="text-gray-600 text-sm">{job.location} • {job.experience}</p>
          </div>

          {/* Interview Round */}
          <div>
            <label className="block text-gray-700 mb-2">Interview Round</label>
            <select
              value={interviewRound}
              onChange={(e) => setInterviewRound(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            >
              <option value="">Select Round</option>
              <option value="Round 1">Round 1 - Initial Screening</option>
              <option value="Round 2">Round 2 - Technical Assessment</option>
              <option value="Round 3">Round 3 - Final Interview</option>
            </select>
          </div>

          {/* Interview Type */}
          <div>
            <label className="block text-gray-700 mb-2">Interview Type</label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setInterviewType('Technical')}
                className={`p-4 rounded-lg border-2 transition-colors ${
                  interviewType === 'Technical'
                    ? 'border-indigo-600 bg-indigo-50'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <p className="text-gray-800">Technical</p>
                <p className="text-gray-500 text-sm">Coding & System Design</p>
              </button>

              <button
                type="button"
                onClick={() => setInterviewType('Managerial')}
                className={`p-4 rounded-lg border-2 transition-colors ${
                  interviewType === 'Managerial'
                    ? 'border-indigo-600 bg-indigo-50'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <p className="text-gray-800">Managerial</p>
                <p className="text-gray-500 text-sm">Leadership & Strategy</p>
              </button>

              <button
                type="button"
                onClick={() => setInterviewType('HR Round')}
                className={`p-4 rounded-lg border-2 transition-colors ${
                  interviewType === 'HR Round'
                    ? 'border-indigo-600 bg-indigo-50'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <p className="text-gray-800">HR Round</p>
                <p className="text-gray-500 text-sm">Culture Fit & Benefits</p>
              </button>
            </div>
          </div>

          {/* Select Interviewers */}
          <div>
            <label className="block text-gray-700 mb-2">Select Interviewers</label>
            <div className="border border-gray-300 rounded-lg max-h-64 overflow-y-auto">
              {interviewers.map((interviewer) => (
                <label
                  key={interviewer.id}
                  className="flex items-center gap-3 p-4 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-0"
                >
                  <input
                    type="checkbox"
                    checked={selectedInterviewers.includes(interviewer.id)}
                    onChange={() => handleInterviewerToggle(interviewer.id)}
                    className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                  />
                  <span className="text-gray-800">{interviewer.name}</span>
                </label>
              ))}
            </div>
            {selectedInterviewers.length > 0 && (
              <p className="text-gray-600 text-sm mt-2">
                {selectedInterviewers.length} interviewer(s) selected
              </p>
            )}
          </div>
        </div>

        <div className="sticky bottom-0 bg-white border-t border-gray-200 p-6 flex gap-3">
          <button
            onClick={handleSendAssignment}
            className="flex items-center gap-2 bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
          >
            <Send className="w-5 h-5" />
            Send & Assign
          </button>
          <button
            onClick={onClose}
            className="bg-gray-200 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-300 transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
