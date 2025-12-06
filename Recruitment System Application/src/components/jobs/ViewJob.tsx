import { useState } from 'react';
import { Job, User } from '../../App';
import { ArrowLeft, MapPin, Briefcase, Calendar, Share2, UserPlus } from 'lucide-react';
import { ShareWithInterviewers } from './ShareWithInterviewers';

interface ViewJobProps {
  job: Job;
  onBack: () => void;
  user: User;
}

export function ViewJob({ job, onBack, user }: ViewJobProps) {
  const [showShareModal, setShowShareModal] = useState(false);

  const handleShare = () => {
    const shareUrl = `${window.location.origin}/jobs/${job.id}`;
    navigator.clipboard.writeText(shareUrl);
    alert('Job link copied to clipboard!');
  };

  return (
    <div>
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-6"
      >
        <ArrowLeft className="w-5 h-5" />
        Back to Jobs
      </button>

      <div className="bg-white rounded-lg border border-gray-200 p-6 md:p-8">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h2 className="text-gray-800 mb-3">{job.title}</h2>
            <div className="flex flex-wrap items-center gap-4 text-gray-600">
              <div className="flex items-center gap-2">
                <MapPin className="w-5 h-5" />
                {job.location}
              </div>
              <div className="flex items-center gap-2">
                <Briefcase className="w-5 h-5" />
                {job.experience}
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Posted {job.createdAt.toLocaleDateString()}
              </div>
            </div>
          </div>
          
          <span className={`px-4 py-2 rounded-full ${
            job.enabled 
              ? 'bg-green-100 text-green-700' 
              : 'bg-gray-200 text-gray-700'
          }`}>
            {job.enabled ? 'Active' : 'Inactive'}
          </span>
        </div>

        <div className="mb-6 flex gap-3">
          {user.role === 'admin' && (
            <button
              onClick={handleShare}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              <Share2 className="w-4 h-4" />
              Share with Recruiters
            </button>
          )}
          {user.role === 'recruiter' && (
            <button
              onClick={() => setShowShareModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              <UserPlus className="w-4 h-4" />
              Share with Interviewers
            </button>
          )}
        </div>

        <div className="space-y-6">
          <div>
            <h4 className="text-gray-800 mb-3">Job Description</h4>
            <p className="text-gray-600 whitespace-pre-wrap">{job.description}</p>
          </div>

          <div className="border-t border-gray-200 pt-6">
            <h4 className="text-gray-800 mb-3">Requirements & Qualifications</h4>
            <p className="text-gray-600 whitespace-pre-wrap">{job.requirements}</p>
          </div>
        </div>
      </div>

      {showShareModal && (
        <ShareWithInterviewers
          job={job}
          onClose={() => setShowShareModal(false)}
        />
      )}
    </div>
  );
}