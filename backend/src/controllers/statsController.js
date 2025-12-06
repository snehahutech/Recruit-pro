import { Candidate } from '../models/Candidate.js';
import { Job } from '../models/Job.js';
import { mongoose } from 'mongoose';
import { asyncHandler } from '../middleware/errorHandler.js';

// Get overview stats for admin dashboard
export const getOverviewStats = asyncHandler(async (req, res) => {
  const { companyId } = req.params;

  // Verify user belongs to this company
  if (req.user.companyId !== companyId) {
    return res.status(403).json({
      success: false,
      error: 'Unauthorized'
    });
  }

  const ObjectId = mongoose.Types.ObjectId;

  // Get stats
  const activeJobs = await Job.countDocuments({ 
    companyId: new ObjectId(companyId), 
    enabled: true 
  });

  const totalCandidates = await Candidate.countDocuments({ 
    companyId: new ObjectId(companyId) 
  });

  const shortlisted = await Candidate.countDocuments({ 
    companyId: new ObjectId(companyId),
    status: 'shortlisted'
  });

  const interviewed = await Candidate.countDocuments({ 
    companyId: new ObjectId(companyId),
    status: 'interview'
  });

  const hired = await Candidate.countDocuments({ 
    companyId: new ObjectId(companyId),
    status: 'hired'
  });

  // Get job performance
  const jobPerformance = await Job.aggregate([
    {
      $match: { companyId: new ObjectId(companyId) }
    },
    {
      $lookup: {
        from: 'candidates',
        localField: '_id',
        foreignField: 'jobId',
        as: 'candidates'
      }
    },
    {
      $project: {
        title: 1,
        totalCandidates: { $size: '$candidates' },
        shortlisted: {
          $size: {
            $filter: {
              input: '$candidates',
              as: 'candidate',
              cond: { $eq: ['$$candidate.status', 'shortlisted'] }
            }
          }
        },
        interviewed: {
          $size: {
            $filter: {
              input: '$candidates',
              as: 'candidate',
              cond: { $eq: ['$$candidate.status', 'interview'] }
            }
          }
        }
      }
    }
  ]);

  // Recent activity
  const recentActivity = await Candidate.find({
    companyId: new ObjectId(companyId)
  })
    .populate('uploadedBy', 'name')
    .sort({ uploadedAt: -1 })
    .limit(5);

  // Recruitment funnel
  const pending = totalCandidates - shortlisted - interviewed - hired;
  const rejectedCount = await Candidate.countDocuments({
    companyId: new ObjectId(companyId),
    status: 'rejected'
  });

  return res.status(200).json({
    success: true,
    stats: {
      activeJobs,
      totalCandidates,
      shortlisted,
      interviewed,
      hired,
      pending,
      rejected: rejectedCount
    },
    jobPerformance: jobPerformance.slice(0, 4),
    recentActivity: recentActivity.map(activity => ({
      type: 'candidate',
      message: `New candidate uploaded: ${activity.name}`,
      time: activity.uploadedAt,
      recruiter: activity.uploadedBy?.name || 'Unknown'
    }))
  });
});

// Get advanced admin analytics
export const getAdminAnalytics = asyncHandler(async (req, res) => {
  const { companyId } = req.params;

  // Verify user belongs to this company and is admin
  if (req.user.companyId !== companyId || req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      error: 'Only admins can access analytics'
    });
  }

  const ObjectId = mongoose.Types.ObjectId;
  const companyObjectId = new ObjectId(companyId);

  // Team statistics by role
  const { User } = await import('../models/User.js');
  const teamByRole = await User.aggregate([
    {
      $match: { companyId: companyObjectId }
    },
    {
      $group: {
        _id: '$role',
        count: { $sum: 1 }
      }
    }
  ]);

  // Candidate statistics by status
  const candidatesByStatus = await Candidate.aggregate([
    {
      $match: { companyId: companyObjectId }
    },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 }
      }
    }
  ]);

  // Candidate statistics by source
  const candidatesBySource = await Candidate.aggregate([
    {
      $match: { companyId: companyObjectId }
    },
    {
      $group: {
        _id: '$source',
        count: { $sum: 1 }
      }
    }
  ]);

  // Conversion funnel
  const totalCandidates = await Candidate.countDocuments({ companyId: companyObjectId });
  const shortlisted = await Candidate.countDocuments({
    companyId: companyObjectId,
    status: 'shortlisted'
  });
  const interviewed = await Candidate.countDocuments({
    companyId: companyObjectId,
    status: 'interview'
  });
  const hired = await Candidate.countDocuments({
    companyId: companyObjectId,
    status: 'hired'
  });

  const conversionRates = {
    applicationToShortlist: totalCandidates > 0 ? ((shortlisted / totalCandidates) * 100).toFixed(2) : 0,
    shortlistToInterview: shortlisted > 0 ? ((interviewed / shortlisted) * 100).toFixed(2) : 0,
    interviewToHired: interviewed > 0 ? ((hired / interviewed) * 100).toFixed(2) : 0,
    overallConversion: totalCandidates > 0 ? ((hired / totalCandidates) * 100).toFixed(2) : 0
  };

  // Job posting statistics
  const jobStats = await Job.aggregate([
    {
      $match: { companyId: companyObjectId }
    },
    {
      $lookup: {
        from: 'candidates',
        localField: '_id',
        foreignField: 'jobId',
        as: 'candidates'
      }
    },
    {
      $project: {
        title: 1,
        enabled: 1,
        createdAt: 1,
        applicants: { $size: '$candidates' },
        avgTimeToHire: 1
      }
    }
  ]);

  return res.status(200).json({
    success: true,
    analytics: {
      teamByRole: Object.fromEntries(teamByRole.map(t => [t._id, t.count])),
      candidatesByStatus: Object.fromEntries(candidatesByStatus.map(c => [c._id, c.count])),
      candidatesBySource: Object.fromEntries(candidatesBySource.map(c => [c._id, c.count])),
      conversionFunnel: {
        totalApplications: totalCandidates,
        shortlisted,
        interviewed,
        hired,
        conversionRates
      },
      jobStats: jobStats.slice(0, 10),
      summary: {
        totalTeamMembers: teamByRole.reduce((acc, t) => acc + t.count, 0),
        totalJobs: jobStats.length,
        activeJobs: jobStats.filter(j => j.enabled).length,
        totalCandidates,
        hireRate: conversionRates.overallConversion
      }
    }
  });
});
