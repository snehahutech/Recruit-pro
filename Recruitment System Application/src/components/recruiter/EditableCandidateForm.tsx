import { useState } from 'react';
import { X } from 'lucide-react';

interface ParsedCandidate {
  name: string;
  email: string;
  phone: string;
  skills: string[];
  experience: string;
  fileName: string;
  uploadedAt: Date;
}

interface EditableCandidateFormProps {
  candidate: ParsedCandidate;
  index: number;
  onUpdate: (index: number, updated: ParsedCandidate) => void;
  onRemove: (index: number) => void;
}

export function EditableCandidateForm({
  candidate,
  index,
  onUpdate,
  onRemove
}: EditableCandidateFormProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<ParsedCandidate>(candidate);

  const handleChange = (field: keyof Omit<ParsedCandidate, 'fileName' | 'uploadedAt'>, value: string | string[]) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSkillsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const skillsText = e.target.value;
    const skills = skillsText.split(',').map(s => s.trim()).filter(s => s.length > 0);
    handleChange('skills', skills);
  };

  const handleSave = () => {
    onUpdate(index, formData);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setFormData(candidate);
    setIsEditing(false);
  };

  if (!isEditing) {
    return (
      <div className="border border-gray-200 rounded-lg p-4 bg-white hover:shadow-sm transition-shadow">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h4 className="font-semibold text-gray-900">{formData.name}</h4>
            <p className="text-sm text-gray-500 mt-1">{formData.fileName}</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setIsEditing(true)}
              className="px-3 py-1 text-sm bg-blue-50 text-blue-700 rounded hover:bg-blue-100 transition-colors"
            >
              Edit
            </button>
            <button
              onClick={() => onRemove(index)}
              className="text-red-600 hover:text-red-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-gray-500 text-xs uppercase tracking-wide">Email</p>
            <p className="text-gray-900 truncate">{formData.email}</p>
          </div>
          <div>
            <p className="text-gray-500 text-xs uppercase tracking-wide">Phone</p>
            <p className="text-gray-900">{formData.phone}</p>
          </div>
          <div>
            <p className="text-gray-500 text-xs uppercase tracking-wide">Experience</p>
            <p className="text-gray-900 truncate">{formData.experience}</p>
          </div>
          <div>
            <p className="text-gray-500 text-xs uppercase tracking-wide">Skills ({formData.skills.length})</p>
            <p className="text-gray-900 truncate text-xs">{formData.skills.join(', ')}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="border border-blue-200 rounded-lg p-4 bg-blue-50">
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => handleChange('name', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="John Doe"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => handleChange('email', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="john@example.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone *</label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => handleChange('phone', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="+1 (555) 000-0000"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Skills (comma-separated)
          </label>
          <input
            type="text"
            value={formData.skills.join(', ')}
            onChange={handleSkillsChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="JavaScript, React, Node.js"
          />
          <p className="text-xs text-gray-500 mt-1">
            Found {formData.skills.length} skill{formData.skills.length !== 1 ? 's' : ''}
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Experience</label>
          <textarea
            value={formData.experience}
            onChange={(e) => handleChange('experience', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Years of experience and job history"
            rows={3}
          />
        </div>

        <div className="flex gap-2 justify-end">
          <button
            onClick={handleCancel}
            className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}
