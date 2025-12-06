import { Job } from '../models/Job.js';
import { asyncHandler } from '../middleware/errorHandler.js';

// Get all jobs for company
export const getJobsByCompany = asyncHandler(async (req, res) => {
  const { companyId } = req.params;

  // Verify user belongs to this company
  if (req.user.companyId !== companyId) {
    return res.status(403).json({
      success: false,
      error: 'You do not have permission to view this company\'s jobs'
    });
  }

  const jobs = await Job.find({ companyId })
    .populate('createdBy', 'name')
    .sort({ createdAt: -1 });

  return res.status(200).json({
    success: true,
    jobs: jobs.map(j => ({
      id: j._id,
      title: j.title,
      description: j.description,
      requirements: j.requirements,
      location: j.location,
      experience: j.experience,
      enabled: j.enabled,
      createdAt: j.createdAt,
      createdBy: j.createdBy?._id,
      createdByName: j.createdBy?.name,
      companyId: j.companyId
    }))
  });
});

// Create job
export const createJob = asyncHandler(async (req, res) => {
  const { title, description, requirements, location, experience, companyId } = req.body;

  // Validate required fields
  if (!title || !description || !requirements || !location || !experience || !companyId) {
    return res.status(400).json({
      success: false,
      error: 'Please provide all required fields'
    });
  }

  // Verify user belongs to this company
  if (req.user.companyId !== companyId) {
    return res.status(403).json({
      success: false,
      error: 'You do not have permission to create jobs for this company'
    });
  }

  const job = new Job({
    title,
    description,
    requirements,
    location,
    experience,
    companyId,
    createdBy: req.user.userId,
    enabled: true
  });

  const savedJob = await job.save();
  await savedJob.populate('createdBy', 'name');

  return res.status(201).json({
    success: true,
    message: 'Job created successfully',
    job: {
      id: savedJob._id,
      title: savedJob.title,
      description: savedJob.description,
      requirements: savedJob.requirements,
      location: savedJob.location,
      experience: savedJob.experience,
      enabled: savedJob.enabled,
      createdAt: savedJob.createdAt,
      createdBy: savedJob.createdBy?._id,
      createdByName: savedJob.createdBy?.name,
      companyId: savedJob.companyId
    }
  });
});

// Update job
export const updateJob = asyncHandler(async (req, res) => {
  const { jobId } = req.params;
  const { title, description, requirements, location, experience } = req.body;

  const job = await Job.findById(jobId);
  if (!job) {
    return res.status(404).json({
      success: false,
      error: 'Job not found'
    });
  }

  // Verify user belongs to same company
  if (job.companyId.toString() !== req.user.companyId) {
    return res.status(403).json({
      success: false,
      error: 'You do not have permission to update this job'
    });
  }

  // Update fields
  if (title) job.title = title;
  if (description) job.description = description;
  if (requirements) job.requirements = requirements;
  if (location) job.location = location;
  if (experience) job.experience = experience;

  const updatedJob = await job.save();
  await updatedJob.populate('createdBy', 'name');

  return res.status(200).json({
    success: true,
    message: 'Job updated successfully',
    job: {
      id: updatedJob._id,
      title: updatedJob.title,
      description: updatedJob.description,
      requirements: updatedJob.requirements,
      location: updatedJob.location,
      experience: updatedJob.experience,
      enabled: updatedJob.enabled,
      createdAt: updatedJob.createdAt,
      createdBy: updatedJob.createdBy?._id,
      createdByName: updatedJob.createdBy?.name,
      companyId: updatedJob.companyId
    }
  });
});

// Toggle job status
export const toggleJobStatus = asyncHandler(async (req, res) => {
  const { jobId } = req.params;

  const job = await Job.findById(jobId);
  if (!job) {
    return res.status(404).json({
      success: false,
      error: 'Job not found'
    });
  }

  // Verify user belongs to same company
  if (job.companyId.toString() !== req.user.companyId) {
    return res.status(403).json({
      success: false,
      error: 'You do not have permission to update this job'
    });
  }

  job.enabled = !job.enabled;
  const updatedJob = await job.save();

  return res.status(200).json({
    success: true,
    message: 'Job status updated successfully',
    job: {
      id: updatedJob._id,
      enabled: updatedJob.enabled
    }
  });
});

// Delete job
export const deleteJob = asyncHandler(async (req, res) => {
  const { jobId } = req.params;

  const job = await Job.findById(jobId);
  if (!job) {
    return res.status(404).json({
      success: false,
      error: 'Job not found'
    });
  }

  // Verify user belongs to same company
  if (job.companyId.toString() !== req.user.companyId) {
    return res.status(403).json({
      success: false,
      error: 'You do not have permission to delete this job'
    });
  }

  await Job.findByIdAndDelete(jobId);

  return res.status(200).json({
    success: true,
    message: 'Job deleted successfully'
  });
});
