import mongoose from 'mongoose';

const companySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Company name is required'],
    trim: true,
    maxlength: [100, 'Company name cannot exceed 100 characters']
  },
  industry: {
    type: String,
    required: [true, 'Industry is required'],
    enum: ['technology', 'finance', 'healthcare', 'retail', 'manufacturing', 'other']
  },
  size: {
    type: String,
    required: [true, 'Company size is required'],
    enum: ['1-10', '11-50', '51-200', '201-500', '501+']
  },
  adminId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false
  },
  permissions: {
    allowRecruitersUpload: { type: Boolean, default: true },
    allowHRShortlist: { type: Boolean, default: true },
    allowInterviewerFeedback: { type: Boolean, default: true },
    requireAdminApproval: { type: Boolean, default: false },
    sendEmailNotifications: { type: Boolean, default: true }
  },
  userPreferences: {
    defaultRole: { type: String, default: 'recruiter' },
    maxCandidatesPerMonth: { type: Number, default: 100 },
    theme: { type: String, default: 'default' },
    language: { type: String, default: 'en' }
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

export const Company = mongoose.model('Company', companySchema);
