import { X, AlertTriangle, User, Mail, Phone, Briefcase, Calendar, FileText } from 'lucide-react';

interface ExistingCandidate {
  id: string;
  name: string;
  email: string;
  phone: string;
  experience: string;
  skills: string[];
  jobTitle: string;
  uploadedBy: string;
  uploadedAt: Date;
  status: string;
}

interface DuplicateDetectionModalProps {
  newCandidate: {
    name: string;
    email: string;
    phone: string;
    experience: string;
    skills: string[];
    fileName: string;
  };
  existingCandidate: ExistingCandidate;
  onAccept: () => void;
  onReject: () => void;
}

export function DuplicateDetectionModal({
  newCandidate,
  existingCandidate,
  onAccept,
  onReject
}: DuplicateDetectionModalProps) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden shadow-xl">
        {/* Header */}
        <div className="bg-orange-50 border-b border-orange-200 p-6">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-orange-100 rounded-lg">
                <AlertTriangle className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <h2 className="text-gray-800 mb-1">Duplicate Candidate Detected</h2>
                <p className="text-gray-600">A candidate with matching information already exists in the system</p>
              </div>
            </div>
            <button
              onClick={onReject}
              className="p-2 hover:bg-orange-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Existing Candidate */}
            <div className="border-2 border-blue-200 rounded-lg p-6 bg-blue-50/50">
              <div className="flex items-center gap-2 mb-4">
                <User className="w-5 h-5 text-blue-600" />
                <h3 className="text-gray-800">Existing Candidate</h3>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="text-sm text-gray-600 mb-1 block">Name</label>
                  <p className="text-gray-800">{existingCandidate.name}</p>
                </div>

                <div>
                  <label className="text-sm text-gray-600 mb-1 block flex items-center gap-2">
                    <Mail className="w-4 h-4" />
                    Email
                  </label>
                  <p className="text-gray-800">{existingCandidate.email}</p>
                </div>

                <div>
                  <label className="text-sm text-gray-600 mb-1 block flex items-center gap-2">
                    <Phone className="w-4 h-4" />
                    Phone
                  </label>
                  <p className="text-gray-800">{existingCandidate.phone}</p>
                </div>

                <div>
                  <label className="text-sm text-gray-600 mb-1 block flex items-center gap-2">
                    <Briefcase className="w-4 h-4" />
                    Applied For
                  </label>
                  <p className="text-gray-800">{existingCandidate.jobTitle}</p>
                </div>

                <div>
                  <label className="text-sm text-gray-600 mb-1 block">Experience</label>
                  <p className="text-gray-800">{existingCandidate.experience}</p>
                </div>

                <div>
                  <label className="text-sm text-gray-600 mb-1 block">Skills</label>
                  <div className="flex flex-wrap gap-1">
                    {existingCandidate.skills.map((skill, i) => (
                      <span key={i} className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-sm">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-sm text-gray-600 mb-1 block">Current Status</label>
                  <span className="inline-flex px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm capitalize">
                    {existingCandidate.status}
                  </span>
                </div>

                <div>
                  <label className="text-sm text-gray-600 mb-1 block flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    Uploaded
                  </label>
                  <p className="text-gray-700 text-sm">
                    {existingCandidate.uploadedAt.toLocaleDateString()} at{' '}
                    {existingCandidate.uploadedAt.toLocaleTimeString()}
                  </p>
                  <p className="text-gray-600 text-sm">by {existingCandidate.uploadedBy}</p>
                </div>
              </div>
            </div>

            {/* New Candidate */}
            <div className="border-2 border-green-200 rounded-lg p-6 bg-green-50/50">
              <div className="flex items-center gap-2 mb-4">
                <FileText className="w-5 h-5 text-green-600" />
                <h3 className="text-gray-800">New Upload</h3>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="text-sm text-gray-600 mb-1 block">Name</label>
                  <p className="text-gray-800">{newCandidate.name}</p>
                </div>

                <div>
                  <label className="text-sm text-gray-600 mb-1 block flex items-center gap-2">
                    <Mail className="w-4 h-4" />
                    Email
                  </label>
                  <p className="text-gray-800">{newCandidate.email}</p>
                </div>

                <div>
                  <label className="text-sm text-gray-600 mb-1 block flex items-center gap-2">
                    <Phone className="w-4 h-4" />
                    Phone
                  </label>
                  <p className="text-gray-800">{newCandidate.phone}</p>
                </div>

                <div>
                  <label className="text-sm text-gray-600 mb-1 block">Experience</label>
                  <p className="text-gray-800">{newCandidate.experience}</p>
                </div>

                <div>
                  <label className="text-sm text-gray-600 mb-1 block">Skills</label>
                  <div className="flex flex-wrap gap-1">
                    {newCandidate.skills.map((skill, i) => (
                      <span key={i} className="px-2 py-1 bg-green-100 text-green-700 rounded text-sm">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-sm text-gray-600 mb-1 block flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    CV File
                  </label>
                  <p className="text-gray-700 text-sm truncate">{newCandidate.fileName}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Match Information */}
          <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-gray-800 mb-2">Duplicate Detection</h4>
                <p className="text-gray-600 text-sm mb-2">
                  The system detected that this candidate matches an existing profile based on:
                </p>
                <ul className="list-disc list-inside text-gray-600 text-sm space-y-1">
                  {newCandidate.email === existingCandidate.email && (
                    <li>Email address: <span className="font-medium">{newCandidate.email}</span></li>
                  )}
                  {newCandidate.phone === existingCandidate.phone && (
                    <li>Phone number: <span className="font-medium">{newCandidate.phone}</span></li>
                  )}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 p-6 bg-gray-50">
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={onReject}
              className="flex-1 px-6 py-3 bg-white border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center justify-center gap-2">
                <X className="w-5 h-5" />
                Reject Upload
              </div>
              <p className="text-sm text-gray-500 mt-1">Cancel and don't upload this candidate</p>
            </button>
            
            <button
              onClick={onAccept}
              className="flex-1 px-6 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
            >
              <div className="flex items-center justify-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                Accept as Duplicate
              </div>
              <p className="text-sm text-orange-100 mt-1">Upload and mark as duplicate profile</p>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
