import { useState, useEffect, useCallback } from 'react';
import { User } from '../../App';
import { Upload, X, FileText, Loader } from 'lucide-react';
import { DuplicateDetectionModal } from './DuplicateDetectionModal';
import { EditableCandidateForm } from './EditableCandidateForm';
import { parseCandidateFromPDF, parseCandidateFromDOC } from '../../utils/pdfExtractor';

interface ParsedCandidate {
    name: string;
    email: string;
    phone: string;
    skills: string[];
    experience: string;
    fileName: string;
    uploadedAt: Date;
}

interface Job {
    id: string;
    title: string;
}

interface DuplicateCheck {
    candidate: ParsedCandidate;
    existingCandidate: any;
}

interface UploadCandidateProps {
    user: User;
}

export function UploadCandidate({ user }: UploadCandidateProps) {
    const [selectedJob, setSelectedJob] = useState('');
    const [dragActive, setDragActive] = useState(false);
    const [uploadedCandidates, setUploadedCandidates] = useState<ParsedCandidate[]>([]);
    const [duplicateCheck, setDuplicateCheck] = useState<DuplicateCheck | null>(null);
    const [pendingFile, setPendingFile] = useState<{ parsed: any; fileName: string } | null>(null);
    const [jobs, setJobs] = useState<Job[]>([]);
    const [loadingJobs, setLoadingJobs] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    const [errorMessage, setErrorMessage] = useState('');

    // Fetch jobs on mount
    useEffect(() => {
        const fetchJobs = async () => {
            try {
                const token = localStorage.getItem('token');
                const response = await fetch(
                    `http://localhost:5000/api/jobs/company/${user.companyId}`,
                    {
                        headers: {
                            'Authorization': `Bearer ${token}`
                        }
                    }
                );

                if (response.ok) {
                    const data = await response.json();
                    setJobs(data.jobs);
                    if (data.jobs.length > 0) {
                        setSelectedJob(data.jobs[0].id);
                    }
                }
            } catch (err) {
                console.error('Failed to fetch jobs:', err);
            } finally {
                setLoadingJobs(false);
            }
        };

        fetchJobs();
    }, [user.companyId]);

    // Check for duplicate candidates
    const checkForDuplicate = useCallback(
        async (candidate: Omit<ParsedCandidate, 'fileName' | 'uploadedAt'>) => {
            try {
                const token = localStorage.getItem('token');
                const response = await fetch('http://localhost:5000/api/candidates/check-duplicate', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        email: candidate.email,
                        phone: candidate.phone,
                        companyId: user.companyId
                    })
                });

                if (response.ok) {
                    const data = await response.json();
                    return data.isDuplicate ? data.existingCandidate : null;
                }
            } catch (err) {
                console.error('Failed to check duplicate:', err);
            }
            return null;
        },
        [user.companyId]
    );

    // Parse CV file and extract candidate information
    const parseCV = async (file: File): Promise<Omit<ParsedCandidate, 'fileName' | 'uploadedAt'>> => {
        try {
            if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
                return await parseCandidateFromPDF(file);
            } else if (file.name.endsWith('.docx') || file.name.endsWith('.doc')) {
                return await parseCandidateFromDOC(file);
            } else {
                throw new Error('Unsupported file format');
            }
        } catch (error) {
            console.error('Error parsing file:', error);
            // Return fallback data if parsing fails
            return {
                name: `Candidate from ${file.name}`,
                email: `candidate${Date.now()}@example.com`,
                phone: `+1 (555) ${Math.floor(Math.random() * 1000)}-${Math.floor(Math.random() * 10000)}`,
                skills: ['Unable to extract - please fill manually'],
                experience: 'Please fill from resume'
            };
        }
    };

    const handleDrag = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true);
        } else if (e.type === 'dragleave') {
            setDragActive(false);
        }
    }, []);

    const handleDrop = useCallback(
        async (e: React.DragEvent) => {
            e.preventDefault();
            e.stopPropagation();
            setDragActive(false);

            if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                handleFiles(e.dataTransfer.files);
            }
        },
        []
    );

    const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            handleFiles(e.target.files);
        }
    };

    const handleFiles = async (files: FileList) => {
        Array.from(files).forEach(async (file) => {
            if (
                file.type === 'application/pdf' ||
                file.name.endsWith('.pdf') ||
                file.name.endsWith('.doc') ||
                file.name.endsWith('.docx')
            ) {
                try {
                    const parsed = await parseCV(file);
                    const duplicate = await checkForDuplicate(parsed);

                    if (duplicate) {
                        const newCandidate: ParsedCandidate = {
                            ...parsed,
                            fileName: file.name,
                            uploadedAt: new Date()
                        };
                        setDuplicateCheck({
                            candidate: newCandidate,
                            existingCandidate: duplicate
                        });
                        setPendingFile({ parsed: newCandidate, fileName: file.name });
                    } else {
                        const newCandidate: ParsedCandidate = {
                            ...parsed,
                            fileName: file.name,
                            uploadedAt: new Date()
                        };
                        setUploadedCandidates([...uploadedCandidates, newCandidate]);
                    }
                } catch (error) {
                    console.error('Error processing file:', error);
                    setErrorMessage(`Failed to process ${file.name}`);
                }
            }
        });
    };

    const handleAcceptDuplicate = () => {
        if (pendingFile) {
            setUploadedCandidates([...uploadedCandidates, pendingFile.parsed as ParsedCandidate]);
        }
        setDuplicateCheck(null);
        setPendingFile(null);
    };

    const handleRejectDuplicate = () => {
        setDuplicateCheck(null);
        setPendingFile(null);
    };

    const removeCandidateFromList = (index: number) => {
        setUploadedCandidates(uploadedCandidates.filter((_, i) => i !== index));
    };

    const updateCandidate = (index: number, updated: ParsedCandidate) => {
        const newCandidates = [...uploadedCandidates];
        newCandidates[index] = updated;
        setUploadedCandidates(newCandidates);
    };

    const handleSubmit = async () => {
        if (!selectedJob) {
            setErrorMessage('Please select a job opening');
            return;
        }

        if (uploadedCandidates.length === 0) {
            setErrorMessage('Please add at least one candidate');
            return;
        }

        setIsSubmitting(true);
        setErrorMessage('');
        setSuccessMessage('');

        try {
            const token = localStorage.getItem('token');
            let successCount = 0;
            let failureCount = 0;

            for (const candidate of uploadedCandidates) {
                try {
                    const response = await fetch(
                        `http://localhost:5000/api/candidates/company/${user.companyId}`,
                        {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json',
                                'Authorization': `Bearer ${token}`
                            },
                            body: JSON.stringify({
                                name: candidate.name,
                                email: candidate.email,
                                phone: candidate.phone,
                                skills: candidate.skills,
                                experience: candidate.experience,
                                jobId: selectedJob,
                                cvUrl: '',
                                relevancyScore: 0
                            })
                        }
                    );

                    if (response.ok) {
                        successCount++;
                    } else {
                        failureCount++;
                    }
                } catch (err) {
                    failureCount++;
                }
            }

            if (successCount > 0) {
                setSuccessMessage(
                    `Successfully uploaded ${successCount} candidate${successCount !== 1 ? 's' : ''}`
                );
                setUploadedCandidates([]);
                setTimeout(() => setSuccessMessage(''), 3000);
            }

            if (failureCount > 0) {
                setErrorMessage(`Failed to upload ${failureCount} candidate${failureCount !== 1 ? 's' : ''}`);
            }
        } catch (err) {
            setErrorMessage('Failed to submit candidates');
            console.error('Error submitting candidates:', err);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="space-y-6">
            {/* Duplicate Detection Modal */}
            {duplicateCheck && (
                <DuplicateDetectionModal
                    newCandidate={duplicateCheck.candidate}
                    existingCandidate={duplicateCheck.existingCandidate}
                    onAccept={handleAcceptDuplicate}
                    onReject={handleRejectDuplicate}
                />
            )}

            {/* Messages */}
            {successMessage && (
                <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg">
                    {successMessage}
                </div>
            )}

            {errorMessage && (
                <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg">
                    {errorMessage}
                </div>
            )}

            {/* Job Selection */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h3 className="text-gray-800 mb-4">Select Job Opening</h3>
                {loadingJobs ? (
                    <div className="flex items-center gap-2">
                        <Loader className="w-4 h-4 animate-spin" />
                        <p>Loading jobs...</p>
                    </div>
                ) : jobs.length > 0 ? (
                    <select
                        value={selectedJob}
                        onChange={(e) => setSelectedJob(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    >
                        <option value="">Select a job...</option>
                        {jobs.map((job) => (
                            <option key={job.id} value={job.id}>
                                {job.title}
                            </option>
                        ))}
                    </select>
                ) : (
                    <p className="text-gray-600">No jobs available. Admin needs to create jobs first.</p>
                )}
            </div>

            {/* Upload Area */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h3 className="text-gray-800 mb-4">Upload Candidate CVs</h3>

                <div
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                    className={`border-2 border-dashed rounded-lg p-8 transition-colors ${dragActive ? 'border-indigo-500 bg-indigo-50' : 'border-gray-300 hover:border-gray-400'
                        }`}
                >
                    <div className="text-center">
                        <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-700 mb-2">Drag and drop CV files here</p>
                        <p className="text-gray-500 text-sm mb-4">or</p>
                        <label className="inline-block">
                            <input
                                type="file"
                                multiple
                                accept=".pdf,.doc,.docx"
                                onChange={handleFileInput}
                                className="hidden"
                            />
                            <span className="px-4 py-2 bg-indigo-600 text-white rounded-lg cursor-pointer hover:bg-indigo-700">
                                Browse Files
                            </span>
                        </label>
                        <p className="text-gray-500 text-sm mt-4">Supported: PDF, DOC, DOCX</p>
                    </div>
                </div>
            </div>

            {/* Uploaded Candidates */}
            {uploadedCandidates.length > 0 && (
                <div className="bg-white rounded-lg border border-gray-200 p-6">
                    <h3 className="text-gray-800 mb-4">Extracted Candidates ({uploadedCandidates.length})</h3>
                    <div className="space-y-4">
                        {uploadedCandidates.map((candidate, index) => (
                            <EditableCandidateForm
                                key={index}
                                candidate={candidate}
                                index={index}
                                onUpdate={updateCandidate}
                                onRemove={removeCandidateFromList}
                            />
                        ))}
                    </div>

                    <button
                        onClick={handleSubmit}
                        disabled={isSubmitting || !selectedJob}
                        className="w-full mt-6 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                        {isSubmitting ? (
                            <>
                                <Loader className="w-4 h-4 animate-spin" />
                                Submitting...
                            </>
                        ) : (
                            'Submit Candidates'
                        )}
                    </button>
                </div>
            )}
        </div>
    );
}
