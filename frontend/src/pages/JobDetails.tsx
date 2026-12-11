import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Briefcase,
  MapPin,
  Clock,
  Award,
  Users,
  CheckCircle2,
  Calendar,
  ArrowLeft,
  UserPlus,
  ShieldCheck,
  Share2,
  AlertCircle
} from 'lucide-react';
import { publicApi } from '../services/api';
import { Job } from '../types';
import { LiveCapacityBadge } from '../components/LiveCapacityBadge';

export const JobDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchJob = async () => {
      if (!id) return;
      setLoading(true);
      try {
        const res = await publicApi.getJobById(id);
        if (res.data?.success) {
          setJob(res.data.data);
        }
      } catch (err: any) {
        setError(err.response?.data?.message || 'Job opening not found.');
      } finally {
        setLoading(false);
      }
    };
    fetchJob();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16">
        <div className="h-64 bg-slate-200 animate-pulse rounded-3xl" />
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
        <h2 className="text-xl font-bold text-slate-900">Position Unavailable</h2>
        <p className="text-sm text-slate-600">{error || 'This job could not be located.'}</p>
        <Link
          to="/opportunities"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl font-semibold text-xs"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Opportunities</span>
        </Link>
      </div>
    );
  }

  const isFullOrClosed =
    job.availabilityStatus === 'FULL' ||
    job.availabilityStatus === 'CLOSED' ||
    job.availabilityStatus === 'EXPIRED';

  const formatSalary = () => {
    if (!job.salaryMin && !job.salaryMax) return 'Competitive Corporate Salary';
    const minLPA = (job.salaryMin / 100000).toFixed(0);
    const maxLPA = (job.salaryMax / 100000).toFixed(0);
    return `₹${minLPA} LPA – ₹${maxLPA} LPA`;
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Back button */}
      <div>
        <Link
          to="/opportunities"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Referral Opportunities</span>
        </Link>
      </div>

      {/* Hero Header Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md border border-blue-200">
                {job.department}
              </span>
              <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-md">
                {job.domain}
              </span>
              <LiveCapacityBadge
                status={job.availabilityStatus}
                remainingSlots={job.remainingSlots}
                totalCapacity={job.referralCapacity}
                size="md"
              />
            </div>

            <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
              {job.title}
            </h1>
            <p className="text-sm font-semibold text-slate-600">{job.companyName}</p>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 pt-1">
              <span className="flex items-center gap-1 font-medium">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                {job.workMode} · {job.location}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1 font-medium">
                <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                {job.employmentType} ({job.experienceMin}–{job.experienceMax} Yrs Exp)
              </span>
              <span>•</span>
              <span className="text-emerald-700 font-bold">{formatSalary()}</span>
            </div>
          </div>

          {/* Action Box on Right */}
          <div className="bg-slate-50 border border-slate-200 p-5 rounded-2xl flex flex-col gap-3 min-w-[280px]">
            {job.referralReward > 0 && (
              <div className="flex items-center justify-between text-xs pb-3 border-b border-slate-200">
                <span className="text-slate-600 font-medium">Referral Reward:</span>
                <span className="text-emerald-700 font-extrabold text-sm">
                  ₹{job.referralReward.toLocaleString()}
                </span>
              </div>
            )}

            <div className="flex items-center justify-between text-xs pb-3 border-b border-slate-200">
              <span className="text-slate-600 font-medium">Remaining Capacity:</span>
              <span className="font-bold text-slate-900">
                {job.remainingSlots} of {job.referralCapacity} slots
              </span>
            </div>

            {isFullOrClosed ? (
              <button
                disabled
                className="w-full py-3 px-4 rounded-xl text-xs font-bold text-slate-400 bg-slate-200 cursor-not-allowed text-center"
              >
                Referral Capacity Full / Closed
              </button>
            ) : (
              <Link
                to={`/referral?jobId=${job._id}`}
                className="w-full py-3 px-4 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-600/20 text-center flex items-center justify-center gap-1.5 transition-all"
              >
                <UserPlus className="w-4 h-4" />
                <span>Refer a Candidate Now</span>
              </Link>
            )}

            <p className="text-[11px] text-slate-500 text-center">
              No login required. Referral ID issued instantly.
            </p>
          </div>
        </div>
      </div>

      {/* Main Grid: Description & Specifications */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Job Details */}
        <div className="lg:col-span-2 space-y-8">
          {/* About Position */}
          <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-4">
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">Role Overview</h2>
            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              {job.description}
            </p>
          </section>

          {/* Key Responsibilities */}
          {job.responsibilities && job.responsibilities.length > 0 && (
            <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-4">
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">Key Responsibilities</h2>
              <ul className="space-y-2.5">
                {job.responsibilities.map((resp, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-sm text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-blue-600 mt-1 shrink-0" />
                    <span>{resp}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Requirements */}
          {job.requirements && job.requirements.length > 0 && (
            <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-4">
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">Requirements & Qualifications</h2>
              <ul className="space-y-2.5">
                {job.requirements.map((req, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-sm text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-1 shrink-0" />
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Required Skills */}
          <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-4">
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">Technical Skills & Tools</h2>
            <div className="flex flex-wrap gap-2">
              {job.skills.map((skill, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-800 text-xs font-semibold"
                >
                  {skill}
                </span>
              ))}
            </div>
          </section>
        </div>

        {/* Right 1 Col: Live Referral Capacity Widget & Policy */}
        <div className="space-y-6">
          {/* Live Capacity Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5 shadow-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Live Referral Availability</h3>
              <LiveCapacityBadge
                status={job.availabilityStatus}
                remainingSlots={job.remainingSlots}
                size="sm"
              />
            </div>

            {/* Capacity Progress Bar */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-slate-600 font-medium">
                <span>Nominations Accepted</span>
                <span>
                  {job.currentReferralCount} / {job.referralCapacity}
                </span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                <div
                  className={`h-2.5 rounded-full transition-all duration-500 ${
                    job.remainingSlots === 0
                      ? 'bg-rose-500'
                      : job.remainingSlots <= 3
                      ? 'bg-amber-500'
                      : 'bg-emerald-500'
                  }`}
                  style={{
                    width: `${Math.min(100, (job.currentReferralCount / job.referralCapacity) * 100)}%`
                  }}
                />
              </div>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              When remaining slots reach 0, new candidate submissions are automatically locked by the server.
            </p>

            {job.deadline && (
              <div className="pt-3 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-600">
                <Calendar className="w-4 h-4 text-slate-400" />
                <span>
                  Referral Deadline:{' '}
                  <strong>{new Date(job.deadline).toLocaleDateString()}</strong>
                </span>
              </div>
            )}
          </div>

          {/* Referral Guidelines Box */}
          <div className="bg-blue-50/60 rounded-2xl border border-blue-200 p-6 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-blue-800">
              Referral Guarantee
            </h4>
            <ul className="text-xs text-blue-900/80 space-y-2 leading-relaxed">
              <li>• Direct review by Department Hiring Manager.</li>
              <li>• Feedback within 2–3 business days.</li>
              <li>• No duplicate referrals allowed for same position.</li>
              <li>• Referral reward paid upon 90-day onboarding.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
