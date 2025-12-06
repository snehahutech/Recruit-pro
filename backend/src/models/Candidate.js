import mongoose from 'mongoose';

const candidateSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Candidate name is required'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email']
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required']
  },
  skills: [{
    type: String
  }],
  experience: {
    type: String
  },
  cvUrl: {
    type: String,
    required: false
  },
  status: {
    type: String,
    enum: ['pending', 'shortlisted', 'rejected', 'later', 'interview', 'hired'],
    default: 'pending'
  },
  source: {
    type: String,
    enum: ['job-board', 'referral', 'direct', 'linkedin', 'recruiter-upload'],
    required: true
  },
  jobId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job',
    required: false
  },
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true
  },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false
  },
  relevancyScore: {
    type: Number,
    default: 0
  },
  isDuplicate: {
    type: Boolean,
    default: false
  },
  originalCandidateId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Candidate',
    required: false
  },
  hrComment: {
    type: String,
    required: false
  },
  uploadedAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

export const Candidate = mongoose.model('Candidate', candidateSchema);
