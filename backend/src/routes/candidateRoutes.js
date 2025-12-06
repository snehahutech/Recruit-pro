import express from 'express';
import {
  getCandidatesByCompany,
  getCandidateStats,
  createCandidate,
  checkDuplicate,
  getRecruiterCandidates,
  getRecruiterStats
} from '../controllers/candidateController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// All candidate routes require authentication
router.use(authenticateToken);

// Get all candidates by company (admin view)
router.get('/company/:companyId', getCandidatesByCompany);

// Get recruiter's own candidates
router.get('/recruiter/:companyId', getRecruiterCandidates);

// Get candidate stats (company-wide)
router.get('/stats/company/:companyId', getCandidateStats);

// Get recruiter stats
router.get('/stats/recruiter/:companyId', getRecruiterStats);

// Check for duplicate candidates
router.post('/check-duplicate', checkDuplicate);

// Create/upload candidate
router.post('/company/:companyId', createCandidate);

export default router;
