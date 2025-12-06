import { useState } from 'react';
import { User } from '../App';
import { Building2, LogIn, Loader } from 'lucide-react';
import { CreateCompany } from './CreateCompany';

interface LoginProps {
  onLogin: (user: User) => void;
}

export function Login({ onLogin }: LoginProps) {
  const [showCreateCompany, setShowCreateCompany] = useState(false);
  const [showDemoMode, setShowDemoMode] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState<User['role']>('admin');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Login failed');
        return;
      }

      // Store token in localStorage
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));

      // Call onLogin callback
      onLogin(data.user);

    } catch (err: any) {
      setError('Network error: ' + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('http://localhost:5000/api/auth/login-as-role', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, role: selectedRole })
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Demo login failed');
        return;
      }

      // Store token in localStorage
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));

      // Call onLogin callback
      onLogin(data.user);

    } catch (err: any) {
      setError('Network error: ' + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  if (showCreateCompany) {
    return <CreateCompany onBack={() => setShowCreateCompany(false)} onComplete={(company) => {
      // Auto-login as admin after company creation - handled by CreateCompany
      setShowCreateCompany(false);
    }} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-8">
        <div className="flex items-center justify-center mb-8">
          <Building2 className="w-12 h-12 text-theme-primary mr-3" />
          <h1 className="text-theme-primary">RecruitPro</h1>
        </div>
        
        <h2 className="text-center text-gray-700 mb-2">by Hutech Solutions</h2>
        <p className="text-center text-gray-500 text-sm mb-6">Seamless Recruitment System</p>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
            {error}
          </div>
        )}

        {!showDemoMode ? (
          <>
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-gray-700 mb-2">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="Enter your email"
                  required
                  disabled={isLoading}
                />
              </div>

              <div>
                <label className="block text-gray-700 mb-2">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="Enter your password"
                  required
                  disabled={isLoading}
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-theme-primary text-white py-2 rounded-lg bg-theme-primary-hover transition-colors flex items-center justify-center gap-2 disabled:opacity-70"
              >
                {isLoading ? (
                  <>
                    <Loader className="w-5 h-5 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  <>
                    <LogIn className="w-5 h-5" />
                    Sign In
                  </>
                )}
              </button>
            </form>

            <div className="mt-4 text-center">
              <button
                onClick={() => setShowDemoMode(true)}
                className="text-theme-primary text-sm hover:text-theme-primary-hover"
              >
                Demo Mode
              </button>
            </div>
          </>
        ) : (
          <>
            <form onSubmit={handleDemoLogin} className="space-y-4">
              <div>
                <label className="block text-gray-700 mb-2">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="Enter your email"
                  required
                  disabled={isLoading}
                />
              </div>

              <div>
                <label className="block text-gray-700 mb-2">Login As</label>
                <select
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value as User['role'])}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  disabled={isLoading}
                >
                  <option value="admin">Company Admin</option>
                  <option value="recruiter">Recruiter</option>
                  <option value="hr">HR Manager</option>
                  <option value="interviewer">Interviewer</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-theme-primary text-white py-2 rounded-lg bg-theme-primary-hover transition-colors flex items-center justify-center gap-2 disabled:opacity-70"
              >
                {isLoading ? (
                  <>
                    <Loader className="w-5 h-5 animate-spin" />
                    Logging in...
                  </>
                ) : (
                  <>
                    <LogIn className="w-5 h-5" />
                    Demo Login
                  </>
                )}
              </button>
            </form>

            <div className="mt-4 text-center">
              <button
                onClick={() => {
                  setShowDemoMode(false);
                  setError('');
                }}
                className="text-theme-primary text-sm hover:text-theme-primary-hover"
              >
                Back to Normal Login
              </button>
            </div>
          </>
        )}

        <div className="mt-6 text-center">
          <button
            onClick={() => setShowCreateCompany(true)}
            className="text-theme-primary text-theme-primary-hover"
          >
            Create New Company
          </button>
        </div>

        <div className="mt-6 p-4 bg-gray-50 rounded-lg text-gray-600">
          <p className="mb-2 font-semibold text-sm">Demo Credentials:</p>
          <ul className="text-xs space-y-1">
            <li>• admin@company.com</li>
            <li>• recruiter@company.com</li>
            <li>• hr@company.com</li>
            <li>• interviewer@company.com</li>
            <li className="mt-2 text-gray-500">Password: password123</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
