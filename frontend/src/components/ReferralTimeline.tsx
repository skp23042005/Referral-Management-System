import React from 'react';
import { ReferralStatus, StatusHistoryItem } from '../types';
import { CheckCircle2, Clock, XCircle, AlertCircle, UserCheck } from 'lucide-react';

interface Props {
  currentStatus: ReferralStatus;
  statusHistory?: StatusHistoryItem[];
  submittedAt?: string;
}

const STAGES: { key: ReferralStatus; label: string; desc: string }[] = [
  { key: 'SUBMITTED', label: 'Referral Submitted', desc: 'Received in portal and entered candidate pool' },
  { key: 'UNDER_REVIEW', label: 'Under Review', desc: 'Recruiter evaluating credentials and profile fit' },
  { key: 'SHORTLISTED', label: 'Shortlisted', desc: 'Profile approved by hiring team for interview stages' },
  { key: 'INTERVIEW', label: 'Interview in Progress', desc: 'Candidate undergoing technical & culture assessments' },
  { key: 'SELECTED', label: 'Selected & Hired', desc: 'Offer extended and candidate successfully placed' }
];

export const ReferralTimeline: React.FC<Props> = ({ currentStatus, statusHistory = [] }) => {
  const isRejected = currentStatus === 'REJECTED';
  const isWithdrawn = currentStatus === 'WITHDRAWN';
  const isClosed = currentStatus === 'CLOSED';

  // Find index of current status in standard progression
  const currentStageIndex = STAGES.findIndex((s) => s.key === currentStatus);

  // Helper to find log note for a stage
  const getStageLog = (stageKey: ReferralStatus) => {
    return statusHistory.find((item) => item.status === stageKey);
  };

  return (
    <div className="py-6">
      {/* If terminal non-success status */}
      {(isRejected || isWithdrawn || isClosed) && (
        <div className="mb-6 p-4 rounded-xl border border-rose-200 bg-rose-50 flex items-start gap-3">
          <XCircle className="w-5 h-5 text-rose-600 mt-0.5 shrink-0" />
          <div>
            <h4 className="font-semibold text-rose-900 capitalize">
              Referral Status: {currentStatus.replace('_', ' ')}
            </h4>
            <p className="text-sm text-rose-700 mt-0.5">
              {isRejected && 'This candidate was not selected for this position following review.'}
              {isWithdrawn && 'This nomination was formally withdrawn.'}
              {isClosed && 'This position or referral process has concluded.'}
            </p>
          </div>
        </div>
      )}

      {/* Vertical Timeline */}
      <div className="relative pl-6 space-y-8 before:absolute before:left-3 before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-200">
        {STAGES.map((stage, idx) => {
          const isPassed = currentStageIndex >= idx;
          const isCurrent = currentStageIndex === idx && !isRejected && !isWithdrawn && !isClosed;
          const stageLog = getStageLog(stage.key);

          let icon = <Clock className="w-4 h-4 text-slate-400" />;
          let circleBg = 'bg-white border-slate-300 text-slate-400';

          if (isCurrent) {
            circleBg = 'bg-blue-600 border-blue-600 text-white ring-4 ring-blue-100';
            icon = <AlertCircle className="w-4 h-4 text-white animate-pulse" />;
          } else if (isPassed) {
            circleBg = 'bg-emerald-600 border-emerald-600 text-white';
            icon = <CheckCircle2 className="w-4 h-4 text-white" />;
          }

          if (stage.key === 'SELECTED' && currentStatus === 'SELECTED') {
            circleBg = 'bg-emerald-600 border-emerald-600 text-white ring-4 ring-emerald-100';
            icon = <UserCheck className="w-4 h-4 text-white" />;
          }

          return (
            <div key={stage.key} className="relative flex items-start group">
              {/* Circle Marker */}
              <div
                className={`absolute -left-6 top-0.5 w-6 h-6 rounded-full border flex items-center justify-center transition-all ${circleBg}`}
              >
                {icon}
              </div>

              {/* Content */}
              <div className="ml-4 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4
                    className={`font-semibold text-sm ${
                      isCurrent ? 'text-blue-700' : isPassed ? 'text-slate-900' : 'text-slate-400'
                    }`}
                  >
                    {stage.label}
                  </h4>
                  {stageLog?.timestamp && (
                    <span className="text-xs text-slate-400">
                      {new Date(stageLog.timestamp).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </span>
                  )}
                </div>
                <p className={`text-xs mt-0.5 ${isPassed ? 'text-slate-600' : 'text-slate-400'}`}>
                  {stage.desc}
                </p>
                {stageLog?.note && (
                  <p className="mt-1.5 text-xs bg-slate-50 border border-slate-200 rounded p-2 text-slate-700 italic">
                    "{stageLog.note}"
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
