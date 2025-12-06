import { useState, useEffect } from 'react';
import { User } from '../../App';
import {
  FileText,
  Download,
  Filter,
  Mail,
  Phone,
  MessageSquare,
  Eye,
  X,
  Loader,
  Search,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight
} from 'lucide-react';

interface RecruiterCandidate {
  id: string;
  name: string;
  email: string;
  phone: string;
  experience: string;
  skills: string[];
  jobId: string;
  recruiterName: string;
  uploadedAt: Date;
  status: 'pending' | 'shortlisted' | 'rejected' | 'later' | 'interview' | 'hired';
  cvUrl: string;
  relevancyScore: number;
}

interface CandidatesTableProps {
  user: User;
}

type SortField = 'uploadedAt' | 'status' | 'name';
type SortDirection = 'asc' | 'desc';

export function CandidatesTable({ user }: CandidatesTableProps) {
  const [candidates, setCandidates] = useState<RecruiterCandidate[]>([]);
  const [filteredCandidates, setFilteredCandidates] = useState<RecruiterCandidate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const [filterStatus, setFilterStatus] = useState<'all' | RecruiterCandidate['status']>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFeedback, setSelectedFeedback] = useState<RecruiterCandidate | null>(null);
  const [selectedCV, setSelectedCV] = useState<RecruiterCandidate | null>(null);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Sorting
  const [sortField, setSortField] = useState<SortField>('uploadedAt');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

  // Fetch candidates on mount
  useEffect(() => {
    const fetchCandidates = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(
          `http://localhost:5000/api/candidates/recruiter/${user.companyId}`,
          {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          }
        );

        if (response.ok) {
          const data = await response.json();
          setCandidates(
            data.candidates.map((c: any) => ({
              id: c.id,
              name: c.name,
              email: c.email,
              phone: c.phone,
              experience: c.experience,
              skills: c.skills || [],
              jobId: c.jobId,
              recruiterName: c.recruiterName,
              uploadedAt: new Date(c.uploadedAt),
              status: c.status,
              cvUrl: c.cvUrl,
              relevancyScore: c.relevancyScore || 0
            }))
          );
        } else {
          setError('Failed to fetch candidates');
        }
      } catch (err) {
        console.error('Failed to fetch candidates:', err);
        setError('Error loading candidates');
      } finally {
        setIsLoading(false);
      }
    };

    fetchCandidates();
  }, [user.companyId]);

  // Filter and sort candidates
  useEffect(() => {
    let result = [...candidates];

    // Filter by status
    if (filterStatus !== 'all') {
      result = result.filter((c) => c.status === filterStatus);
    }

    // Filter by search term
    if (searchTerm) {
      result = result.filter(
        (c) =>
          c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
          c.skills.some((s) => s.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Sort
    result.sort((a, b) => {
      let compareA: any = a[sortField];
      let compareB: any = b[sortField];

      if (sortField === 'uploadedAt') {
        compareA = new Date(compareA).getTime();
        compareB = new Date(compareB).getTime();
      } else if (typeof compareA === 'string') {
        compareA = compareA.toLowerCase();
        compareB = (compareB as string).toLowerCase();
      }

      if (sortDirection === 'asc') {
        return compareA > compareB ? 1 : -1;
      } else {
        return compareA < compareB ? 1 : -1;
      }
    });

    setFilteredCandidates(result);
    setCurrentPage(1);
  }, [candidates, filterStatus, searchTerm, sortField, sortDirection]);

  // Pagination
  const totalPages = Math.ceil(filteredCandidates.length / itemsPerPage);
  const startIdx = (currentPage - 1) * itemsPerPage;
  const paginatedCandidates = filteredCandidates.slice(startIdx, startIdx + itemsPerPage);

  const getStatusBadge = (status: RecruiterCandidate['status']) => {
    const styles: Record<string, string> = {
      pending: 'bg-yellow-100 text-yellow-700',
      shortlisted: 'bg-green-100 text-green-700',
      interview: 'bg-blue-100 text-blue-700',
      hired: 'bg-purple-100 text-purple-700',
      rejected: 'bg-red-100 text-red-700',
      later: 'bg-gray-100 text-gray-700'
    };
    const labels: Record<string, string> = {
      pending: 'Pending',
      shortlisted: 'Shortlisted',
      interview: 'Interview',
      hired: 'Hired',
      rejected: 'Rejected',
      later: 'Later'
    };

    return (
      <span className={`px-3 py-1 rounded-full text-sm ${styles[status] || styles.pending}`}>
        {labels[status] || status}
      </span>
    );
  };

  const statusCounts = {
    pending: candidates.filter((c) => c.status === 'pending').length,
    shortlisted: candidates.filter((c) => c.status === 'shortlisted').length,
    interview: candidates.filter((c) => c.status === 'interview').length,
    hired: candidates.filter((c) => c.status === 'hired').length,
    rejected: candidates.filter((c) => c.status === 'rejected').length,
    later: candidates.filter((c) => c.status === 'later').length
  };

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
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Status Overview */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
        {[
          { status: 'pending', label: 'Pending', color: 'yellow' },
          { status: 'shortlisted', label: 'Shortlisted', color: 'green' },
          { status: 'interview', label: 'Interview', color: 'blue' },
          { status: 'hired', label: 'Hired', color: 'purple' },
          { status: 'rejected', label: 'Rejected', color: 'red' },
          { status: 'later', label: 'Later', color: 'gray' }
        ].map((item) => (
          <button
            key={item.status}
            onClick={() =>
              setFilterStatus(
                filterStatus === (item.status as any) ? 'all' : (item.status as any)
              )
            }
            className={`p-2 rounded-lg text-sm font-medium transition-colors ${
              filterStatus === item.status
                ? `bg-${item.color}-100 text-${item.color}-700 border-2 border-${item.color}-300`
                : `bg-gray-100 text-gray-700 hover:bg-gray-200`
            }`}
          >
            <div className="font-bold">{statusCounts[item.status as keyof typeof statusCounts]}</div>
            <div className="text-xs">{item.label}</div>
          </button>
        ))}
      </div>

      {/* Search and Filter */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="flex items-center gap-3">
          <Search className="w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name, email, or skills..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
          {(searchTerm || filterStatus !== 'all') && (
            <button
              onClick={() => {
                setSearchTerm('');
                setFilterStatus('all');
              }}
              className="text-gray-500 hover:text-gray-700"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Candidates Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left font-medium text-gray-700">Name</th>
                <th className="px-6 py-3 text-left font-medium text-gray-700">Email</th>
                <th className="px-6 py-3 text-left font-medium text-gray-700">Phone</th>
                <th className="px-6 py-3 text-left font-medium text-gray-700">Experience</th>
                <th
                  className="px-6 py-3 text-left font-medium text-gray-700 cursor-pointer hover:bg-gray-100"
                  onClick={() => {
                    if (sortField === 'uploadedAt') {
                      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
                    } else {
                      setSortField('uploadedAt');
                      setSortDirection('desc');
                    }
                  }}
                >
                  Date Uploaded
                </th>
                <th
                  className="px-6 py-3 text-left font-medium text-gray-700 cursor-pointer hover:bg-gray-100"
                  onClick={() => {
                    if (sortField === 'status') {
                      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
                    } else {
                      setSortField('status');
                      setSortDirection('asc');
                    }
                  }}
                >
                  Status
                </th>
                <th className="px-6 py-3 text-left font-medium text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {paginatedCandidates.length > 0 ? (
                paginatedCandidates.map((candidate) => (
                  <tr key={candidate.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-gray-800 font-medium">{candidate.name}</td>
                    <td className="px-6 py-4 text-gray-600">{candidate.email}</td>
                    <td className="px-6 py-4 text-gray-600">{candidate.phone}</td>
                    <td className="px-6 py-4 text-gray-600">{candidate.experience}</td>
                    <td className="px-6 py-4 text-gray-600">
                      {new Date(candidate.uploadedAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">{getStatusBadge(candidate.status)}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {candidate.cvUrl && (
                          <button
                            onClick={() => setSelectedCV(candidate)}
                            className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                            title="View CV"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        )}
                        <a
                          href={`mailto:${candidate.email}`}
                          className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                          title="Email"
                        >
                          <Mail className="w-4 h-4" />
                        </a>
                        <a
                          href={`tel:${candidate.phone}`}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Call"
                        >
                          <Phone className="w-4 h-4" />
                        </a>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                    No candidates found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="bg-gray-50 border-t border-gray-200 px-6 py-4 flex items-center justify-between">
          <div className="text-sm text-gray-600">
            Showing {startIdx + 1} to {Math.min(startIdx + itemsPerPage, filteredCandidates.length)} of{' '}
            {filteredCandidates.length}
          </div>
          <div className="flex items-center gap-2">
            <select
              value={itemsPerPage}
              onChange={(e) => {
                setItemsPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="px-3 py-1 border border-gray-300 rounded-lg text-sm"
            >
              <option value="5">5 per page</option>
              <option value="10">10 per page</option>
              <option value="20">20 per page</option>
              <option value="50">50 per page</option>
            </select>
            <button
              onClick={() => setCurrentPage(1)}
              disabled={currentPage === 1}
              className="p-1 hover:bg-gray-200 disabled:opacity-50 rounded-lg"
            >
              <ChevronsLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="p-1 hover:bg-gray-200 disabled:opacity-50 rounded-lg"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-sm">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              className="p-1 hover:bg-gray-200 disabled:opacity-50 rounded-lg"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => setCurrentPage(totalPages)}
              disabled={currentPage === totalPages}
              className="p-1 hover:bg-gray-200 disabled:opacity-50 rounded-lg"
            >
              <ChevronsRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* CV Modal */}
      {selectedCV && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-96 overflow-auto">
            <div className="sticky top-0 bg-gray-50 border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <h3 className="text-gray-800 font-medium">CV - {selectedCV.name}</h3>
              <button
                onClick={() => setSelectedCV(null)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6">
              <p className="text-gray-600 mb-4">CV file: {selectedCV.cvUrl || 'Not available'}</p>
              {selectedCV.cvUrl && (
                <a
                  href={selectedCV.cvUrl}
                  download
                  className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                >
                  <Download className="w-4 h-4" />
                  Download CV
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
