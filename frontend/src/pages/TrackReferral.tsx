import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Search,
  ShieldCheck,
  Briefcase,
  Calendar,
  AlertCircle,
  Clock,
  Printer,
  X,
  Building
} from 'lucide-react';
import { publicApi } from '../services/api';
import { ReferralTimeline } from '../components/ReferralTimeline';

export const TrackReferral: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialReferralId = searchParams.get('referralId') || '';

  const [referralId, setReferralId] = useState(initialReferralId);
  const [verificationContact, setVerificationContact] = useState('');
  const [trackingData, setTrackingData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!referralId.trim() || !verificationContact.trim()) {
      setError('Please provide both Referral ID and registered phone number or email.');
      return;
    }

    setLoading(true);
    setError(null);
    setTrackingData(null);

    try {
      const res = await publicApi.trackReferral(referralId.trim(), verificationContact.trim());
      if (res.data?.success) {
        setTrackingData(res.data.data);
      }
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          'No matching referral record found. Please verify the Referral ID and contact info.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      {/* Header */}
      <div className="text-center space-y-2">
        <span className="text-xs font-bold text-blue-600 uppercase tracking-wider bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
          Status Lookup
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Track Candidate Referral
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 max-w-lg mx-auto">
          Enter your unique Referral ID along with your registered phone number or email to view the
          live hiring and review timeline.
        </p>
      </div>

      {/* Tracking Form Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
        <form onSubmit={handleTrack} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Referral ID *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. REF-2026-100101"
                value={referralId}
                onChange={(e) => setReferralId(e.target.value)}
                className="w-full text-xs sm:text-sm font-mono uppercase rounded-xl border border-slate-300 p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Registered Phone or Email *
              </label>
              <input
                type="text"
                required
                placeholder="Candidate or Referrer email/phone"
                value={verificationContact}
                onChange={(e) => setVerificationContact(e.target.value)}
                className="w-full text-xs sm:text-sm rounded-xl border border-slate-300 p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Two-factor verification safeguard against unauthorized ID lookups.</span>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto px-8 py-3 rounded-xl font-bold text-xs bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-600/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Search className="w-4 h-4" />
              <span>{loading ? 'Searching...' : 'Track Referral'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Error Message */}
      {error && (
        <div className="p-4 rounded-2xl border border-rose-300 bg-rose-50 text-rose-800 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-rose-600 mt-0.5 shrink-0" />
          <div className="text-xs sm:text-sm font-semibold">{error}</div>
        </div>
      )}

      {/* Tracking Result View */}
      {trackingData && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-md space-y-8 animate-fadeIn">
          {/* Header Summary */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-200 gap-4">
            <div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Referral Information
              </span>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight mt-0.5">
                {trackingData.position}
              </h2>
              <p className="text-xs text-slate-600 font-medium">
                {trackingData.companyName} · {trackingData.department} · {trackingData.location}
              </p>
            </div>

            <div className="text-left sm:text-right">
              <span className="text-xs text-slate-400">Referral ID</span>
              <div className="font-mono text-xl font-black text-blue-600">{trackingData.referralId}</div>
              <span className="text-xs text-slate-500">
                Candidate: <strong>{trackingData.candidateName}</strong>
              </span>
            </div>
          </div>

          {/* Status Badge & Timestamp Banner */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-700">Current Hiring Stage:</span>
              <span className="px-3 py-1 rounded-full font-bold bg-blue-100 text-blue-800 border border-blue-200">
                {trackingData.status.replace('_', ' ')}
              </span>
            </div>
            <div className="flex items-center gap-2 text-slate-500">
              <Calendar className="w-4 h-4 text-slate-400" />
              <span>
                Submitted on{' '}
                {new Date(trackingData.submittedAt).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric'
                })}
              </span>
            </div>
          </div>

          {/* Interactive Timeline */}
          <div>
            <h3 className="font-bold text-base text-slate-900 mb-2">Live Application Timeline</h3>
            <ReferralTimeline
              currentStatus={trackingData.status}
              statusHistory={trackingData.statusHistory}
              submittedAt={trackingData.submittedAt}
            />
          </div>

          {/* Footer Action */}
          <div className="pt-6 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-400">Status updates are posted by Talent Acquisition in real-time.</span>
            <Link
              to={`/referral-confirmed?referralId=${trackingData.referralId}`}
              className="inline-flex items-center gap-1.5 font-bold text-blue-600 hover:text-blue-700"
            >
              <Printer className="w-4 h-4" />
              <span>View / Print Acknowledgement Receipt →</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};
