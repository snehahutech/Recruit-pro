# Recruitment System Backend

Backend for the Recruitment System Application built with Node.js, Express, and MongoDB.

## Features

- User authentication with JWT tokens
- Role-based access control (admin, recruiter, hr, interviewer)
- Company management
- Password hashing with bcryptjs
- MongoDB integration with Mongoose
- Error handling and validation

## Installation

```bash
cd backend
npm install
```

## Setup

1. Make sure MongoDB is running locally or update `MONGODB_URI` in `.env`
2. Copy `.env.example` to `.env` and configure if needed:

```bash
cp .env.example .env
```

## Seed Database

Create demo users and company:

```bash
npm run seed
```

This creates:
- 1 Company: TechCorp Inc.
- 4 Demo Users (admin, recruiter, hr, interviewer)

Demo Credentials:
- Email: admin@company.com | Password: password123
- Email: recruiter@company.com | Password: password123
- Email: hr@company.com | Password: password123
- Email: interviewer@company.com | Password: password123

## Running the Server

Development mode (with auto-reload):
```bash
npm run dev
```

Production mode:
```bash
npm start
```

Server runs on `http://localhost:5000`

## API Endpoints

### Authentication

**POST /api/auth/register**
- Register new company and admin user
- Body: `{ email, password, name, phone, companyName, companyIndustry, companySize }`
- Returns: JWT token + user data

**POST /api/auth/login**
- Login with email and password
- Body: `{ email, password }`
- Returns: JWT token + user data

**POST /api/auth/login-as-role** (Demo Mode)
- Login as any role in demo company
- Body: `{ email, role }`
- Returns: JWT token + user data

**GET /api/auth/me**
- Get current user info (requires token)
- Headers: `Authorization: Bearer {token}`
- Returns: Current user data

**POST /api/auth/logout**
- Logout (token invalidation on client)
- Headers: `Authorization: Bearer {token}`
- Returns: Success message

## Database Schema

### User
```
{
  email: string (unique),
  password: string (hashed),
  name: string,
  phone: string,
  role: enum (admin, recruiter, hr, interviewer),
  companyId: ObjectId,
  isActive: boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### Company
```
{
  name: string,
  industry: enum,
  size: enum,
  adminId: ObjectId,
  createdAt: Date,
  updatedAt: Date
}
```

## Environment Variables

```
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/recruitpro
JWT_SECRET=your-secret-key
JWT_EXPIRE=7d
FRONTEND_URL=http://localhost:3000
```

## Technologies Used

- **Express.js** - Web framework
- **Mongoose** - MongoDB ODM
- **bcryptjs** - Password hashing
- **jsonwebtoken** - JWT token generation and verification
- **CORS** - Cross-origin request handling
- **dotenv** - Environment variables

## Troubleshooting

**MongoDB Connection Error**
- Ensure MongoDB is running: `mongod`
- Check MONGODB_URI in .env

**Port Already in Use**
- Change PORT in .env or kill the process using port 5000

**Email Already Exists**
- Clear the users collection or use a different email

**Token Expired**
- Login again to get a new token

## Architecture

```
/src
  /config        - Database configuration
  /models        - Mongoose schemas (User, Company)
  /controllers   - Business logic
  /routes        - API endpoints
  /middleware    - Auth, error handling
  /seeds         - Database seeding
  server.js      - Main server file
```
