import { useState, useEffect } from 'react';
import { User, Job } from '../../App';
import { Plus, Eye, Edit, ToggleLeft, ToggleRight, MapPin, Briefcase, Loader } from 'lucide-react';
import { CreateJob } from './CreateJob';
import { ViewJob } from './ViewJob';
import { EditJob } from './EditJob';

interface JobBoardProps {
  user: User;
  canManage: boolean;
}

export function JobBoard({ user, canManage }: JobBoardProps) {
  const [showCreateJob, setShowCreateJob] = useState(false);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [editingJob, setEditingJob] = useState<Job | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch jobs
  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`http://localhost:5000/api/jobs/company/${user.companyId}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.ok) {
          const data = await response.json();
          setJobs(data.jobs.map((j: any) => ({
            id: j.id,
            title: j.title,
            description: j.description,
            requirements: j.requirements,
            location: j.location,
            experience: j.experience,
            companyId: j.companyId,
            enabled: j.enabled,
            createdAt: new Date(j.createdAt),
            createdBy: j.createdBy
          })));
        } else {
          setError('Failed to fetch jobs');
        }
      } catch (err: any) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchJobs();
  }, [user.companyId]);

  const handleCreateJob = async (jobData: Omit<Job, 'id' | 'createdAt' | 'createdBy' | 'companyId'>) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/jobs/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          ...jobData,
          companyId: user.companyId
        })
      });

      if (response.ok) {
        const data = await response.json();
        const newJob: Job = {
          id: data.job.id,
          ...jobData,
          createdAt: new Date(data.job.createdAt),
          createdBy: user.id,
          companyId: user.companyId
        };
        setJobs([newJob, ...jobs]);
        setShowCreateJob(false);
      } else {
        setError('Failed to create job');
      }
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleUpdateJob = async (updatedJob: Job) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/jobs/${updatedJob.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title: updatedJob.title,
          description: updatedJob.description,
          requirements: updatedJob.requirements,
          location: updatedJob.location,
          experience: updatedJob.experience
        })
      });

      if (response.ok) {
        setJobs(jobs.map(job => job.id === updatedJob.id ? updatedJob : job));
        setEditingJob(null);
      } else {
        setError('Failed to update job');
      }
    } catch (err: any) {
      setError(err.message);
    }
  };

  const toggleJobStatus = async (jobId: string) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/jobs/${jobId}/toggle`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        setJobs(jobs.map(job => 
          job.id === jobId ? { ...job, enabled: !job.enabled } : job
        ));
      } else {
        setError('Failed to toggle job status');
      }
    } catch (err: any) {
      setError(err.message);
    }
  };

  if (showCreateJob) {
    return <CreateJob onBack={() => setShowCreateJob(false)} onCreate={handleCreateJob} />;
  }

  if (editingJob) {
    return <EditJob job={editingJob} onBack={() => setEditingJob(null)} onUpdate={handleUpdateJob} />;
  }

  if (selectedJob) {
    return <ViewJob job={selectedJob} onBack={() => setSelectedJob(null)} user={user} />;
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <Loader className="w-12 h-12 text-indigo-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading jobs...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-red-700">
        <p>Failed to load jobs: {error}</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-gray-800 mb-2">Job Openings</h3>
          <p className="text-gray-600">
            {canManage ? 'Create and manage job postings' : 'View available job openings'}
          </p>
        </div>
        {canManage && (
          <button
            onClick={() => setShowCreateJob(true)}
            className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
          >
            <Plus className="w-5 h-5" />
            Create Job
          </button>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <p className="text-gray-600 mb-1">Total Jobs</p>
          <p className="text-indigo-600">{jobs.length}</p>
        </div>
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <p className="text-gray-600 mb-1">Active Jobs</p>
          <p className="text-green-600">{jobs.filter(j => j.enabled).length}</p>
        </div>
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <p className="text-gray-600 mb-1">Inactive Jobs</p>
          <p className="text-gray-600">{jobs.filter(j => !j.enabled).length}</p>
        </div>
      </div>

      {/* Jobs List */}
      <div className="space-y-4">
        {jobs.map((job) => (
          <div
            key={job.id}
            className={`bg-white rounded-lg border ${
              job.enabled ? 'border-gray-200' : 'border-gray-300 bg-gray-50'
            } p-6 hover:shadow-md transition-shadow`}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h4 className="text-gray-800">{job.title}</h4>
                  <span className={`px-3 py-1 rounded-full text-sm ${
                    job.enabled 
                      ? 'bg-green-100 text-green-700' 
                      : 'bg-gray-200 text-gray-700'
                  }`}>
                    {job.enabled ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-4 text-gray-600 mb-3">
                  <div className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    {job.location}
                  </div>
                  <div className="flex items-center gap-1">
                    <Briefcase className="w-4 h-4" />
                    {job.experience}
                  </div>
                  <div>
                    Posted {job.createdAt.toLocaleDateString()}
                  </div>
                </div>
                <p className="text-gray-600 line-clamp-2">{job.description}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setSelectedJob(job)}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                <Eye className="w-4 h-4" />
                View Details
              </button>
              
              {canManage && (
                <>
                  <button 
                    onClick={() => setEditingJob(job)}
                    className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    <Edit className="w-4 h-4" />
                    Edit
                  </button>
                  <button
                    onClick={() => toggleJobStatus(job.id)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                      job.enabled
                        ? 'bg-orange-100 text-orange-700 hover:bg-orange-200'
                        : 'bg-green-100 text-green-700 hover:bg-green-200'
                    }`}
                  >
                    {job.enabled ? (
                      <>
                        <ToggleRight className="w-4 h-4" />
                        Disable
                      </>
                    ) : (
                      <>
                        <ToggleLeft className="w-4 h-4" />
                        Enable
                      </>
                    )}
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}