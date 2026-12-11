import React from 'react';
import { AvailabilityStatus } from '../types';
import { CheckCircle2, AlertCircle, XCircle, Clock } from 'lucide-react';

interface Props {
  status: AvailabilityStatus;
  remainingSlots: number;
  totalCapacity?: number;
  size?: 'sm' | 'md' | 'lg';
  showSlotCount?: boolean;
}

export const LiveCapacityBadge: React.FC<Props> = ({
  status,
  remainingSlots,
  totalCapacity,
  size = 'md',
  showSlotCount = true
}) => {
  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-xs px-2.5 py-1',
    lg: 'text-sm px-3.5 py-1.5'
  };

  if (status === 'FULL') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 font-medium rounded-full bg-rose-50 text-rose-700 border border-rose-200 ${sizeClasses[size]}`}
      >
        <XCircle className="w-3.5 h-3.5 text-rose-500" />
        <span>Capacity Full</span>
      </span>
    );
  }

  if (status === 'CLOSED') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 font-medium rounded-full bg-slate-100 text-slate-700 border border-slate-300 ${sizeClasses[size]}`}
      >
        <Clock className="w-3.5 h-3.5 text-slate-500" />
        <span>Closed</span>
      </span>
    );
  }

  if (status === 'EXPIRED') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 font-medium rounded-full bg-amber-50 text-amber-700 border border-amber-300 ${sizeClasses[size]}`}
      >
        <Clock className="w-3.5 h-3.5 text-amber-600" />
        <span>Expired</span>
      </span>
    );
  }

  if (status === 'LIMITED') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 font-medium rounded-full bg-amber-50 text-amber-800 border border-amber-300 animate-pulse ${sizeClasses[size]}`}
      >
        <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
        <span>
          {showSlotCount ? `Only ${remainingSlots} ${remainingSlots === 1 ? 'slot' : 'slots'} left` : 'Limited Slots'}
        </span>
      </span>
    );
  }

  // AVAILABLE
  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 ${sizeClasses[size]}`}
    >
      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping inline-block" />
      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
      <span>
        {showSlotCount
          ? `${remainingSlots} ${remainingSlots === 1 ? 'slot' : 'slots'} available${totalCapacity ? ` / ${totalCapacity}` : ''}`
          : 'Available'}
      </span>
    </span>
  );
};
