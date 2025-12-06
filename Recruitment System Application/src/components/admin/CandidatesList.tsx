import { useState, useEffect } from 'react';
import { User } from '../../App';
import { FileText, Download, Eye, Search, X, Filter, Loader } from 'lucide-react';

interface AdminCandidatesListProps {
  user: User;
}

interface Candidate {
  id: string;
  dateSource: string;
  name: string;
  email: string;
  phone: string;
  recruiterName: string;
  cvUrl: string;
  status: 'new' | 'screening' | 'shortlisted' | 'interview' | 'rejected' | 'hired';
  appliedDate: Date;
  source: 'job-board' | 'referral' | 'direct' | 'linkedin' | 'recruiter-upload';
}

export function CandidatesList({ user }: AdminCandidatesListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRecruiter, setFilterRecruiter] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterSource, setFilterSource] = useState('all');
  const [filterDateRange, setFilterDateRange] = useState('all');
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch candidates
  useEffect(() => {
    const fetchCandidates = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`http://localhost:5000/api/candidates/company/${user.companyId}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.ok) {
          const data = await response.json();
          setCandidates(data.candidates.map((c: any) => ({
            id: c.id,
            dateSource: new Date(c.uploadedAt).toISOString().split('T')[0],
            name: c.name,
            email: c.email,
            phone: c.phone,
            recruiterName: c.recruiterName || 'Unknown',
            cvUrl: c.cvUrl,
            status: c.status as Candidate['status'],
            appliedDate: new Date(c.uploadedAt),
            source: c.source as Candidate['source']
          })));
        } else {
          setError('Failed to fetch candidates');
        }
      } catch (err: any) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCandidates();
  }, [user.companyId]);

  // Get unique recruiters and sources
  const uniqueRecruiters = Array.from(new Set(candidates.map(c => c.recruiterName)));
  const uniqueSources = Array.from(new Set(candidates.map(c => c.source)));

  // Filter candidates
  const filteredCandidates = candidates.filter(candidate => {
    const matchesSearch = 
      candidate.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      candidate.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      candidate.phone.includes(searchTerm);
    
    const matchesRecruiter = filterRecruiter === 'all' || candidate.recruiterName === filterRecruiter;
    const matchesStatus = filterStatus === 'all' || candidate.status === filterStatus;
    const matchesSource = filterSource === 'all' || candidate.source === filterSource;
    
    let matchesDateRange = true;
    if (filterDateRange !== 'all') {
      const now = new Date();
      const candidateDate = new Date(candidate.appliedDate);
      const daysDiff = Math.floor((now.getTime() - candidateDate.getTime()) / (1000 * 60 * 60 * 24));
      
      switch (filterDateRange) {
        case 'today':
          matchesDateRange = daysDiff === 0;
          break;
        case 'week':
          matchesDateRange = daysDiff <= 7;
          break;
        case 'month':
          matchesDateRange = daysDiff <= 30;
          break;
      }
    }
    
    return matchesSearch && matchesRecruiter && matchesStatus && matchesSource && matchesDateRange;
  });

  // Status badge styles
  const getStatusBadge = (status: Candidate['status']) => {
    const styles = {
      new: 'bg-blue-100 text-blue-700',
      screening: 'bg-yellow-100 text-yellow-700',
      shortlisted: 'bg-purple-100 text-purple-700',
      interview: 'bg-indigo-100 text-indigo-700',
      rejected: 'bg-red-100 text-red-700',
      hired: 'bg-green-100 text-green-700'
    };
    
    const labels = {
      new: 'New',
      screening: 'Screening',
      shortlisted: 'Shortlisted',
      interview: 'Interview',
      rejected: 'Rejected',
      hired: 'Hired'
    };
    
    return (
      <span className={`px-3 py-1 rounded-full text-sm ${styles[status]}`}>
        {labels[status]}
      </span>
    );
  };

  // Source labels
  const getSourceLabel = (source: Candidate['source']) => {
    const labels = {
      'job-board': 'Job Board',
      'referral': 'Referral',
      'direct': 'Direct Apply',
      'linkedin': 'LinkedIn',
      'recruiter-upload': 'Recruiter Upload'
    };
    return labels[source];
  };

  // View CV
  const handleViewCV = (cvUrl: string, candidateName: string) => {
    console.log(`Viewing CV for ${candidateName}: ${cvUrl}`);
    // In a real app, this would open a CV viewer or download the file
    alert(`Viewing CV for ${candidateName}`);
  };

  // Download CV
  const handleDownloadCV = (cvUrl: string, candidateName: string) => {
    console.log(`Downloading CV for ${candidateName}: ${cvUrl}`);
    // In a real app, this would trigger a download
    alert(`Downloading CV for ${candidateName}`);
  };

  // Active filters count
  const activeFiltersCount = [
    filterRecruiter !== 'all',
    filterStatus !== 'all',
    filterSource !== 'all',
    filterDateRange !== 'all'
  ].filter(Boolean).length;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <Loader className="w-12 h-12 text-indigo-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading candidates...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-red-700">
        <p>Failed to load candidates: {error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h3 className="text-gray-800 mb-2">All Candidates</h3>
        <p className="text-gray-600">View and manage all candidates across the system</p>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
        {/* Search Bar */}
        <div className="flex gap-4 items-center">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, email, or phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
          <div className="flex items-center gap-2 text-gray-600">
            <Filter className="w-5 h-5" />
            <span className="text-sm">
              {activeFiltersCount > 0 ? `${activeFiltersCount} active` : 'Filters'}
            </span>
          </div>
        </div>

        {/* Filter Dropdowns */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Recruiter Filter */}
          <div className="flex flex-col gap-2">
            <label className="text-gray-600 text-sm">Recruiter</label>
            <select
              value={filterRecruiter}
              onChange={(e) => setFilterRecruiter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white text-gray-700"
            >
              <option value="all">All Recruiters ({candidates.length})</option>
              {uniqueRecruiters.map((recruiter) => (
                <option key={recruiter} value={recruiter}>
                  {recruiter} ({candidates.filter(c => c.recruiterName === recruiter).length})
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="flex flex-col gap-2">
            <label className="text-gray-600 text-sm">Status</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white text-gray-700"
            >
              <option value="all">All Statuses ({candidates.length})</option>
              <option value="new">New ({candidates.filter(c => c.status === 'new').length})</option>
              <option value="screening">Screening ({candidates.filter(c => c.status === 'screening').length})</option>
              <option value="shortlisted">Shortlisted ({candidates.filter(c => c.status === 'shortlisted').length})</option>
              <option value="interview">Interview ({candidates.filter(c => c.status === 'interview').length})</option>
              <option value="rejected">Rejected ({candidates.filter(c => c.status === 'rejected').length})</option>
              <option value="hired">Hired ({candidates.filter(c => c.status === 'hired').length})</option>
            </select>
          </div>

          {/* Source Filter */}
          <div className="flex flex-col gap-2">
            <label className="text-gray-600 text-sm">Source</label>
            <select
              value={filterSource}
              onChange={(e) => setFilterSource(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white text-gray-700"
            >
              <option value="all">All Sources ({candidates.length})</option>
              {uniqueSources.map((source) => (
                <option key={source} value={source}>
                  {getSourceLabel(source)} ({candidates.filter(c => c.source === source).length})
                </option>
              ))}
            </select>
          </div>

          {/* Date Range Filter */}
          <div className="flex flex-col gap-2">
            <label className="text-gray-600 text-sm">Date Range</label>
            <select
              value={filterDateRange}
              onChange={(e) => setFilterDateRange(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white text-gray-700"
            >
              <option value="all">All Time</option>
              <option value="today">Today</option>
              <option value="week">Last 7 Days</option>
              <option value="month">Last 30 Days</option>
            </select>
          </div>
        </div>

        {/* Active Filters */}
        {activeFiltersCount > 0 && (
          <div className="flex items-center gap-2 flex-wrap pt-2 border-t border-gray-200">
            <span className="text-gray-600 text-sm">Active filters:</span>
            {filterRecruiter !== 'all' && (
              <span className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm flex items-center gap-2">
                Recruiter: {filterRecruiter}
                <button
                  onClick={() => setFilterRecruiter('all')}
                  className="hover:text-indigo-900"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {filterStatus !== 'all' && (
              <span className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm flex items-center gap-2">
                Status: {filterStatus}
                <button
                  onClick={() => setFilterStatus('all')}
                  className="hover:text-indigo-900"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {filterSource !== 'all' && (
              <span className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm flex items-center gap-2">
                Source: {getSourceLabel(filterSource as Candidate['source'])}
                <button
                  onClick={() => setFilterSource('all')}
                  className="hover:text-indigo-900"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {filterDateRange !== 'all' && (
              <span className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm flex items-center gap-2">
                Date: {filterDateRange}
                <button
                  onClick={() => setFilterDateRange('all')}
                  className="hover:text-indigo-900"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            <button
              onClick={() => {
                setFilterRecruiter('all');
                setFilterStatus('all');
                setFilterSource('all');
                setFilterDateRange('all');
              }}
              className="px-3 py-1 text-indigo-600 hover:text-indigo-800 text-sm"
            >
              Clear all
            </button>
          </div>
        )}
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between">
        <p className="text-gray-600">
          Showing <span className="text-gray-800">{filteredCandidates.length}</span> of{' '}
          <span className="text-gray-800">{candidates.length}</span> candidates
        </p>
      </div>

      {/* Candidates Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-gray-600 text-sm">No.</th>
                <th className="px-6 py-3 text-left text-gray-600 text-sm">Date</th>
                <th className="px-6 py-3 text-left text-gray-600 text-sm">Source</th>
                <th className="px-6 py-3 text-left text-gray-600 text-sm">Candidate Name</th>
                <th className="px-6 py-3 text-left text-gray-600 text-sm">Mail ID</th>
                <th className="px-6 py-3 text-left text-gray-600 text-sm">Phone Number</th>
                <th className="px-6 py-3 text-left text-gray-600 text-sm">Recruiter Name</th>
                <th className="px-6 py-3 text-left text-gray-600 text-sm">CV Attachment</th>
                <th className="px-6 py-3 text-left text-gray-600 text-sm">View CV</th>
                <th className="px-6 py-3 text-left text-gray-600 text-sm">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredCandidates.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-6 py-8 text-center text-gray-500">
                    No candidates found matching your filters
                  </td>
                </tr>
              ) : (
                filteredCandidates.map((candidate, index) => (
                  <tr key={candidate.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-gray-700">{index + 1}</td>
                    <td className="px-6 py-4 text-gray-700 whitespace-nowrap">
                      {new Date(candidate.dateSource).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </td>
                    <td className="px-6 py-4 text-gray-700 whitespace-nowrap">
                      {getSourceLabel(candidate.source)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center">
                          {candidate.name.charAt(0)}
                        </div>
                        <span className="text-gray-800">{candidate.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-700">{candidate.email}</td>
                    <td className="px-6 py-4 text-gray-700 whitespace-nowrap">{candidate.phone}</td>
                    <td className="px-6 py-4 text-gray-700">{candidate.recruiterName}</td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleDownloadCV(candidate.cvUrl, candidate.name)}
                        className="flex items-center gap-2 text-indigo-600 hover:text-indigo-800"
                      >
                        <FileText className="w-4 h-4" />
                        <Download className="w-4 h-4" />
                      </button>
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleViewCV(candidate.cvUrl, candidate.name)}
                        className="flex items-center gap-2 px-3 py-1 bg-indigo-100 text-indigo-700 rounded-lg hover:bg-indigo-200 transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                        View
                      </button>
                    </td>
                    <td className="px-6 py-4">{getStatusBadge(candidate.status)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}