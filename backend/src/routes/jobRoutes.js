import express from 'express';
import {
  getJobsByCompany,
  createJob,
  updateJob,
  toggleJobStatus,
  deleteJob
} from '../controllers/jobController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// All job routes require authentication
router.use(authenticateToken);

// Get jobs by company
router.get('/company/:companyId', getJobsByCompany);

// Create job
router.post('/create', createJob);

// Update job
router.put('/:jobId', updateJob);

// Toggle job status
router.patch('/:jobId/toggle', toggleJobStatus);

// Delete job
router.delete('/:jobId', deleteJob);

export default router;
