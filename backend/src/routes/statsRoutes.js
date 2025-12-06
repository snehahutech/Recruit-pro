import express from 'express';
import { getOverviewStats, getAdminAnalytics } from '../controllers/statsController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// All stats routes require authentication
router.use(authenticateToken);

// Get overview stats for admin dashboard
router.get('/overview/company/:companyId', getOverviewStats);

// Get advanced admin analytics (admin only)
router.get('/analytics/company/:companyId', getAdminAnalytics);

export default router;
