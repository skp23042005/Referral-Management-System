import React from 'react';
import { Link } from 'react-router-dom';
import { Job } from '../types';
import { LiveCapacityBadge } from './LiveCapacityBadge';
import { MapPin, Briefcase, Award, Sparkles, ArrowRight, UserPlus, Users } from 'lucide-react';

interface Props {
  job: Job;
}

export const OpportunityCard: React.FC<Props> = ({ job }) => {
  const isFullOrClosed =
    job.availabilityStatus === 'FULL' ||
    job.availabilityStatus === 'CLOSED' ||
    job.availabilityStatus === 'EXPIRED';

  // Format salary
  const formatSalary = () => {
    if (!job.salaryMin && !job.salaryMax) return 'Competitive Salary';
    const minLPA = (job.salaryMin / 100000).toFixed(0);
    const maxLPA = (job.salaryMax / 100000).toFixed(0);
    return `₹${minLPA} LPA – ₹${maxLPA} LPA`;
  };

  return (
    <div className="group bg-white rounded-2xl border border-slate-200 hover:border-blue-400 hover:shadow-lg transition-all duration-200 flex flex-col justify-between overflow-hidden relative">
      {/* Top Banner tags */}
      <div className="p-5 pb-0 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {job.isNew && (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
              <Sparkles className="w-3 h-3 text-indigo-600" />
              New Opportunity
            </span>
          )}
          {job.isFeatured && (
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
              Urgent Hiring
            </span>
          )}
        </div>
        <LiveCapacityBadge
          status={job.availabilityStatus}
          remainingSlots={job.remainingSlots}
          totalCapacity={job.referralCapacity}
          size="sm"
        />
      </div>

      {/* Main Body */}
      <div className="p-5 pt-3 flex-1 flex flex-col">
        <div className="mb-2">
          <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
            {job.department}
          </span>
          <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors mt-0.5 line-clamp-1">
            {job.title}
          </h3>
          <p className="text-xs text-slate-600 font-medium">{job.companyName}</p>
        </div>

        {/* Salary & Experience */}
        <div className="my-2 py-2 border-y border-slate-100 flex flex-col gap-1.5 text-xs text-slate-700">
          <div className="font-semibold text-slate-900 flex items-center gap-1.5">
            <span className="text-emerald-700 font-bold">{formatSalary()}</span>
          </div>
          <div className="flex items-center gap-3 text-slate-500">
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
              {job.workMode} · {job.location.split('/')[0].trim()}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Briefcase className="w-3.5 h-3.5 text-slate-400" />
              {job.experienceMin}–{job.experienceMax} Yrs Exp
            </span>
          </div>
        </div>

        {/* Skills Tags */}
        <div className="flex flex-wrap gap-1.5 my-2">
          {job.skills.slice(0, 3).map((skill, index) => (
            <span
              key={index}
              className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium"
            >
              {skill}
            </span>
          ))}
          {job.skills.length > 3 && (
            <span className="text-[11px] px-1.5 py-0.5 rounded-md bg-slate-50 text-slate-400 font-medium">
              +{job.skills.length - 3}
            </span>
          )}
        </div>
      </div>

      {/* Referral Reward & Capacity Metric Footer */}
      <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs">
        <div className="flex items-center gap-1 text-slate-600 font-medium">
          <Users className="w-3.5 h-3.5 text-slate-400" />
          <span>
            {job.remainingSlots > 0
              ? `${job.remainingSlots} slots remaining`
              : 'Capacity full'}
          </span>
        </div>

        {job.referralReward > 0 ? (
          <div className="flex items-center gap-1 text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
            <Award className="w-3.5 h-3.5 text-emerald-600" />
            <span>Reward ₹{job.referralReward.toLocaleString()}</span>
          </div>
        ) : (
          <span className="text-slate-400">Standard Referral</span>
        )}
      </div>

      {/* Action Buttons */}
      <div className="p-4 pt-2 bg-slate-50 flex items-center gap-2">
        <Link
          to={`/jobs/${job._id}`}
          className="flex-1 py-2 px-3 text-center text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors"
        >
          View Details
        </Link>

        {isFullOrClosed ? (
          <button
            disabled
            className="flex-1 py-2 px-3 text-center text-xs font-semibold text-slate-400 bg-slate-200 rounded-lg cursor-not-allowed"
          >
            Capacity Full
          </button>
        ) : (
          <Link
            to={`/referral?jobId=${job._id}`}
            className="flex-1 py-2 px-3 text-center text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm flex items-center justify-center gap-1 transition-colors"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Refer Candidate</span>
          </Link>
        )}
      </div>
    </div>
  );
};
