import { Candidate } from '../models/Candidate.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { mongoose } from 'mongoose';

// Get all candidates for company
export const getCandidatesByCompany = asyncHandler(async (req, res) => {
  const { companyId } = req.params;
  const { status, source, recruiter, searchTerm, dateFrom, dateTo } = req.query;

  // Verify user belongs to this company
  if (req.user.companyId !== companyId) {
    return res.status(403).json({
      success: false,
      error: 'You do not have permission to view this company\'s candidates'
    });
  }

  // Build filter
  let filter = { companyId };

  if (status && status !== 'all') {
    filter.status = status;
  }

  if (source && source !== 'all') {
    filter.source = source;
  }

  if (recruiter && recruiter !== 'all') {
    filter.uploadedBy = recruiter;
  }

  if (searchTerm) {
    filter.$or = [
      { name: { $regex: searchTerm, $options: 'i' } },
      { email: { $regex: searchTerm, $options: 'i' } },
      { phone: { $regex: searchTerm, $options: 'i' } }
    ];
  }

  if (dateFrom || dateTo) {
    filter.uploadedAt = {};
    if (dateFrom) filter.uploadedAt.$gte = new Date(dateFrom);
    if (dateTo) filter.uploadedAt.$lte = new Date(dateTo);
  }

  const candidates = await Candidate.find(filter)
    .populate('uploadedBy', 'name')
    .sort({ uploadedAt: -1 });

  return res.status(200).json({
    success: true,
    total: candidates.length,
    candidates: candidates.map(c => ({
      id: c._id,
      name: c.name,
      email: c.email,
      phone: c.phone,
      skills: c.skills,
      status: c.status,
      source: c.source,
      recruiterId: c.uploadedBy?._id,
      recruiterName: c.uploadedBy?.name,
      uploadedAt: c.uploadedAt,
      cvUrl: c.cvUrl,
      relevancyScore: c.relevancyScore
    }))
  });
});

// Get candidate stats
export const getCandidateStats = asyncHandler(async (req, res) => {
  const { companyId } = req.params;

  // Verify user belongs to this company
  if (req.user.companyId !== companyId) {
    return res.status(403).json({
      success: false,
      error: 'Unauthorized'
    });
  }

  const total = await Candidate.countDocuments({ companyId });
  const byStatus = await Candidate.aggregate([
    { $match: { companyId: new ObjectId(companyId) } },
    { $group: { _id: '$status', count: { $sum: 1 } } }
  ]);

  const bySource = await Candidate.aggregate([
    { $match: { companyId: new ObjectId(companyId) } },
    { $group: { _id: '$source', count: { $sum: 1 } } }
  ]);

  return res.status(200).json({
    success: true,
    stats: {
      total,
      byStatus: Object.fromEntries(byStatus.map(s => [s._id, s.count])),
      bySource: Object.fromEntries(bySource.map(s => [s._id, s.count]))
    }
  });
});

// Create/Upload candidate
export const createCandidate = asyncHandler(async (req, res) => {
  const { name, email, phone, skills, experience, jobId, cvUrl, relevancyScore } = req.body;
  const { companyId } = req.params;

  // Validate required fields
  if (!name || !email || !phone || !companyId) {
    return res.status(400).json({
      success: false,
      error: 'Name, email, phone, and company ID are required'
    });
  }

  // Verify user belongs to this company
  if (req.user.companyId !== companyId) {
    return res.status(403).json({
      success: false,
      error: 'Unauthorized'
    });
  }

  const candidate = new Candidate({
    name,
    email,
    phone,
    skills: skills || [],
    experience: experience || '',
    jobId: jobId || null,
    cvUrl: cvUrl || '',
    companyId,
    uploadedBy: req.user.userId,
    source: 'recruiter-upload',
    status: 'pending',
    relevancyScore: relevancyScore || 0
  });

  const savedCandidate = await candidate.save();
  await savedCandidate.populate('uploadedBy', 'name');

  return res.status(201).json({
    success: true,
    message: 'Candidate created successfully',
    candidate: {
      id: savedCandidate._id,
      name: savedCandidate.name,
      email: savedCandidate.email,
      phone: savedCandidate.phone,
      skills: savedCandidate.skills,
      experience: savedCandidate.experience,
      jobId: savedCandidate.jobId,
      cvUrl: savedCandidate.cvUrl,
      status: savedCandidate.status,
      source: savedCandidate.source,
      uploadedBy: savedCandidate.uploadedBy?._id,
      recruiterName: savedCandidate.uploadedBy?.name,
      uploadedAt: savedCandidate.uploadedAt,
      relevancyScore: savedCandidate.relevancyScore
    }
  });
});

// Check for duplicate candidates
export const checkDuplicate = asyncHandler(async (req, res) => {
  const { email, phone, companyId } = req.body;

  // Verify user belongs to this company
  if (req.user.companyId !== companyId) {
    return res.status(403).json({
      success: false,
      error: 'Unauthorized'
    });
  }

  const duplicate = await Candidate.findOne({
    companyId,
    $or: [
      { email: { $regex: `^${email}$`, $options: 'i' } },
      { phone }
    ]
  }).populate('uploadedBy', 'name');

  if (duplicate) {
    return res.status(200).json({
      success: true,
      isDuplicate: true,
      existingCandidate: {
        id: duplicate._id,
        name: duplicate.name,
        email: duplicate.email,
        phone: duplicate.phone,
        skills: duplicate.skills,
        experience: duplicate.experience,
        status: duplicate.status,
        uploadedAt: duplicate.uploadedAt,
        recruiterName: duplicate.uploadedBy?.name
      }
    });
  }

  return res.status(200).json({
    success: true,
    isDuplicate: false
  });
});

// Get recruiter's candidates
export const getRecruiterCandidates = asyncHandler(async (req, res) => {
  const { companyId } = req.params;

  // Verify user belongs to this company
  if (req.user.companyId !== companyId) {
    return res.status(403).json({
      success: false,
      error: 'Unauthorized'
    });
  }

  const candidates = await Candidate.find({
    companyId,
    uploadedBy: req.user.userId
  })
    .populate('uploadedBy', 'name')
    .sort({ uploadedAt: -1 });

  return res.status(200).json({
    success: true,
    candidates: candidates.map(c => ({
      id: c._id,
      name: c.name,
      email: c.email,
      phone: c.phone,
      skills: c.skills,
      experience: c.experience,
      status: c.status,
      source: c.source,
      jobId: c.jobId,
      cvUrl: c.cvUrl,
      uploadedAt: c.uploadedAt,
      recruiterName: c.uploadedBy?.name,
      relevancyScore: c.relevancyScore
    }))
  });
});

// Get recruiter stats
export const getRecruiterStats = asyncHandler(async (req, res) => {
  const { companyId } = req.params;

  // Verify user belongs to this company
  if (req.user.companyId !== companyId) {
    return res.status(403).json({
      success: false,
      error: 'Unauthorized'
    });
  }

  const ObjectId = mongoose.Types.ObjectId;
  const recruiterId = new ObjectId(req.user.userId);
  const companyObjectId = new ObjectId(companyId);

  // Total uploaded
  const totalUploaded = await Candidate.countDocuments({
    companyId: companyObjectId,
    uploadedBy: recruiterId
  });

  // Shortlisted
  const shortlisted = await Candidate.countDocuments({
    companyId: companyObjectId,
    uploadedBy: recruiterId,
    status: 'shortlisted'
  });

  // Pending review
  const pendingReview = await Candidate.countDocuments({
    companyId: companyObjectId,
    uploadedBy: recruiterId,
    status: 'pending'
  });

  // Hired
  const hired = await Candidate.countDocuments({
    companyId: companyObjectId,
    uploadedBy: recruiterId,
    status: 'hired'
  });

  // Success rate
  const successRate = totalUploaded > 0 ? ((hired / totalUploaded) * 100).toFixed(2) : 0;

  // Recent activity
  const recentActivity = await Candidate.find({
    companyId: companyObjectId,
    uploadedBy: recruiterId
  })
    .sort({ uploadedAt: -1 })
    .limit(5);

  return res.status(200).json({
    success: true,
    stats: {
      totalUploaded,
      shortlisted,
      pendingReview,
      hired,
      successRate
    },
    recentActivity: recentActivity.map(c => ({
      id: c._id,
      name: c.name,
      status: c.status,
      uploadedAt: c.uploadedAt
    }))
  });
});
