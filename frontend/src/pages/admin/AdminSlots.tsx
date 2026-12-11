import React, { useEffect, useState, useCallback } from 'react';
import {
  Layers,
  Plus,
  Minus,
  PauseCircle,
  PlayCircle,
  XCircle,
  CheckCircle2,
  AlertCircle,
  Briefcase,
  Search,
  RotateCcw
} from 'lucide-react';
import { adminApi, publicApi } from '../../services/api';
import { Job } from '../../types';
import { LiveCapacityBadge } from '../../components/LiveCapacityBadge';

export const AdminSlots: React.FC = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await publicApi.getJobs({ limit: 50, sort: 'newest' });
      if (res.data?.success) {
        setJobs(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load slots:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const handleAdjustCapacity = async (jobId: string, change: number) => {
    setActionLoadingId(jobId);
    setFeedback(null);
    try {
      const res = await adminApi.updateJobCapacity(jobId, {
        action: 'INCREMENT',
        capacityChange: change
      });
      if (res.data?.success) {
        setFeedback({ text: 'Referral capacity adjusted successfully.', type: 'success' });
        fetchJobs();
      }
    } catch (err: any) {
      setFeedback({
        text: err.response?.data?.message || 'Failed to adjust capacity.',
        type: 'error'
      });
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleSetCapacity = async (jobId: string, newCap: number) => {
    if (isNaN(newCap) || newCap < 1) return;
    setActionLoadingId(jobId);
    setFeedback(null);
    try {
      const res = await adminApi.updateJobCapacity(jobId, {
        action: 'SET_CAPACITY',
        newCapacity: newCap
      });
      if (res.data?.success) {
        setFeedback({ text: 'Capacity target saved.', type: 'success' });
        fetchJobs();
      }
    } catch (err: any) {
      setFeedback({
        text: err.response?.data?.message || 'Failed to update capacity.',
        type: 'error'
      });
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleToggleStatus = async (jobId: string, status: string) => {
    setActionLoadingId(jobId);
    setFeedback(null);
    try {
      const res = await adminApi.updateJobCapacity(jobId, {
        action: 'TOGGLE_STATUS',
        status
      });
      if (res.data?.success) {
        setFeedback({ text: `Position status updated to ${status}.`, type: 'success' });
        fetchJobs();
      }
    } catch (err: any) {
      setFeedback({
        text: err.response?.data?.message || 'Failed to update status.',
        type: 'error'
      });
    } finally {
      setActionLoadingId(null);
    }
  };

  const filteredJobs = jobs.filter(
    (j) =>
      j.title.toLowerCase().includes(search.toLowerCase()) ||
      j.department.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Live Referral Capacity & Slot Controls
          </h2>
          <p className="text-xs text-slate-500">
            Real-time management of referral quotas, capacity increments, and pause controls
          </p>
        </div>
      </div>

      {/* Feedback banner */}
      {feedback && (
        <div
          className={`p-3.5 rounded-xl text-xs flex items-center gap-2 border ${
            feedback.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-rose-50 text-rose-800 border-rose-200'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Search Input */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Filter roles by title or department..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Capacity Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {loading ? (
          <div className="col-span-2 text-center py-12 text-slate-400 text-xs">
            Loading capacity slots...
          </div>
        ) : filteredJobs.length === 0 ? (
          <div className="col-span-2 text-center py-12 text-slate-400 text-xs">
            No positions found.
          </div>
        ) : (
          filteredJobs.map((job) => {
            const isLoading = actionLoadingId === job._id;
            const percentageUsed = Math.min(
              100,
              Math.round((job.currentReferralCount / job.referralCapacity) * 100)
            );

            return (
              <div
                key={job._id}
                className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5"
              >
                {/* Header */}
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      {job.department} · {job.location}
                    </span>
                    <h3 className="text-base font-bold text-slate-900 mt-0.5">{job.title}</h3>
                  </div>
                  <LiveCapacityBadge
                    status={job.availabilityStatus}
                    remainingSlots={job.remainingSlots}
                    totalCapacity={job.referralCapacity}
                    size="sm"
                  />
                </div>

                {/* Progress Metric Gauge */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500 font-medium">
                      Nominations: <strong>{job.currentReferralCount}</strong> of{' '}
                      <strong>{job.referralCapacity}</strong>
                    </span>
                    <span className="font-bold text-slate-900">
                      {job.remainingSlots} Slots Left ({100 - percentageUsed}% Free)
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        job.remainingSlots === 0
                          ? 'bg-rose-500'
                          : job.remainingSlots <= 3
                          ? 'bg-amber-500'
                          : 'bg-emerald-500'
                      }`}
                      style={{ width: `${percentageUsed}%` }}
                    />
                  </div>
                </div>

                {/* Capacity Adjustment Buttons */}
                <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-1.5">
                    <button
                      disabled={isLoading || job.referralCapacity <= job.currentReferralCount}
                      onClick={() => handleAdjustCapacity(job._id, -1)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-700 bg-white hover:bg-slate-50 disabled:opacity-40 flex items-center gap-1 font-semibold"
                      title="Decrease by 1"
                    >
                      <Minus className="w-3.5 h-3.5" />
                      <span>-1</span>
                    </button>
                    <button
                      disabled={isLoading}
                      onClick={() => handleAdjustCapacity(job._id, 1)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-700 bg-white hover:bg-slate-50 disabled:opacity-40 flex items-center gap-1 font-semibold"
                      title="Increase by 1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>+1</span>
                    </button>
                    <button
                      disabled={isLoading}
                      onClick={() => handleAdjustCapacity(job._id, 5)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-700 bg-white hover:bg-slate-50 disabled:opacity-40 flex items-center gap-1 font-semibold"
                      title="Increase by 5"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>+5</span>
                    </button>
                  </div>

                  {/* Status Toggle Buttons */}
                  <div className="flex items-center gap-2">
                    {job.status === 'OPEN' ? (
                      <button
                        disabled={isLoading}
                        onClick={() => handleToggleStatus(job._id, 'CLOSED')}
                        className="px-3 py-1.5 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 flex items-center gap-1 font-bold text-xs"
                      >
                        <PauseCircle className="w-3.5 h-3.5" />
                        <span>Pause Role</span>
                      </button>
                    ) : (
                      <button
                        disabled={isLoading}
                        onClick={() => handleToggleStatus(job._id, 'OPEN')}
                        className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 flex items-center gap-1 font-bold text-xs"
                      >
                        <PlayCircle className="w-3.5 h-3.5" />
                        <span>Resume Role</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
