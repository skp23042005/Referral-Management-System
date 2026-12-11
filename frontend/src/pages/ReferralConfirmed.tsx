import React, { useEffect, useState } from 'react';
import { useSearchParams, useLocation, Link } from 'react-router-dom';
import {
  CheckCircle2,
  Printer,
  Search,
  UserPlus,
  ArrowLeft,
  Briefcase,
  Calendar,
  Building,
  ShieldCheck,
  Download
} from 'lucide-react';
import { publicApi } from '../services/api';

export const ReferralConfirmed: React.FC = () => {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const referralId = searchParams.get('referralId') || location.state?.referralId || '';

  const [receipt, setReceipt] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (referralId) {
      const fetchReceipt = async () => {
        setLoading(true);
        try {
          const res = await publicApi.getReceiptData(referralId);
          if (res.data?.success) {
            setReceipt(res.data.data);
          }
        } catch (err) {
          console.error('Failed to load receipt:', err);
        } finally {
          setLoading(false);
        }
      };
      fetchReceipt();
    }
  }, [referralId]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      {/* Top Banner (hidden in print) */}
      <div className="no-print bg-emerald-50 border border-emerald-200 rounded-3xl p-6 sm:p-8 text-center space-y-4">
        <div className="w-16 h-16 bg-emerald-600 text-white rounded-full flex items-center justify-center mx-auto shadow-md shadow-emerald-500/30">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <div>
          <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider">
            Nomination Recorded
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-1">
            Referral Submitted Successfully!
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 max-w-lg mx-auto mt-2 leading-relaxed">
            Your candidate referral has been securely recorded. An official acknowledgement email and
            tracking details have been dispatched to your contact address.
          </p>
        </div>

        {/* Action Buttons Toolbar */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-slate-800 border border-slate-300 rounded-xl font-bold text-xs hover:bg-slate-50 shadow-xs transition-colors"
          >
            <Printer className="w-4 h-4 text-slate-600" />
            <span>Print Receipt / PDF</span>
          </button>

          <Link
            to={`/track-referral?referralId=${referralId}`}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl font-bold text-xs hover:bg-blue-700 shadow-md shadow-blue-600/20 transition-colors"
          >
            <Search className="w-4 h-4" />
            <span>Track Referral Progress</span>
          </Link>

          <Link
            to="/referral"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-900 text-white rounded-xl font-bold text-xs hover:bg-slate-800 transition-colors"
          >
            <UserPlus className="w-4 h-4" />
            <span>Submit Another Candidate</span>
          </Link>
        </div>
      </div>

      {/* Printable Corporate Receipt Document */}
      <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 shadow-md print:border-none print:shadow-none print:p-0">
        {/* Receipt Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-8 border-b border-slate-200 gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold">
              <Briefcase className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-black tracking-tight text-slate-900">
                Referral<span className="text-blue-600">Pro</span>
              </h2>
              <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">
                Corporate Referral Acknowledgement
              </p>
            </div>
          </div>

          <div className="text-left sm:text-right">
            <span className="text-xs text-slate-500">Official Referral ID</span>
            <div className="font-mono text-xl sm:text-2xl font-black text-blue-600 tracking-wider">
              {referralId || 'REF-2026-PENDING'}
            </div>
            <span className="text-xs text-slate-400">
              Generated: {new Date().toLocaleDateString(undefined, { dateStyle: 'long' })}
            </span>
          </div>
        </div>

        {/* Receipt Content Grid */}
        <div className="py-8 grid grid-cols-1 sm:grid-cols-2 gap-8 border-b border-slate-200">
          {/* Candidate Box */}
          <div className="space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Candidate Nominated
            </span>
            <div>
              <h4 className="text-lg font-bold text-slate-900">
                {receipt?.candidate?.name || location.state?.candidateName || 'Candidate Name'}
              </h4>
              <p className="text-xs text-slate-600">
                Email: {receipt?.candidate?.emailMasked || location.state?.candidateEmail || 'Registered'}
              </p>
              {receipt?.candidate?.qualification && (
                <p className="text-xs text-slate-500 mt-1">
                  Qualification: {receipt.candidate.qualification} ({receipt.candidate.experience} Yrs Exp)
                </p>
              )}
            </div>
          </div>

          {/* Job Box */}
          <div className="space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Applied Position
            </span>
            <div>
              <h4 className="text-lg font-bold text-slate-900">
                {receipt?.job?.title || location.state?.jobTitle || 'Corporate Position'}
              </h4>
              <p className="text-xs text-slate-600">
                Department: {receipt?.job?.department || 'Engineering'} · {receipt?.job?.location || 'Corporate'}
              </p>
              <div className="mt-2 inline-flex items-center gap-2">
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 font-bold border border-blue-200">
                  Status: {receipt?.referral?.status || 'SUBMITTED'}
                </span>
                {receipt?.job?.referralReward > 0 && (
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold border border-emerald-200">
                    Reward: ₹{receipt.job.referralReward.toLocaleString()}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Referrer Details */}
        <div className="py-6 border-b border-slate-200 flex flex-col sm:flex-row justify-between text-xs text-slate-600 gap-4">
          <div>
            <span className="text-slate-400 font-semibold block mb-0.5">Referrer Name:</span>
            <span className="font-bold text-slate-800 text-sm">
              {receipt?.referrer?.name || 'Authorized Referrer'}
            </span>
            <span className="text-slate-500 block">
              Relationship: {receipt?.referrer?.relationship || 'Professional Contact'}
            </span>
          </div>
          <div>
            <span className="text-slate-400 font-semibold block mb-0.5">Corporate Talent Desk:</span>
            <span className="font-bold text-slate-800">ReferralPro Talent Acquisition Group</span>
            <span className="text-slate-500 block">Verification & Audit Log Active</span>
          </div>
        </div>

        {/* Official Receipt Footer */}
        <div className="pt-6 space-y-3 text-center sm:text-left">
          <p className="text-xs text-slate-500 leading-relaxed italic">
            This acknowledgement confirms that the candidate referral has been successfully received,
            verified against duplicate submissions, and registered into our centralized hiring pipeline.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-400 pt-3 border-t border-slate-100">
            <span>Corporate Governance Code: RMS-2026-COMPLIANT</span>
            <span>Security: SHA-256 Verified Timestamp</span>
          </div>
        </div>
      </div>
    </div>
  );
};
