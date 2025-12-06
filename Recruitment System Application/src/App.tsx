import { useState, useEffect } from 'react';
import { Login } from './components/Login';
import { Dashboard } from './components/Dashboard';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { ThemeProvider } from './contexts/ThemeContext';
import { NotificationProvider } from './contexts/NotificationContext';
import { NotificationToast } from './components/notifications/NotificationToast';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'admin' | 'recruiter' | 'hr' | 'interviewer';
  companyId: string;
  companyName: string;
}

export interface Company {
  id: string;
  name: string;
  industry: string;
  size: string;
  adminId: string;
}

export interface Job {
  id: string;
  title: string;
  description: string;
  requirements: string;
  location: string;
  experience: string;
  companyId: string;
  enabled: boolean;
  createdAt: Date;
  createdBy: string;
}

export interface Candidate {
  id: string;
  name: string;
  email: string;
  phone: string;
  skills: string[];
  experience: string;
  cvUrl: string;
  jobId: string;
  uploadedBy: string;
  uploadedAt: Date;
  status: 'pending' | 'shortlisted' | 'rejected' | 'later';
  hrComment?: string;
  relevancyScore: number;
  isDuplicate?: boolean;
  originalCandidateId?: string; // Reference to the original candidate if this is a duplicate
}

export interface Interview {
  id: string;
  candidateId: string;
  interviewerId: string;
  jobId: string;
  scheduledDate: Date;
  status: 'scheduled' | 'accepted' | 'reschedule-requested' | 'completed';
  meetingLink?: string;
  feedback?: InterviewFeedback;
}

export interface InterviewFeedback {
  status: 'reject' | 'next-round' | 'considered';
  technicalSkills: number;
  communication: number;
  problemSolving: number;
  cultureFit: number;
  comments: string;
  strengths: string;
  weaknesses: string;
}

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Restore session on app load
  useEffect(() => {
    const restoreSession = async () => {
      const token = localStorage.getItem('token');
      const userStr = localStorage.getItem('user');

      if (token && userStr) {
        try {
          const user = JSON.parse(userStr);
          // Verify token is still valid by calling /api/auth/me
          const response = await fetch('http://localhost:5000/api/auth/me', {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });

          if (response.ok) {
            const data = await response.json();
            setCurrentUser(data.user);
          } else {
            // Token is invalid, clear storage
            localStorage.removeItem('token');
            localStorage.removeItem('user');
          }
        } catch (error) {
          console.error('Session restoration error:', error);
          localStorage.removeItem('token');
          localStorage.removeItem('user');
        }
      }
      setIsLoading(false);
    };

    restoreSession();
  }, []);

  const handleLogout = async () => {
    const token = localStorage.getItem('token');

    try {
      await fetch('http://localhost:5000/api/auth/logout', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
    } catch (error) {
      console.error('Logout error:', error);
    }

    // Clear localStorage
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setCurrentUser(null);
  };

  if (isLoading) {
    return (
      <ThemeProvider>
        <NotificationProvider>
          <div className="min-h-screen bg-gray-50 flex items-center justify-center">
            <div className="text-center">
              <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-600">Loading...</p>
            </div>
          </div>
        </NotificationProvider>
      </ThemeProvider>
    );
  }

  if (!currentUser) {
    return (
      <ThemeProvider>
        <NotificationProvider>
          <Login onLogin={setCurrentUser} />
        </NotificationProvider>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider>
      <NotificationProvider>
        <div className="min-h-screen bg-gray-50 flex flex-col">
          <Header user={currentUser} onLogout={handleLogout} />
          <Dashboard user={currentUser} />
          <Footer />
          <NotificationToast />
        </div>
      </NotificationProvider>
    </ThemeProvider>
  );
}