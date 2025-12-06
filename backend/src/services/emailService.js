import nodemailer from 'nodemailer';

// Create email transporter - supports any SMTP server
const createTransporter = () => {
  // Check if using service-based config (Gmail, Outlook, etc.)
  if (process.env.EMAIL_SERVICE) {
    return nodemailer.createTransport({
      service: process.env.EMAIL_SERVICE,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
      }
    });
  }

  // Otherwise use custom SMTP configuration
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT || 587,
    secure: process.env.SMTP_SECURE === 'true' || false, // true for 465, false for other ports
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD
    }
  });
};

// Email templates
const templates = {
  welcomeUser: (user, password, companyName) => {
    return {
      subject: `Welcome to RecruitPro - Your Account Credentials`,
      html: `
        <!DOCTYPE html>
        <html>
          <head>
            <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 5px 5px 0 0; }
              .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 5px 5px; border: 1px solid #ddd; border-top: none; }
              .credentials { background: white; padding: 20px; border: 2px solid #667eea; border-radius: 5px; margin: 20px 0; }
              .credentials-label { color: #667eea; font-weight: bold; margin-top: 15px; }
              .credentials-value { background: #f0f0f0; padding: 10px; margin-top: 5px; font-family: monospace; word-break: break-all; }
              .footer { text-align: center; margin-top: 30px; font-size: 12px; color: #999; }
              .button { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin-top: 20px; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1>Welcome to RecruitPro</h1>
                <p>Your Recruitment Management Platform</p>
              </div>
              <div class="content">
                <p>Hi <strong>${user.name}</strong>,</p>
                <p>You have been added as a <strong>${user.role}</strong> to <strong>${companyName}</strong> on RecruitPro.</p>
                
                <div class="credentials">
                  <p style="margin-top: 0; color: #333;">Here are your login credentials:</p>
                  
                  <div class="credentials-label">Email:</div>
                  <div class="credentials-value">${user.email}</div>
                  
                  <div class="credentials-label">Password:</div>
                  <div class="credentials-value">${password}</div>
                </div>

                <p><strong>Next Steps:</strong></p>
                <ol>
                  <li>Visit <strong>http://localhost:3000</strong> (or your platform URL)</li>
                  <li>Login with your email and password</li>
                  <li>You will be directed to your company dashboard</li>
                  <li>We recommend changing your password after first login</li>
                </ol>

                <p style="color: #999; font-size: 12px; margin-top: 30px;">
                  <strong>Important:</strong> Please keep your credentials secure and do not share them with anyone. If you have any questions, contact your company administrator.
                </p>
              </div>
              <div class="footer">
                <p>&copy; 2025 RecruitPro by Hutech Solutions. All rights reserved.</p>
              </div>
            </div>
          </body>
        </html>
      `
    };
  }
};

// Send email function
export const sendEmail = async (to, subject, html) => {
  try {
    const transporter = createTransporter();
    
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to,
      subject,
      html
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent:', info.response);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Email send error:', error.message);
    return { success: false, error: error.message };
  }
};

// Send welcome email to new user
export const sendWelcomeEmail = async (user, password, companyName) => {
  const template = templates.welcomeUser(user, password, companyName);
  return sendEmail(user.email, template.subject, template.html);
};

export default {
  sendEmail,
  sendWelcomeEmail,
  templates
};
