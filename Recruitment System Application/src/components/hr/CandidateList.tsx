import { useState } from 'react';
import { User, Candidate } from '../../App';
import { FileText, ThumbsUp, ThumbsDown, Clock, Mail, Calendar, Eye, Filter, Search, X, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { CandidateReview } from './CandidateReview';

interface CandidateListProps {
  user: User;
}

type SortField = 'experience' | 'dateUploaded' | 'status' | 'name';
type SortDirection = 'asc' | 'desc';

export function CandidateList({ user }: CandidateListProps) {
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'shortlisted' | 'rejected' | 'later'>('all');
  const [filterExperience, setFilterExperience] = useState<'all' | '0-2' | '3-5' | '6-10' | '10+'>('all');
  const [filterRecruiter, setFilterRecruiter] = useState<'all' | string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  
  const jobTitles: Record<string, string> = {
    '1': 'Senior Full Stack Developer',
    '2': 'Product Manager',
    '3': 'UI/UX Designer'
  };
  
  const recruiters: Record<string, { name: string; email: string }> = {
    '2': { name: 'Mike Wilson', email: 'mike.wilson@company.com' },
    '3': { name: 'Sarah Parker', email: 'sarah.parker@company.com' },
    '4': { name: 'James Anderson', email: 'james.anderson@company.com' }
  };
  
  const [candidates, setCandidates] = useState<Candidate[]>([
    {
      id: '1',
      name: 'John Smith',
      email: 'john.smith@email.com',
      phone: '+1 (555) 123-4567',
      skills: ['React', 'TypeScript', 'Node.js', 'AWS'],
      experience: '5 years',
      cvUrl: '/cvs/john-smith.pdf',
      jobId: '1',
      uploadedBy: '2',
      uploadedAt: new Date('2025-01-20'),
      status: 'pending',
      relevancyScore: 92
    },
    {
      id: '2',
      name: 'Sarah Johnson',
      email: 'sarah.j@email.com',
      phone: '+1 (555) 234-5678',
      skills: ['Product Management', 'Agile', 'Scrum', 'Analytics'],
      experience: '6 years',
      cvUrl: '/cvs/sarah-johnson.pdf',
      jobId: '2',
      uploadedBy: '2',
      uploadedAt: new Date('2025-01-19'),
      status: 'shortlisted',
      hrComment: 'Excellent experience in product management',
      relevancyScore: 88
    },
    {
      id: '3',
      name: 'Michael Chen',
      email: 'michael.chen@email.com',
      phone: '+1 (555) 345-6789',
      skills: ['UI/UX', 'Figma', 'Adobe XD', 'User Research'],
      experience: '4 years',
      cvUrl: '/cvs/michael-chen.pdf',
      jobId: '3',
      uploadedBy: '2',
      uploadedAt: new Date('2025-01-21'),
      status: 'pending',
      relevancyScore: 85
    },
    {
      id: '4',
      name: 'Emily Davis',
      email: 'emily.davis@email.com',
      phone: '+1 (555) 456-7890',
      skills: ['React', 'JavaScript', 'CSS', 'HTML'],
      experience: '3 years',
      cvUrl: '/cvs/emily-davis.pdf',
      jobId: '1',
      uploadedBy: '2',
      uploadedAt: new Date('2025-01-18'),
      status: 'later',
      hrComment: 'Good candidate, consider for future roles',
      relevancyScore: 78
    },
    {
      id: '5',
      name: 'Robert Wilson',
      email: 'robert.w@email.com',
      phone: '+1 (555) 567-8901',
      skills: ['Java', 'Spring', 'Microservices'],
      experience: '2 years',
      cvUrl: '/cvs/robert-wilson.pdf',
      jobId: '1',
      uploadedBy: '2',
      uploadedAt: new Date('2025-01-17'),
      status: 'rejected',
      hrComment: 'Not enough relevant experience',
      relevancyScore: 45
    },
    {
      id: '6',
      name: 'Amanda Taylor',
      email: 'amanda.t@email.com',
      phone: '+1 (555) 678-9012',
      skills: ['Python', 'Data Science', 'Machine Learning'],
      experience: '7 years',
      cvUrl: '/cvs/amanda-taylor.pdf',
      jobId: '1',
      uploadedBy: '2',
      uploadedAt: new Date('2025-01-22'),
      status: 'pending',
      relevancyScore: 90
    },
    {
      id: '7',
      name: 'David Martinez',
      email: 'david.m@email.com',
      phone: '+1 (555) 789-0123',
      skills: ['DevOps', 'AWS', 'Kubernetes'],
      experience: '8 years',
      cvUrl: '/cvs/david-martinez.pdf',
      jobId: '1',
      uploadedBy: '2',
      uploadedAt: new Date('2025-01-16'),
      status: 'shortlisted',
      hrComment: 'Strong technical background',
      relevancyScore: 94
    },
    {
      id: '8',
      name: 'Jennifer Lee',
      email: 'jennifer.l@email.com',
      phone: '+1 (555) 890-1234',
      skills: ['Angular', 'TypeScript', 'RxJS'],
      experience: '1 year',
      cvUrl: '/cvs/jennifer-lee.pdf',
      jobId: '1',
      uploadedBy: '2',
      uploadedAt: new Date('2025-01-15'),
      status: 'later',
      hrComment: 'Needs more experience',
      relevancyScore: 65
    },
    {
      id: '9',
      name: 'Christopher Brown',
      email: 'chris.b@email.com',
      phone: '+1 (555) 901-2345',
      skills: ['Architecture', 'System Design', 'Leadership'],
      experience: '12 years',
      cvUrl: '/cvs/christopher-brown.pdf',
      jobId: '1',
      uploadedBy: '2',
      uploadedAt: new Date('2025-01-23'),
      status: 'pending',
      relevancyScore: 96
    }
  ]);

  // Helper function to extract years from experience string
  const getExperienceYears = (experience: string): number => {
    const match = experience.match(/(\d+)/);
    return match ? parseInt(match[0]) : 0;
  };

  // Filter by experience range
  const filterByExperience = (candidate: Candidate): boolean => {
    if (filterExperience === 'all') return true;
    
    const years = getExperienceYears(candidate.experience);
    
    switch (filterExperience) {
      case '0-2':
        return years >= 0 && years <= 2;
      case '3-5':
        return years >= 3 && years <= 5;
      case '6-10':
        return years >= 6 && years <= 10;
      case '10+':
        return years > 10;
      default:
        return true;
    }
  };

  // Search function - searches across multiple fields
  const filterBySearch = (candidate: Candidate): boolean => {
    if (!searchTerm.trim()) return true;
    
    const searchLower = searchTerm.toLowerCase();
    
    // Search in name
    if (candidate.name.toLowerCase().includes(searchLower)) return true;
    
    // Search in email
    if (candidate.email.toLowerCase().includes(searchLower)) return true;
    
    // Search in skills
    if (candidate.skills.some(skill => skill.toLowerCase().includes(searchLower))) return true;
    
    // Search in experience
    if (candidate.experience.toLowerCase().includes(searchLower)) return true;
    
    // Search in status
    if (candidate.status.toLowerCase().includes(searchLower)) return true;
    
    // Search in job title
    if (jobTitles[candidate.jobId].toLowerCase().includes(searchLower)) return true;
    
    // Search in recruiter name
    if (recruiters[candidate.uploadedBy]?.name.toLowerCase().includes(searchLower)) return true;
    
    // Search in recruiter email
    if (recruiters[candidate.uploadedBy]?.email.toLowerCase().includes(searchLower)) return true;
    
    return false;
  };

  // Filter by recruiter
  const filterByRecruiter = (candidate: Candidate): boolean => {
    if (filterRecruiter === 'all') return true;
    return candidate.uploadedBy === filterRecruiter;
  };

  const filteredCandidates = candidates
    .filter(c => filterStatus === 'all' || c.status === filterStatus)
    .filter(filterByExperience)
    .filter(filterByRecruiter)
    .filter(filterBySearch);

  const handleUpdateStatus = (candidateId: string, status: Candidate['status'], comment: string) => {
    setCandidates(candidates.map(c => 
      c.id === candidateId ? { ...c, status, hrComment: comment } : c
    ));
    
    if (status === 'shortlisted') {
      // Email/Calendar notification handled by CandidateReview
    }
    
    setSelectedCandidate(null);
  };

  if (selectedCandidate) {
    return (
      <CandidateReview
        candidate={selectedCandidate}
        onBack={() => setSelectedCandidate(null)}
        onUpdateStatus={handleUpdateStatus}
      />
    );
  }

  // Pagination logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredCandidates.slice(indexOfFirstItem, indexOfLastItem);

  const totalPages = Math.ceil(filteredCandidates.length / itemsPerPage);

  const handlePageChange = (pageNumber: number) => {
    setCurrentPage(pageNumber);
  };

  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  return (
    <div>
      {/* Search Bar */}
      <div className="mb-4 bg-white rounded-lg border border-gray-200 p-4">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by name, email, skills, experience, status, or job title..."
            className="w-full pl-12 pr-12 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
        {searchTerm && (
          <p className="mt-2 text-gray-600 text-sm">
            Found {filteredCandidates.length} candidate{filteredCandidates.length !== 1 ? 's' : ''} matching "{searchTerm}"
          </p>
        )}
      </div>

      {/* Filters */}
      <div className="mb-6 bg-white rounded-lg border border-gray-200 p-4">
        <div className="flex items-center gap-2 mb-4">
          <Filter className="w-5 h-5 text-gray-600" />
          <h4 className="text-gray-700">Filters</h4>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="flex flex-col gap-2">
            <label className="text-gray-600 text-sm">Status</label>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setFilterStatus('all')}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  filterStatus === 'all'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                }`}
              >
                All ({candidates.length})
              </button>
              <button
                onClick={() => setFilterStatus('pending')}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  filterStatus === 'pending'
                    ? 'bg-yellow-600 text-white'
                    : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                }`}
              >
                Pending ({candidates.filter(c => c.status === 'pending').length})
              </button>
              <button
                onClick={() => setFilterStatus('shortlisted')}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  filterStatus === 'shortlisted'
                    ? 'bg-green-600 text-white'
                    : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                }`}
              >
                Shortlisted ({candidates.filter(c => c.status === 'shortlisted').length})
              </button>
              <button
                onClick={() => setFilterStatus('rejected')}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  filterStatus === 'rejected'
                    ? 'bg-red-600 text-white'
                    : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                }`}
              >
                Rejected ({candidates.filter(c => c.status === 'rejected').length})
              </button>
              <button
                onClick={() => setFilterStatus('later')}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  filterStatus === 'later'
                    ? 'bg-gray-600 text-white'
                    : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                }`}
              >
                Later ({candidates.filter(c => c.status === 'later').length})
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-gray-600 text-sm">Experience</label>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setFilterExperience('all')}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  filterExperience === 'all'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                }`}
              >
                All Experience
              </button>
              <button
                onClick={() => setFilterExperience('0-2')}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  filterExperience === '0-2'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                }`}
              >
                0-2 years
              </button>
              <button
                onClick={() => setFilterExperience('3-5')}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  filterExperience === '3-5'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                }`}
              >
                3-5 years
              </button>
              <button
                onClick={() => setFilterExperience('6-10')}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  filterExperience === '6-10'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                }`}
              >
                6-10 years
              </button>
              <button
                onClick={() => setFilterExperience('10+')}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  filterExperience === '10+'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                }`}
              >
                10+ years
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-gray-600 text-sm">Source Recruiter</label>
            <select
              value={filterRecruiter}
              onChange={(e) => {
                setFilterRecruiter(e.target.value);
                setCurrentPage(1);
              }}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white text-gray-700 min-w-[250px]"
            >
              <option value="all">All Recruiters ({candidates.length})</option>
              {Object.entries(recruiters).map(([id, recruiter]) => (
                <option key={id} value={id}>
                  {recruiter.name} ({candidates.filter(c => c.uploadedBy === id).length})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Candidates Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-gray-700 bg-gray-50">Candidate</th>
                <th className="px-6 py-3 text-left text-gray-700 bg-gray-50">Job Position</th>
                <th className="px-6 py-3 text-left text-gray-700 bg-gray-50">Source Recruiter</th>
                <th className="px-6 py-3 text-left text-gray-700 bg-gray-50">Skills</th>
                <th className="px-6 py-3 text-left text-gray-700 bg-gray-50">Experience</th>
                <th className="px-6 py-3 text-left text-gray-700 bg-gray-50">Relevancy</th>
                <th className="px-6 py-3 text-left text-gray-700 bg-gray-50">Status</th>
                <th className="px-6 py-3 text-left text-gray-700 bg-gray-50">Uploaded</th>
                <th className="px-6 py-3 text-left text-gray-700 bg-gray-50">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {currentItems
                .sort((a, b) => b.relevancyScore - a.relevancyScore)
                .map((candidate) => (
                <tr key={candidate.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div>
                      <p className="text-gray-800">{candidate.name}</p>
                      <p className="text-gray-500 text-sm">{candidate.email}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-700">{jobTitles[candidate.jobId]}</td>
                  <td className="px-6 py-4">
                    <div>
                      <p className="text-gray-800">{recruiters[candidate.uploadedBy]?.name || 'Unknown'}</p>
                      <p className="text-gray-500 text-sm">{recruiters[candidate.uploadedBy]?.email || ''}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1">
                      {candidate.skills.slice(0, 2).map((skill, i) => (
                        <span key={i} className="px-2 py-1 bg-indigo-100 text-indigo-700 rounded text-sm">
                          {skill}
                        </span>
                      ))}
                      {candidate.skills.length > 2 && (
                        <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-sm">
                          +{candidate.skills.length - 2}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-600">{candidate.experience}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-16 bg-gray-200 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full ${
                            candidate.relevancyScore >= 90 ? 'bg-green-600' :
                            candidate.relevancyScore >= 80 ? 'bg-blue-600' :
                            candidate.relevancyScore >= 70 ? 'bg-yellow-600' :
                            'bg-red-600'
                          }`}
                          style={{ width: `${candidate.relevancyScore}%` }}
                        />
                      </div>
                      <span className="text-gray-700 text-sm">{candidate.relevancyScore}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex px-3 py-1 rounded-full text-sm ${
                      candidate.status === 'shortlisted' 
                        ? 'bg-green-100 text-green-700'
                        : candidate.status === 'rejected'
                        ? 'bg-red-100 text-red-700'
                        : candidate.status === 'later'
                        ? 'bg-gray-100 text-gray-700'
                        : 'bg-yellow-100 text-yellow-700'
                    }`}>
                      {candidate.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-600 text-sm">
                    {candidate.uploadedAt.toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => setSelectedCandidate(candidate)}
                      className="flex items-center gap-2 px-3 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm"
                    >
                      <Eye className="w-4 h-4" />
                      Review
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {filteredCandidates.length > 0 && (
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-gray-600 text-sm">Show</span>
            <select
              value={itemsPerPage}
              onChange={(e) => {
                setItemsPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
            </select>
            <span className="text-gray-600 text-sm">per page</span>
          </div>

          <div className="text-gray-600 text-sm">
            Showing {indexOfFirstItem + 1} to {Math.min(indexOfLastItem, filteredCandidates.length)} of {filteredCandidates.length} candidates
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage(1)}
              disabled={currentPage === 1}
              className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              title="First page"
            >
              <ChevronsLeft className="w-5 h-5" />
            </button>
            <button
              onClick={handlePrevPage}
              disabled={currentPage === 1}
              className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              title="Previous page"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            
            <div className="flex items-center gap-1">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNum;
                if (totalPages <= 5) {
                  pageNum = i + 1;
                } else if (currentPage <= 3) {
                  pageNum = i + 1;
                } else if (currentPage >= totalPages - 2) {
                  pageNum = totalPages - 4 + i;
                } else {
                  pageNum = currentPage - 2 + i;
                }
                
                return (
                  <button
                    key={pageNum}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`px-3 py-2 border rounded-lg transition-colors ${
                      currentPage === pageNum
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>

            <button
              onClick={handleNextPage}
              disabled={currentPage === totalPages}
              className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              title="Next page"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
            <button
              onClick={() => setCurrentPage(totalPages)}
              disabled={currentPage === totalPages}
              className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              title="Last page"
            >
              <ChevronsRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}