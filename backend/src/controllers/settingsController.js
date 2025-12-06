import { Company } from '../models/Company.js';
import { asyncHandler } from '../middleware/errorHandler.js';

// Get company settings
export const getCompanySettings = asyncHandler(async (req, res) => {
  const { companyId } = req.params;

  // Verify user belongs to this company and is admin
  if (req.user.companyId !== companyId || req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      error: 'You do not have permission to view company settings'
    });
  }

  const company = await Company.findById(companyId);
  if (!company) {
    return res.status(404).json({
      success: false,
      error: 'Company not found'
    });
  }

  return res.status(200).json({
    success: true,
    settings: {
      companyId: company._id,
      companyName: company.name,
      industry: company.industry,
      size: company.size,
      permissions: company.permissions || {
        allowRecruitersUpload: true,
        allowHRShortlist: true,
        allowInterviewerFeedback: true,
        requireAdminApproval: false,
        sendEmailNotifications: true
      },
      userPreferences: company.userPreferences || {
        defaultRole: 'recruiter',
        maxCandidatesPerMonth: 100,
        theme: 'default',
        language: 'en'
      }
    }
  });
});

// Update company settings
export const updateCompanySettings = asyncHandler(async (req, res) => {
  const { companyId } = req.params;
  const { permissions, userPreferences } = req.body;

  // Verify user is admin of this company
  if (req.user.companyId !== companyId || req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      error: 'Only admin can update company settings'
    });
  }

  const company = await Company.findById(companyId);
  if (!company) {
    return res.status(404).json({
      success: false,
      error: 'Company not found'
    });
  }

  // Update settings
  if (permissions) {
    company.permissions = { ...company.permissions, ...permissions };
  }
  if (userPreferences) {
    company.userPreferences = { ...company.userPreferences, ...userPreferences };
  }

  const updatedCompany = await company.save();

  return res.status(200).json({
    success: true,
    message: 'Settings updated successfully',
    settings: {
      companyId: updatedCompany._id,
      companyName: updatedCompany.name,
      permissions: updatedCompany.permissions,
      userPreferences: updatedCompany.userPreferences
    }
  });
});
