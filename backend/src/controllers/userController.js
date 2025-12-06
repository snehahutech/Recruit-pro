import { User } from '../models/User.js';
import { Company } from '../models/Company.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { sendWelcomeEmail } from '../services/emailService.js';

// Create new user (admin only)
export const createUser = asyncHandler(async (req, res) => {
  const { name, email, phone, role, companyId, password } = req.body;

  // Validate required fields
  if (!name || !email || !phone || !role || !companyId || !password) {
    return res.status(400).json({
      success: false,
      error: 'Please provide all required fields'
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

  // Validate password strength
  if (password.length < 6) {
    return res.status(400).json({
      success: false,
      error: 'Password must be at least 6 characters'
    });
  }

  // Check if user is admin of the company
  const company = await Company.findById(companyId);
  if (!company) {
    return res.status(404).json({
      success: false,
      error: 'Company not found'
    });
  }

  if (company.adminId.toString() !== req.user.userId) {
    return res.status(403).json({
      success: false,
      error: 'Only company admin can create users'
    });
  }

  // Check if email already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return res.status(400).json({
      success: false,
      error: 'Email already registered'
    });
  }

  // Create new user
  const user = new User({
    name,
    email,
    phone,
    role,
    companyId,
    isActive: true
  });

  // Set password
  user.password = password;

  const savedUser = await user.save();

  // Send welcome email with credentials
  const emailResult = await sendWelcomeEmail(
    {
      name: savedUser.name,
      email: savedUser.email,
      role: savedUser.role
    },
    password, // Original plain password
    company.name
  );

  if (!emailResult.success) {
    console.error('Failed to send welcome email:', emailResult.error);
    // Continue anyway - don't fail the user creation if email fails
  }

  return res.status(201).json({
    success: true,
    message: 'User created successfully',
    user: {
      id: savedUser._id,
      name: savedUser.name,
      email: savedUser.email,
      phone: savedUser.phone,
      role: savedUser.role,
      companyId: savedUser.companyId,
      isActive: savedUser.isActive
    },
    emailSent: emailResult.success
  });
});

// Get users by company
export const getUsersByCompany = asyncHandler(async (req, res) => {
  const { companyId } = req.params;

  // Verify user belongs to this company
  if (req.user.companyId !== companyId) {
    return res.status(403).json({
      success: false,
      error: 'You do not have permission to view this company\'s users'
    });
  }

  const users = await User.find({ companyId }).select('-password');

  return res.status(200).json({
    success: true,
    users: users.map(u => ({
      id: u._id,
      name: u.name,
      email: u.email,
      phone: u.phone,
      role: u.role,
      isActive: u.isActive,
      createdAt: u.createdAt
    }))
  });
});

// Update user
export const updateUser = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const { name, phone, isActive } = req.body;

  const user = await User.findById(userId);
  if (!user) {
    return res.status(404).json({
      success: false,
      error: 'User not found'
    });
  }

  // Verify user belongs to same company
  if (user.companyId.toString() !== req.user.companyId) {
    return res.status(403).json({
      success: false,
      error: 'You do not have permission to update this user'
    });
  }

  // Update fields
  if (name) user.name = name;
  if (phone) user.phone = phone;
  if (typeof isActive === 'boolean') user.isActive = isActive;

  const updatedUser = await user.save();

  return res.status(200).json({
    success: true,
    message: 'User updated successfully',
    user: {
      id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      phone: updatedUser.phone,
      role: updatedUser.role,
      isActive: updatedUser.isActive
    }
  });
});

// Delete user
export const deleteUser = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  const user = await User.findById(userId);
  if (!user) {
    return res.status(404).json({
      success: false,
      error: 'User not found'
    });
  }

  // Verify user belongs to same company
  if (user.companyId.toString() !== req.user.companyId) {
    return res.status(403).json({
      success: false,
      error: 'You do not have permission to delete this user'
    });
  }

  // Don't allow deleting admin users
  if (user.role === 'admin') {
    return res.status(400).json({
      success: false,
      error: 'Cannot delete admin users'
    });
  }

  await User.findByIdAndDelete(userId);

  return res.status(200).json({
    success: true,
    message: 'User deleted successfully'
  });
});

// Change password
export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  // Validate required fields
  if (!currentPassword || !newPassword) {
    return res.status(400).json({
      success: false,
      error: 'Current password and new password are required'
    });
  }

  // Validate new password strength
  if (newPassword.length < 6) {
    return res.status(400).json({
      success: false,
      error: 'New password must be at least 6 characters'
    });
  }

  // Get user with password field
  const user = await User.findById(req.user.userId).select('+password');

  if (!user) {
    return res.status(404).json({
      success: false,
      error: 'User not found'
    });
  }

  // Verify current password
  const isPasswordValid = await user.comparePassword(currentPassword);
  if (!isPasswordValid) {
    return res.status(401).json({
      success: false,
      error: 'Current password is incorrect'
    });
  }

  // Update password
  user.password = newPassword;
  await user.save();

  return res.status(200).json({
    success: true,
    message: 'Password changed successfully'
  });
});
