import { useState } from 'react';
import { InterviewFeedback } from '../../App';
import { ArrowLeft, Star, Send, Sparkles } from 'lucide-react';

interface FeedbackFormProps {
  interview: {
    id: string;
    candidateName: string;
    jobTitle: string;
    feedback?: InterviewFeedback;
  };
  onBack: () => void;
  onSubmit: (interviewId: string, feedback: InterviewFeedback) => void;
}

export function FeedbackForm({ interview, onBack, onSubmit }: FeedbackFormProps) {
  const [formData, setFormData] = useState<InterviewFeedback>(
    interview.feedback || {
      status: 'next-round',
      technicalSkills: 3,
      communication: 3,
      problemSolving: 3,
      cultureFit: 3,
      comments: '',
      strengths: '',
      weaknesses: ''
    }
  );

  const [aiSuggestions, setAiSuggestions] = useState<string[]>([]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(interview.id, formData);
  };

  const generateAISuggestions = () => {
    // Mock AI suggestions based on ratings
    const avgRating = (formData.technicalSkills + formData.communication + formData.problemSolving + formData.cultureFit) / 4;
    
    const suggestions = [];
    if (avgRating >= 4) {
      suggestions.push('Strong candidate with excellent overall performance');
      suggestions.push('Demonstrates high proficiency across key competencies');
      suggestions.push('Recommend proceeding to next round');
    } else if (avgRating >= 3) {
      suggestions.push('Candidate shows potential with room for growth');
      suggestions.push('Consider for positions requiring less experience');
      suggestions.push('May benefit from additional screening');
    } else {
      suggestions.push('Performance below expectations for this role');
      suggestions.push('Significant gaps in required competencies');
      suggestions.push('Consider alternative candidates');
    }

    setAiSuggestions(suggestions);
  };

  const RatingStars = ({ value, onChange, label }: { value: number; onChange: (val: number) => void; label: string }) => (
    <div className="flex items-center justify-between mb-4">
      <label className="text-gray-700">{label}</label>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            className="focus:outline-none"
          >
            <Star
              className={`w-6 h-6 ${
                star <= value ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );

  const isReadOnly = !!interview.feedback;

  return (
    <div>
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-6"
      >
        <ArrowLeft className="w-5 h-5" />
        Back to Schedule
      </button>

      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="mb-6">
          <h2 className="text-gray-800 mb-2">Interview Feedback</h2>
          <p className="text-gray-600">{interview.candidateName} - {interview.jobTitle}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Rating Section */}
          <div className="bg-gray-50 p-6 rounded-lg">
            <h3 className="text-gray-800 mb-4">Candidate Evaluation</h3>
            
            <RatingStars
              label="Technical Skills"
              value={formData.technicalSkills}
              onChange={(val) => !isReadOnly && setFormData({ ...formData, technicalSkills: val })}
            />
            
            <RatingStars
              label="Communication"
              value={formData.communication}
              onChange={(val) => !isReadOnly && setFormData({ ...formData, communication: val })}
            />
            
            <RatingStars
              label="Problem Solving"
              value={formData.problemSolving}
              onChange={(val) => !isReadOnly && setFormData({ ...formData, problemSolving: val })}
            />
            
            <RatingStars
              label="Culture Fit"
              value={formData.cultureFit}
              onChange={(val) => !isReadOnly && setFormData({ ...formData, cultureFit: val })}
            />

            <div className="pt-4 border-t border-gray-200">
              <div className="flex items-center justify-between">
                <span className="text-gray-700">Overall Rating</span>
                <span className="text-indigo-600">
                  {((formData.technicalSkills + formData.communication + formData.problemSolving + formData.cultureFit) / 4).toFixed(1)} / 5.0
                </span>
              </div>
            </div>
          </div>

          {/* AI Suggestions */}
          {!isReadOnly && (
            <div className="bg-indigo-50 p-6 rounded-lg">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-gray-800 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-indigo-600" />
                  AI-Powered Insights
                </h3>
                <button
                  type="button"
                  onClick={generateAISuggestions}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm"
                >
                  Generate Suggestions
                </button>
              </div>
              
              {aiSuggestions.length > 0 && (
                <ul className="space-y-2">
                  {aiSuggestions.map((suggestion, index) => (
                    <li key={index} className="flex items-start gap-2 text-gray-700">
                      <span className="text-indigo-600 mt-1">•</span>
                      <span>{suggestion}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* Detailed Feedback */}
          <div className="space-y-4">
            <div>
              <label className="block text-gray-700 mb-2">Strengths</label>
              <textarea
                value={formData.strengths}
                onChange={(e) => setFormData({ ...formData, strengths: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                rows={3}
                placeholder="What are the candidate's key strengths?"
                disabled={isReadOnly}
              />
            </div>

            <div>
              <label className="block text-gray-700 mb-2">Areas for Improvement</label>
              <textarea
                value={formData.weaknesses}
                onChange={(e) => setFormData({ ...formData, weaknesses: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                rows={3}
                placeholder="What areas could the candidate improve?"
                disabled={isReadOnly}
              />
            </div>

            <div>
              <label className="block text-gray-700 mb-2">Additional Comments</label>
              <textarea
                value={formData.comments}
                onChange={(e) => setFormData({ ...formData, comments: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                rows={4}
                placeholder="Any additional observations or comments..."
                disabled={isReadOnly}
              />
            </div>
          </div>

          {/* Decision */}
          <div>
            <label className="block text-gray-700 mb-2">Decision</label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button
                type="button"
                onClick={() => !isReadOnly && setFormData({ ...formData, status: 'next-round' })}
                disabled={isReadOnly}
                className={`p-4 rounded-lg border-2 transition-colors ${
                  formData.status === 'next-round'
                    ? 'border-green-600 bg-green-50'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <p className="text-gray-800">Move to Next Round</p>
              </button>

              <button
                type="button"
                onClick={() => !isReadOnly && setFormData({ ...formData, status: 'considered' })}
                disabled={isReadOnly}
                className={`p-4 rounded-lg border-2 transition-colors ${
                  formData.status === 'considered'
                    ? 'border-yellow-600 bg-yellow-50'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <p className="text-gray-800">Consider for Future</p>
              </button>

              <button
                type="button"
                onClick={() => !isReadOnly && setFormData({ ...formData, status: 'reject' })}
                disabled={isReadOnly}
                className={`p-4 rounded-lg border-2 transition-colors ${
                  formData.status === 'reject'
                    ? 'border-red-600 bg-red-50'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <p className="text-gray-800">Reject</p>
              </button>
            </div>
          </div>

          {!isReadOnly && (
            <div className="flex gap-3 pt-4">
              <button
                type="submit"
                className="flex items-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition-colors"
              >
                <Send className="w-5 h-5" />
                Submit Feedback
              </button>
              <button
                type="button"
                onClick={onBack}
                className="bg-gray-200 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
            </div>
          )}

          {isReadOnly && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <p className="text-green-700">Feedback has been submitted and is visible across the system.</p>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
