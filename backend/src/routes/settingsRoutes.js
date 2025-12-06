import express from 'express';
import {
  getCompanySettings,
  updateCompanySettings
} from '../controllers/settingsController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// All settings routes require authentication
router.use(authenticateToken);

// Get company settings
router.get('/company/:companyId', getCompanySettings);

// Update company settings
router.put('/company/:companyId', updateCompanySettings);

export default router;
