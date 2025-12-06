import dotenv from 'dotenv';
import { connectDB, disconnectDB } from '../config/database.js';
import { User } from '../models/User.js';
import { Company } from '../models/Company.js';

dotenv.config();

const seedDatabase = async () => {
  try {
    await connectDB();

    // Clear existing data
    await User.deleteMany({});
    await Company.deleteMany({});

    console.log('✓ Cleared existing data');

    // Create company
    const company = new Company({
      name: 'TechCorp Inc.',
      industry: 'technology',
      size: '51-200',
      adminId: null // Will be set after creating admin user
    });

    const savedCompany = await company.save();
    console.log('✓ Company created:', savedCompany.name);

    // Create demo users with different roles
    const demoUsers = [
      {
        email: 'admin@company.com',
        password: 'password123',
        name: 'Admin User',
        phone: '+1234567890',
        role: 'admin'
      },
      {
        email: 'recruiter@company.com',
        password: 'password123',
        name: 'Recruiter User',
        phone: '+1234567891',
        role: 'recruiter'
      },
      {
        email: 'hr@company.com',
        password: 'password123',
        name: 'HR Manager',
        phone: '+1234567892',
        role: 'hr'
      },
      {
        email: 'interviewer@company.com',
        password: 'password123',
        name: 'Interviewer User',
        phone: '+1234567893',
        role: 'interviewer'
      }
    ];

    const createdUsers = [];
    for (const userData of demoUsers) {
      const user = new User({
        ...userData,
        companyId: savedCompany._id,
        isActive: true
      });
      const savedUser = await user.save();
      createdUsers.push(savedUser);
      console.log(`✓ User created: ${savedUser.email} (${savedUser.role})`);
    }

    // Update company with admin user
    savedCompany.adminId = createdUsers[0]._id;
    await savedCompany.save();

    console.log('\n✓ Database seeded successfully!');
    console.log('\nDemo Credentials:');
    console.log('Email: admin@company.com | Password: password123 | Role: Admin');
    console.log('Email: recruiter@company.com | Password: password123 | Role: Recruiter');
    console.log('Email: hr@company.com | Password: password123 | Role: HR');
    console.log('Email: interviewer@company.com | Password: password123 | Role: Interviewer');

    await disconnectDB();
  } catch (error) {
    console.error('✗ Error seeding database:', error.message);
    process.exit(1);
  }
};

seedDatabase();
