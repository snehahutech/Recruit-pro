import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { Company } from '../models/Company.js';
import { asyncHandler } from '../middleware/errorHandler.js';

// Generate JWT Token
const generateToken = (userId, email, role, companyId) => {
  return jwt.sign(
    {
      userId,
      email,
      role,
      companyId
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE }
  );
};

// Register - Create new company and admin user
export const register = asyncHandler(async (req, res) => {
  const { email, password, name, phone, companyName, companyIndustry, companySize } = req.body;

  // Validate required fields
  if (!email || !password || !name || !phone || !companyName || !companyIndustry || !companySize) {
    return res.status(400).json({
      success: false,
      error: 'Please provide all required fields'
    });
  }

  // Validate password strength
  if (password.length < 6) {
    return res.status(400).json({
      success: false,
      error: 'Password must be at least 6 characters'
    });
  }

  // Check if user already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return res.status(400).json({
      success: false,
      error: 'Email already registered'
    });
  }

  // Create company first (without adminId)
  const company = new Company({
    name: companyName,
    industry: companyIndustry,
    size: companySize
  });

  const savedCompany = await company.save();

  // Create user with the company ID
  const user = new User({
    email,
    password,
    name,
    phone,
    role: 'admin',
    companyId: savedCompany._id,
    isActive: true
  });

  const savedUser = await user.save();

  // Update company with admin ID
  savedCompany.adminId = savedUser._id;
  await savedCompany.save();

  // Generate token
  const token = generateToken(savedUser._id, savedUser.email, savedUser.role, savedUser.companyId);

  return res.status(201).json({
    success: true,
    message: 'Company and admin user created successfully',
    token,
    user: {
      id: savedUser._id,
      email: savedUser.email,
      name: savedUser.name,
      phone: savedUser.phone,
      role: savedUser.role,
      companyId: savedUser.companyId,
      companyName: savedCompany.name
    }
  });
});

// Login - Authenticate user
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Validate required fields
  if (!email || !password) {
    return res.status(400).json({
      success: false,
      error: 'Please provide email and password'
    });
  }

  // Find user and include password field
  const user = await User.findOne({ email }).select('+password').populate('companyId');

  if (!user) {
    return res.status(401).json({
      success: false,
      error: 'Invalid email or password'
    });
  }

  // Check if account is active
  if (!user.isActive) {
    return res.status(403).json({
      success: false,
      error: 'Your account has been deactivated'
    });
  }

  // Compare password
  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    return res.status(401).json({
      success: false,
      error: 'Invalid email or password'
    });
  }

  // Generate token
  const token = generateToken(user._id, user.email, user.role, user.companyId._id);

  return res.status(200).json({
    success: true,
    message: 'Login successful',
    token,
    user: {
      id: user._id,
      email: user.email,
      name: user.name,
      phone: user.phone,
      role: user.role,
      companyId: user.companyId._id,
      companyName: user.companyId.name
    }
  });
});

// Get current user info
export const getCurrentUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.userId).populate('companyId');

  if (!user) {
    return res.status(404).json({
      success: false,
      error: 'User not found'
    });
  }

  return res.status(200).json({
    success: true,
    user: {
      id: user._id,
      email: user.email,
      name: user.name,
      phone: user.phone,
      role: user.role,
      companyId: user.companyId._id,
      companyName: user.companyId.name
    }
  });
});

// Logout
export const logout = asyncHandler(async (req, res) => {
  // JWT logout - token is invalidated on frontend by removing from localStorage
  return res.status(200).json({
    success: true,
    message: 'Logout successful. Please clear your token on the client side.'
  });
});

// Login as demo user (for existing companies)
export const loginAsRole = asyncHandler(async (req, res) => {
  const { email, role } = req.body;

  // Validate required fields
  if (!email || !role) {
    return res.status(400).json({
      success: false,
      error: 'Please provide email and role'
    });
  }

  // Validate role
  const validRoles = ['admin', 'recruiter', 'hr', 'interviewer'];
  if (!validRoles.includes(role)) {
    return res.status(400).json({
      success: false,
      error: 'Invalid role'
    });
  }

  // Check if user exists with this email and role
  const user = await User.findOne({ email, role }).populate('companyId');

  if (user) {
    // User exists - login directly without password (demo mode)
    const token = generateToken(user._id, user.email, user.role, user.companyId._id);
    return res.status(200).json({
      success: true,
      message: 'Demo login successful',
      token,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        phone: user.phone,
        role: user.role,
        companyId: user.companyId._id,
        companyName: user.companyId.name
      }
    });
  }

  // User doesn't exist - create demo user
  const company = await Company.findOne({ adminId: { $exists: true } }).limit(1);

  if (!company) {
    return res.status(404).json({
      success: false,
      error: 'No company found. Please create a company first.'
    });
  }

  // Generate password for demo user
  const demoPassword = Math.random().toString(36).slice(-8);

  const newUser = new User({
    email,
    password: demoPassword,
    name: `${role.charAt(0).toUpperCase() + role.slice(1)} User`,
    phone: '+1234567890',
    role,
    companyId: company._id,
    isActive: true
  });

  const savedUser = await newUser.save();

  const token = generateToken(savedUser._id, savedUser.email, savedUser.role, company._id);

  return res.status(201).json({
    success: true,
    message: 'Demo user created and logged in',
    token,
    user: {
      id: savedUser._id,
      email: savedUser.email,
      name: savedUser.name,
      phone: savedUser.phone,
      role: savedUser.role,
      companyId: company._id,
      companyName: company.name
    }
  });
});
