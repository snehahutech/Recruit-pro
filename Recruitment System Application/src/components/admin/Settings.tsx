import { useState, useEffect } from 'react';
import { User } from '../../App';
import { Users, Lock, Palette, Globe, Save, Check, Loader } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';

type Theme = 'default' | 'blue' | 'green' | 'purple' | 'dark' | 'red';

interface SettingsProps {
  user: User;
}

type SettingsTab = 'user-management' | 'password' | 'theme' | 'language';

export function Settings({ user }: SettingsProps) {
  const [activeTab, setActiveTab] = useState<SettingsTab>('user-management');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const { theme, setTheme } = useTheme();
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const [savedMessage, setSavedMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingSettings, setIsLoadingSettings] = useState(true);
  
  // Permission settings
  const [permissions, setPermissions] = useState({
    allowRecruitersUpload: true,
    allowHRShortlist: true,
    allowInterviewerFeedback: true,
    requireAdminApproval: false,
    sendEmailNotifications: true
  });

  const [userPreferences, setUserPreferences] = useState({
    defaultRole: 'recruiter',
    maxCandidatesPerMonth: 100,
    theme: 'default',
    language: 'en'
  });

  // Fetch settings on mount
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`http://localhost:5000/api/settings/company/${user.companyId}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.ok) {
          const data = await response.json();
          setPermissions(data.settings.permissions);
          setUserPreferences(data.settings.userPreferences);
          setSelectedLanguage(data.settings.userPreferences.language);
          setTheme(data.settings.userPreferences.theme);
        }
      } catch (err) {
        console.error('Failed to fetch settings:', err);
      } finally {
        setIsLoadingSettings(false);
      }
    };

    fetchSettings();
  }, [user.companyId, setTheme]);

  const tabs = [
    { id: 'user-management' as SettingsTab, label: 'User Management', icon: Users },
    { id: 'password' as SettingsTab, label: 'Password Reset', icon: Lock },
    { id: 'theme' as SettingsTab, label: 'Site Theme', icon: Palette },
    { id: 'language' as SettingsTab, label: 'Language', icon: Globe }
  ];

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSavedMessage('');

    if (newPassword !== confirmPassword) {
      setErrorMessage('New passwords do not match!');
      return;
    }
    if (newPassword.length < 6) {
      setErrorMessage('Password must be at least 6 characters long!');
      return;
    }

    setIsSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/users/password/change', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          currentPassword,
          newPassword
        })
      });

      const data = await response.json();

      if (response.ok) {
        setSavedMessage('Password successfully updated!');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setTimeout(() => setSavedMessage(''), 3000);
      } else {
        setErrorMessage(data.error || 'Failed to change password');
      }
    } catch (err: any) {
      setErrorMessage('Network error: ' + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleThemeChange = async (newTheme: string) => {
    try {
      const theme = newTheme as Theme;
      setTheme(theme);
      const token = localStorage.getItem('token');
      
      const response = await fetch(`http://localhost:5000/api/settings/company/${user.companyId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          userPreferences: {
            ...userPreferences,
            theme: newTheme
          }
        })
      });

      if (response.ok) {
        setUserPreferences({...userPreferences, theme: newTheme});
        setSavedMessage('Theme preference saved!');
        setTimeout(() => setSavedMessage(''), 3000);
      } else {
        setErrorMessage('Failed to save theme preference');
      }
    } catch (err: any) {
      setErrorMessage('Error saving theme: ' + err.message);
    }
  };

  const handleLanguageChange = async (lang: string) => {
    try {
      setSelectedLanguage(lang);
      const token = localStorage.getItem('token');
      
      const response = await fetch(`http://localhost:5000/api/settings/company/${user.companyId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          userPreferences: {
            ...userPreferences,
            language: lang
          }
        })
      });

      if (response.ok) {
        setUserPreferences({...userPreferences, language: lang});
        setSavedMessage('Language preference saved!');
        setTimeout(() => setSavedMessage(''), 3000);
      } else {
        setErrorMessage('Failed to save language preference');
      }
    } catch (err: any) {
      setErrorMessage('Error saving language: ' + err.message);
    }
  };

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-gray-800 mb-2">Settings</h2>
        <p className="text-gray-600">Manage your account and application settings</p>
      </div>

      {/* Success Message */}
      {savedMessage && (
        <div className="mb-6 bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg flex items-center gap-2">
          <Check className="w-5 h-5" />
          {savedMessage}
        </div>
      )}

      {/* Error Message */}
      {errorMessage && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg">
          {errorMessage}
        </div>
      )}

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="flex gap-4 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? 'border-theme-primary text-theme-primary'
                  : 'border-transparent text-gray-600 hover:text-gray-800'
              }`}
            >
              <tab.icon className="w-5 h-5" />
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Content */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        {/* User Management Tab */}
        {activeTab === 'user-management' && (
          <div>
            <h3 className="text-gray-800 mb-4">User Management Settings</h3>
            {isLoadingSettings ? (
              <div className="flex items-center justify-center py-8">
                <Loader className="w-8 h-8 text-indigo-600 animate-spin" />
              </div>
            ) : (
              <form onSubmit={async (e) => {
                e.preventDefault();
                setIsSubmitting(true);
                try {
                  const token = localStorage.getItem('token');
                  const response = await fetch(`http://localhost:5000/api/settings/company/${user.companyId}`, {
                    method: 'PUT',
                    headers: {
                      'Content-Type': 'application/json',
                      'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({ permissions, userPreferences })
                  });

                  if (response.ok) {
                    setSavedMessage('User management settings saved!');
                    setTimeout(() => setSavedMessage(''), 3000);
                  } else {
                    setErrorMessage('Failed to save settings');
                  }
                } catch (err: any) {
                  setErrorMessage(err.message);
                } finally {
                  setIsSubmitting(false);
                }
              }} className="space-y-6">
                <div>
                  <label className="flex items-center gap-2 text-gray-700 mb-2">
                    <input 
                      type="checkbox" 
                      className="rounded"
                      checked={permissions.allowRecruitersUpload}
                      onChange={(e) => setPermissions({...permissions, allowRecruitersUpload: e.target.checked})}
                    />
                    Allow recruiters to upload candidates
                  </label>
                </div>
                <div>
                  <label className="flex items-center gap-2 text-gray-700 mb-2">
                    <input 
                      type="checkbox" 
                      className="rounded"
                      checked={permissions.allowHRShortlist}
                      onChange={(e) => setPermissions({...permissions, allowHRShortlist: e.target.checked})}
                    />
                    Allow HR to shortlist/reject candidates
                  </label>
                </div>
                <div>
                  <label className="flex items-center gap-2 text-gray-700 mb-2">
                    <input 
                      type="checkbox" 
                      className="rounded"
                      checked={permissions.allowInterviewerFeedback}
                      onChange={(e) => setPermissions({...permissions, allowInterviewerFeedback: e.target.checked})}
                    />
                    Allow interviewers to provide feedback
                  </label>
                </div>
                <div>
                  <label className="flex items-center gap-2 text-gray-700 mb-2">
                    <input 
                      type="checkbox"
                      className="rounded"
                      checked={permissions.requireAdminApproval}
                      onChange={(e) => setPermissions({...permissions, requireAdminApproval: e.target.checked})}
                    />
                    Require admin approval for new users
                  </label>
                </div>
                <div>
                  <label className="flex items-center gap-2 text-gray-700 mb-2">
                    <input 
                      type="checkbox" 
                      className="rounded"
                      checked={permissions.sendEmailNotifications}
                      onChange={(e) => setPermissions({...permissions, sendEmailNotifications: e.target.checked})}
                    />
                    Send email notifications to users
                  </label>
                </div>
                <div>
                  <label className="block text-gray-700 mb-2">
                    Default user role for new signups
                  </label>
                  <select 
                    value={userPreferences.defaultRole}
                    onChange={(e) => setUserPreferences({...userPreferences, defaultRole: e.target.value})}
                    className="w-full md:w-64 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  >
                    <option value="recruiter">Recruiter</option>
                    <option value="hr">HR</option>
                    <option value="interviewer">Interviewer</option>
                  </select>
                </div>
                <div>
                  <label className="block text-gray-700 mb-2">
                    Maximum candidates per recruiter (per month)
                  </label>
                  <input
                    type="number"
                    value={userPreferences.maxCandidatesPerMonth}
                    onChange={(e) => setUserPreferences({...userPreferences, maxCandidatesPerMonth: parseInt(e.target.value)})}
                    className="w-full md:w-64 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    disabled={isSubmitting}
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex items-center gap-2 px-6 py-2 bg-theme-primary text-white rounded-lg bg-theme-primary-hover transition-colors disabled:opacity-70"
                >
                  {isSubmitting ? (
                    <>
                      <Loader className="w-4 h-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      Save Settings
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        )}

        {/* Password Reset Tab */}
        {activeTab === 'password' && (
          <div>
            <h3 className="text-gray-800 mb-4">Password Reset</h3>
            <form onSubmit={handlePasswordReset} className="space-y-6 max-w-md">
              <div>
                <label className="block text-gray-700 mb-2">
                  Current Password *
                </label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                  disabled={isSubmitting}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="Enter current password"
                />
              </div>
              <div>
                <label className="block text-gray-700 mb-2">
                  New Password *
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  minLength={6}
                  disabled={isSubmitting}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="Enter new password (min 6 characters)"
                />
              </div>
              <div>
                <label className="block text-gray-700 mb-2">
                  Confirm New Password *
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  minLength={6}
                  disabled={isSubmitting}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="Confirm new password"
                />
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600">Password Requirements:</p>
                <ul className="text-sm text-gray-600 mt-2 space-y-1">
                  <li>• Minimum 8 characters</li>
                  <li>• At least one uppercase letter (recommended)</li>
                  <li>• At least one number (recommended)</li>
                  <li>• At least one special character (recommended)</li>
                </ul>
              </div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex items-center gap-2 px-6 py-2 bg-theme-primary text-white rounded-lg bg-theme-primary-hover transition-colors disabled:opacity-70"
              >
                {isSubmitting ? (
                  <>
                    <Loader className="w-4 h-4 animate-spin" />
                    Updating...
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    Update Password
                  </>
                )}
              </button>
            </form>
          </div>
        )}

        {/* Site Theme Tab */}
        {activeTab === 'theme' && (
          <div>
            <h3 className="text-gray-800 mb-4">Site Theme</h3>
            <p className="text-gray-600 mb-6">Choose your preferred color scheme for the application</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              {/* Default Theme */}
              <div
                onClick={() => handleThemeChange('default')}
                className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                  theme === 'default'
                    ? 'border-indigo-600 bg-indigo-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-gray-800">Default (Indigo)</span>
                  {theme === 'default' && <Check className="w-5 h-5 text-indigo-600" />}
                </div>
                <div className="flex gap-2">
                  <div className="w-12 h-12 bg-indigo-600 rounded"></div>
                  <div className="w-12 h-12 bg-indigo-100 rounded"></div>
                  <div className="w-12 h-12 bg-gray-100 rounded"></div>
                </div>
              </div>

              {/* Blue Theme */}
              <div
                onClick={() => handleThemeChange('blue')}
                className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                  theme === 'blue'
                    ? 'border-blue-600 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-gray-800">Blue</span>
                  {theme === 'blue' && <Check className="w-5 h-5 text-blue-600" />}
                </div>
                <div className="flex gap-2">
                  <div className="w-12 h-12 bg-blue-600 rounded"></div>
                  <div className="w-12 h-12 bg-blue-100 rounded"></div>
                  <div className="w-12 h-12 bg-gray-100 rounded"></div>
                </div>
              </div>

              {/* Green Theme */}
              <div
                onClick={() => handleThemeChange('green')}
                className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                  theme === 'green'
                    ? 'border-green-600 bg-green-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-gray-800">Green</span>
                  {theme === 'green' && <Check className="w-5 h-5 text-green-600" />}
                </div>
                <div className="flex gap-2">
                  <div className="w-12 h-12 bg-green-600 rounded"></div>
                  <div className="w-12 h-12 bg-green-100 rounded"></div>
                  <div className="w-12 h-12 bg-gray-100 rounded"></div>
                </div>
              </div>

              {/* Purple Theme */}
              <div
                onClick={() => handleThemeChange('purple')}
                className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                  theme === 'purple'
                    ? 'border-purple-600 bg-purple-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-gray-800">Purple</span>
                  {theme === 'purple' && <Check className="w-5 h-5 text-purple-600" />}
                </div>
                <div className="flex gap-2">
                  <div className="w-12 h-12 bg-purple-600 rounded"></div>
                  <div className="w-12 h-12 bg-purple-100 rounded"></div>
                  <div className="w-12 h-12 bg-gray-100 rounded"></div>
                </div>
              </div>

              {/* Dark Theme */}
              <div
                onClick={() => handleThemeChange('dark')}
                className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                  theme === 'dark'
                    ? 'border-gray-800 bg-gray-100'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-gray-800">Dark</span>
                  {theme === 'dark' && <Check className="w-5 h-5 text-gray-800" />}
                </div>
                <div className="flex gap-2">
                  <div className="w-12 h-12 bg-gray-800 rounded"></div>
                  <div className="w-12 h-12 bg-gray-600 rounded"></div>
                  <div className="w-12 h-12 bg-gray-400 rounded"></div>
                </div>
              </div>

              {/* Red Theme */}
              <div
                onClick={() => handleThemeChange('red')}
                className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                  theme === 'red'
                    ? 'border-red-600 bg-red-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-gray-800">Red</span>
                  {theme === 'red' && <Check className="w-5 h-5 text-red-600" />}
                </div>
                <div className="flex gap-2">
                  <div className="w-12 h-12 bg-red-600 rounded"></div>
                  <div className="w-12 h-12 bg-red-100 rounded"></div>
                  <div className="w-12 h-12 bg-gray-100 rounded"></div>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 text-blue-800 px-4 py-3 rounded-lg">
              <p className="text-sm">
                <strong>Note:</strong> Theme changes will be applied to all users in your organization. This is a global setting.
              </p>
            </div>
          </div>
        )}

        {/* Language Tab */}
        {activeTab === 'language' && (
          <div>
            <h3 className="text-gray-800 mb-4">Language Settings</h3>
            <p className="text-gray-600 mb-6">Choose your preferred language for the application interface</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              {/* English */}
              <div
                onClick={() => handleLanguageChange('en')}
                className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                  selectedLanguage === 'en'
                    ? 'border-indigo-600 bg-indigo-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">🇺🇸</span>
                    <div>
                      <div className="text-gray-800">English</div>
                      <div className="text-sm text-gray-500">Default</div>
                    </div>
                  </div>
                  {selectedLanguage === 'en' && <Check className="w-5 h-5 text-indigo-600" />}
                </div>
              </div>

              {/* Spanish */}
              <div
                onClick={() => handleLanguageChange('es')}
                className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                  selectedLanguage === 'es'
                    ? 'border-indigo-600 bg-indigo-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">🇪🇸</span>
                    <div>
                      <div className="text-gray-800">Español</div>
                      <div className="text-sm text-gray-500">Spanish</div>
                    </div>
                  </div>
                  {selectedLanguage === 'es' && <Check className="w-5 h-5 text-indigo-600" />}
                </div>
              </div>

              {/* French */}
              <div
                onClick={() => handleLanguageChange('fr')}
                className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                  selectedLanguage === 'fr'
                    ? 'border-indigo-600 bg-indigo-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">🇫🇷</span>
                    <div>
                      <div className="text-gray-800">Français</div>
                      <div className="text-sm text-gray-500">French</div>
                    </div>
                  </div>
                  {selectedLanguage === 'fr' && <Check className="w-5 h-5 text-indigo-600" />}
                </div>
              </div>

              {/* German */}
              <div
                onClick={() => handleLanguageChange('de')}
                className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                  selectedLanguage === 'de'
                    ? 'border-indigo-600 bg-indigo-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">🇩🇪</span>
                    <div>
                      <div className="text-gray-800">Deutsch</div>
                      <div className="text-sm text-gray-500">German</div>
                    </div>
                  </div>
                  {selectedLanguage === 'de' && <Check className="w-5 h-5 text-indigo-600" />}
                </div>
              </div>

              {/* Chinese */}
              <div
                onClick={() => handleLanguageChange('zh')}
                className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                  selectedLanguage === 'zh'
                    ? 'border-indigo-600 bg-indigo-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">🇨🇳</span>
                    <div>
                      <div className="text-gray-800">中文</div>
                      <div className="text-sm text-gray-500">Chinese</div>
                    </div>
                  </div>
                  {selectedLanguage === 'zh' && <Check className="w-5 h-5 text-indigo-600" />}
                </div>
              </div>

              {/* Japanese */}
              <div
                onClick={() => handleLanguageChange('ja')}
                className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                  selectedLanguage === 'ja'
                    ? 'border-indigo-600 bg-indigo-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">🇯🇵</span>
                    <div>
                      <div className="text-gray-800">日本語</div>
                      <div className="text-sm text-gray-500">Japanese</div>
                    </div>
                  </div>
                  {selectedLanguage === 'ja' && <Check className="w-5 h-5 text-indigo-600" />}
                </div>
              </div>

              {/* Hindi */}
              <div
                onClick={() => handleLanguageChange('hi')}
                className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                  selectedLanguage === 'hi'
                    ? 'border-indigo-600 bg-indigo-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">🇮🇳</span>
                    <div>
                      <div className="text-gray-800">हिन्दी</div>
                      <div className="text-sm text-gray-500">Hindi</div>
                    </div>
                  </div>
                  {selectedLanguage === 'hi' && <Check className="w-5 h-5 text-indigo-600" />}
                </div>
              </div>

              {/* Arabic */}
              <div
                onClick={() => handleLanguageChange('ar')}
                className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                  selectedLanguage === 'ar'
                    ? 'border-indigo-600 bg-indigo-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">🇸🇦</span>
                    <div>
                      <div className="text-gray-800">العربية</div>
                      <div className="text-sm text-gray-500">Arabic</div>
                    </div>
                  </div>
                  {selectedLanguage === 'ar' && <Check className="w-5 h-5 text-indigo-600" />}
                </div>
              </div>

              {/* Portuguese */}
              <div
                onClick={() => handleLanguageChange('pt')}
                className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                  selectedLanguage === 'pt'
                    ? 'border-indigo-600 bg-indigo-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">🇧🇷</span>
                    <div>
                      <div className="text-gray-800">Português</div>
                      <div className="text-sm text-gray-500">Portuguese</div>
                    </div>
                  </div>
                  {selectedLanguage === 'pt' && <Check className="w-5 h-5 text-indigo-600" />}
                </div>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 text-blue-800 px-4 py-3 rounded-lg">
              <p className="text-sm">
                <strong>Note:</strong> Language changes will affect only your account. Other users can set their own language preferences.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}