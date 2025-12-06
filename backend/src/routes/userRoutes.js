import express from 'express';
import {
  createUser,
  getUsersByCompany,
  updateUser,
  deleteUser,
  changePassword
} from '../controllers/userController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// All user routes require authentication
router.use(authenticateToken);

// Create new user (admin only)
router.post('/create', createUser);

// Get users by company
router.get('/company/:companyId', getUsersByCompany);

// Change password
router.put('/password/change', changePassword);

// Update user
router.put('/:userId', updateUser);

// Delete user
router.delete('/:userId', deleteUser);

export default router;
