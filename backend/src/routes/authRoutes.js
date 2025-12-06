import express from 'express';
import {
  register,
  login,
  logout,
  getCurrentUser,
  loginAsRole
} from '../controllers/authController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.post('/register', register);
router.post('/login', login);
router.post('/login-as-role', loginAsRole); // Demo mode login

// Protected routes
router.get('/me', authenticateToken, getCurrentUser);
router.post('/logout', authenticateToken, logout);

export default router;
