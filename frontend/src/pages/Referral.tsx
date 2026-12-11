import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import {
  UserPlus,
  Briefcase,
  User,
  Mail,
  Phone,
  FileText,
  Upload,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  ShieldCheck,
  ArrowRight,
  X
} from 'lucide-react';
import { publicApi } from '../services/api';
import { Job } from '../types';
import { LiveCapacityBadge } from '../components/LiveCapacityBadge';

export const Referral: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const preselectedJobId = searchParams.get('jobId') || '';

  const [jobs, setJobs] = useState<Job[]>([]);
  const [selectedJobId, setSelectedJobId] = useState<string>(preselectedJobId);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);

  // Form State
  // Referrer Info
  const [referrerName, setReferrerName] = useState('');
  const [referrerEmail, setReferrerEmail] = useState('');
  const [referrerPhone, setReferrerPhone] = useState('');
  const [relationship, setRelationship] = useState('Colleague');
  const [referrerMessage, setReferrerMessage] = useState('');

  // Candidate Info
  const [candidateName, setCandidateName] = useState('');
  const [candidateEmail, setCandidateEmail] = useState('');
  const [candidatePhone, setCandidatePhone] = useState('');
  const [candidateLocation, setCandidateLocation] = useState('');
  const [qualification, setQualification] = useState('');
  const [college, setCollege] = useState('');
  const [experience, setExperience] = useState('3');
  const [currentJobTitle, setCurrentJobTitle] = useState('');
  const [skills, setSkills] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [notes, setNotes] = useState('');

  // Resume File
  const [resumeFile, setResumeFile] = useState<File | null>(null);

  // Submission State
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const res = await publicApi.getJobs({ limit: 50 });
        if (res.data?.success) {
          setJobs(res.data.data);
          if (preselectedJobId) {
            const found = res.data.data.find((j: Job) => j._id === preselectedJobId);
            if (found) setSelectedJob(found);
          }
        }
      } catch (err) {
        console.error('Failed to fetch job list:', err);
      }
    };
    fetchJobs();
  }, [preselectedJobId]);

  const handleJobSelect = (jobId: string) => {
    setSelectedJobId(jobId);
    const found = jobs.find((j) => j._id === jobId) || null;
    setSelectedJob(found);
    setError(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const validExtensions = ['.pdf', '.doc', '.docx'];
      const fileExt = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();

      if (!validExtensions.includes(fileExt)) {
        setError('Invalid file format. Please upload a PDF, DOC, or DOCX resume.');
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        setError('Resume file exceeds 5MB limit. Please upload a smaller document.');
        return;
      }

      setResumeFile(file);
      setError(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!selectedJobId) {
      setError('Please select a target job opening.');
      return;
    }

    if (!referrerName || !referrerEmail || !referrerPhone) {
      setError('Please fill in your referrer contact information.');
      return;
    }

    if (!candidateName || !candidateEmail || !candidatePhone) {
      setError('Please enter required candidate details (Name, Email, Phone).');
      return;
    }

    if (!resumeFile) {
      setError('Please upload the candidate\'s resume document (PDF, DOC, DOCX).');
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('jobId', selectedJobId);
      formData.append('referrerName', referrerName);
      formData.append('referrerEmail', referrerEmail);
      formData.append('referrerPhone', referrerPhone);
      formData.append('relationship', relationship);
      formData.append('referrerMessage', referrerMessage);

      formData.append('candidateName', candidateName);
      formData.append('candidateEmail', candidateEmail);
      formData.append('candidatePhone', candidatePhone);
      formData.append('candidateLocation', candidateLocation);
      formData.append('qualification', qualification);
      formData.append('college', college);
      formData.append('experience', experience);
      formData.append('currentJobTitle', currentJobTitle);
      formData.append('skills', skills);
      formData.append('linkedinUrl', linkedinUrl);
      formData.append('githubUrl', githubUrl);
      formData.append('portfolioUrl', portfolioUrl);
      formData.append('notes', notes);

      formData.append('resume', resumeFile);

      const res = await publicApi.submitReferral(formData);

      if (res.data?.success) {
        const referralId = res.data.data.referralId;
        navigate(`/referral-confirmed?referralId=${referralId}`, {
          state: res.data.data
        });
      }
    } catch (err: any) {
      const msg =
        err.response?.data?.message ||
        'Failed to submit referral. Please verify the information and try again.';
      setError(msg);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Title Header */}
      <div className="text-center space-y-2">
        <span className="text-xs font-bold text-blue-600 uppercase tracking-wider bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
          Candidate Nomination
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Submit Candidate Referral
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto">
          Nominate a talented colleague or professional contact. No user login required. A verified
          Referral ID will be issued immediately upon submission.
        </p>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="p-4 rounded-xl border border-rose-300 bg-rose-50 text-rose-800 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-rose-600 mt-0.5 shrink-0" />
          <div className="flex-1 text-xs sm:text-sm font-semibold">{error}</div>
          <button onClick={() => setError(null)} className="text-rose-500 hover:text-rose-700">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Referral Submission Form */}
      <form onSubmit={handleSubmit} className="space-y-8">
        {/* STEP 1: JOB SELECTION */}
        <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-5 shadow-xs">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-sm">
              1
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Select Job Position</h2>
              <p className="text-xs text-slate-500">Choose the role you are referring this candidate for</p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Available Openings *
            </label>
            <select
              value={selectedJobId}
              onChange={(e) => handleJobSelect(e.target.value)}
              required
              className="w-full text-sm rounded-xl border border-slate-300 p-3 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">-- Select an opening --</option>
              {jobs.map((j) => (
                <option
                  key={j._id}
                  value={j._id}
                  disabled={
                    j.availabilityStatus === 'FULL' ||
                    j.availabilityStatus === 'CLOSED' ||
                    j.availabilityStatus === 'EXPIRED'
                  }
                >
                  {j.title} · {j.location} ({j.remainingSlots} slots left)
                  {j.availabilityStatus === 'FULL' ? ' [FULL]' : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Selected Job Live Capacity Callout */}
          {selectedJob && (
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h4 className="font-bold text-sm text-slate-900">{selectedJob.title}</h4>
                <p className="text-xs text-slate-500">
                  {selectedJob.companyName} · {selectedJob.department} · {selectedJob.location}
                </p>
              </div>
              <div className="flex items-center gap-3">
                {selectedJob.referralReward > 0 && (
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
                    Reward ₹{selectedJob.referralReward.toLocaleString()}
                  </span>
                )}
                <LiveCapacityBadge
                  status={selectedJob.availabilityStatus}
                  remainingSlots={selectedJob.remainingSlots}
                  totalCapacity={selectedJob.referralCapacity}
                  size="sm"
                />
              </div>
            </div>
          )}
        </section>

        {/* STEP 2: REFERRER INFORMATION */}
        <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-5 shadow-xs">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-sm">
              2
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Your Referrer Information</h2>
              <p className="text-xs text-slate-500">Enter your details so we can credit your nomination</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Your Full Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Vikram Mehta"
                value={referrerName}
                onChange={(e) => setReferrerName(e.target.value)}
                className="w-full text-xs sm:text-sm rounded-xl border border-slate-300 p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Your Email Address *</label>
              <input
                type="email"
                required
                placeholder="vikram@example.com"
                value={referrerEmail}
                onChange={(e) => setReferrerEmail(e.target.value)}
                className="w-full text-xs sm:text-sm rounded-xl border border-slate-300 p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Your Phone Number *</label>
              <input
                type="tel"
                required
                placeholder="+91 98765 43210"
                value={referrerPhone}
                onChange={(e) => setReferrerPhone(e.target.value)}
                className="w-full text-xs sm:text-sm rounded-xl border border-slate-300 p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Relationship with Candidate *
              </label>
              <select
                value={relationship}
                onChange={(e) => setRelationship(e.target.value)}
                className="w-full text-xs sm:text-sm rounded-xl border border-slate-300 p-3 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Colleague">Colleague</option>
                <option value="Former Colleague">Former Colleague</option>
                <option value="Friend">Friend</option>
                <option value="Classmate">Classmate</option>
                <option value="Professional Contact">Professional Contact</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Referrer Endorsement Message (Optional)
            </label>
            <textarea
              rows={2}
              placeholder="Why do you recommend this candidate for this role?"
              value={referrerMessage}
              onChange={(e) => setReferrerMessage(e.target.value)}
              className="w-full text-xs sm:text-sm rounded-xl border border-slate-300 p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </section>

        {/* STEP 3: CANDIDATE INFORMATION */}
        <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-5 shadow-xs">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-sm">
              3
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Candidate Information</h2>
              <p className="text-xs text-slate-500">Credentials, experience and profile details</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Candidate Full Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Rahul Kumar"
                value={candidateName}
                onChange={(e) => setCandidateName(e.target.value)}
                className="w-full text-xs sm:text-sm rounded-xl border border-slate-300 p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Candidate Email *</label>
              <input
                type="email"
                required
                placeholder="rahul@example.com"
                value={candidateEmail}
                onChange={(e) => setCandidateEmail(e.target.value)}
                className="w-full text-xs sm:text-sm rounded-xl border border-slate-300 p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Candidate Phone *</label>
              <input
                type="tel"
                required
                placeholder="+91 98111 22334"
                value={candidatePhone}
                onChange={(e) => setCandidatePhone(e.target.value)}
                className="w-full text-xs sm:text-sm rounded-xl border border-slate-300 p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Current Location</label>
              <input
                type="text"
                placeholder="e.g. Pune, Maharashtra"
                value={candidateLocation}
                onChange={(e) => setCandidateLocation(e.target.value)}
                className="w-full text-xs sm:text-sm rounded-xl border border-slate-300 p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Highest Qualification</label>
              <input
                type="text"
                placeholder="e.g. B.Tech Computer Science"
                value={qualification}
                onChange={(e) => setQualification(e.target.value)}
                className="w-full text-xs sm:text-sm rounded-xl border border-slate-300 p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">College / University</label>
              <input
                type="text"
                placeholder="e.g. IIT Bombay / NIT"
                value={college}
                onChange={(e) => setCollege(e.target.value)}
                className="w-full text-xs sm:text-sm rounded-xl border border-slate-300 p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Years of Experience</label>
              <input
                type="number"
                min="0"
                max="40"
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                className="w-full text-xs sm:text-sm rounded-xl border border-slate-300 p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Current Job Title</label>
              <input
                type="text"
                placeholder="e.g. Senior Software Engineer"
                value={currentJobTitle}
                onChange={(e) => setCurrentJobTitle(e.target.value)}
                className="w-full text-xs sm:text-sm rounded-xl border border-slate-300 p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Key Skills (comma-separated)
            </label>
            <input
              type="text"
              placeholder="Java, Spring Boot, Microservices, PostgreSQL"
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              className="w-full text-xs sm:text-sm rounded-xl border border-slate-300 p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">LinkedIn URL</label>
              <input
                type="url"
                placeholder="https://linkedin.com/in/..."
                value={linkedinUrl}
                onChange={(e) => setLinkedinUrl(e.target.value)}
                className="w-full text-xs sm:text-sm rounded-xl border border-slate-300 p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">GitHub URL</label>
              <input
                type="url"
                placeholder="https://github.com/..."
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                className="w-full text-xs sm:text-sm rounded-xl border border-slate-300 p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Portfolio URL</label>
              <input
                type="url"
                placeholder="https://..."
                value={portfolioUrl}
                onChange={(e) => setPortfolioUrl(e.target.value)}
                className="w-full text-xs sm:text-sm rounded-xl border border-slate-300 p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </section>

        {/* STEP 4: RESUME UPLOAD */}
        <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-5 shadow-xs">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-sm">
              4
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Upload Candidate Resume *</h2>
              <p className="text-xs text-slate-500">Accepted formats: PDF, DOC, DOCX (Max 5MB)</p>
            </div>
          </div>

          <div className="border-2 border-dashed border-slate-300 rounded-2xl p-6 text-center hover:border-blue-400 bg-slate-50/50 transition-colors">
            <input
              type="file"
              id="resume-upload"
              accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              onChange={handleFileChange}
              className="hidden"
            />
            <label htmlFor="resume-upload" className="cursor-pointer block space-y-2">
              <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center mx-auto">
                <Upload className="w-6 h-6" />
              </div>
              <div className="text-xs sm:text-sm font-bold text-slate-900">
                {resumeFile ? (
                  <span className="text-emerald-700 flex items-center justify-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    {resumeFile.name} ({(resumeFile.size / 1024 / 1024).toFixed(2)} MB)
                  </span>
                ) : (
                  <span>Click to browse or drag & drop resume file</span>
                )}
              </div>
              <p className="text-xs text-slate-400">PDF, Microsoft Word DOC or DOCX up to 5MB</p>
            </label>
          </div>
        </section>

        {/* SUBMIT BUTTON & POLICY */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-4">
          <div className="flex items-start gap-2 text-xs text-slate-500">
            <ShieldCheck className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
            <span>
              By submitting, you confirm that this candidate consented to having their professional
              profile shared with ReferralPro and partner hiring squads.
            </span>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-xl font-bold text-sm bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-600/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <span>Validating & Processing Referral...</span>
            ) : (
              <>
                <UserPlus className="w-4 h-4" />
                <span>Confirm & Submit Candidate Referral</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
