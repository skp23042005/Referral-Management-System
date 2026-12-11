import React from 'react';
import { X, RotateCcw, Check } from 'lucide-react';

export interface FilterState {
  domain: string;
  workMode: string;
  rewardMin: string;
  availability: string;
  experience: string;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  filters: FilterState;
  onChange: (filters: FilterState) => void;
  onApply: () => void;
  onReset: () => void;
}

export const FilterDrawer: React.FC<Props> = ({
  isOpen,
  onClose,
  filters,
  onChange,
  onApply,
  onReset
}) => {
  if (!isOpen) return null;

  const domains = [
    'All',
    'Software Development',
    'Data Science',
    'Design',
    'Marketing',
    'Finance',
    'HR',
    'Engineering'
  ];

  const workModes = ['All', 'Remote', 'Hybrid', 'On-site'];

  const rewards = [
    { label: 'All Rewards', value: '' },
    { label: '₹500+ Reward', value: '500' },
    { label: '₹1,000+ Reward', value: '1000' },
    { label: '₹2,500+ Reward', value: '2500' },
    { label: '₹5,000+ Reward', value: '5000' }
  ];

  const availabilities = ['All', 'Available', 'Limited', 'Full'];

  const experiences = ['All', 'Fresher', '0-2 Years', '2-5 Years', '5+ Years'];

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="relative w-full max-w-md bg-white shadow-2xl h-full flex flex-col z-10">
        {/* Header */}
        <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <h3 className="font-bold text-lg text-slate-900">Filter Opportunities</h3>
            <p className="text-xs text-slate-500">Refine referral positions by your preferences</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* Domain */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Domain / Department
            </label>
            <select
              value={filters.domain}
              onChange={(e) => onChange({ ...filters, domain: e.target.value })}
              className="w-full text-sm rounded-lg border border-slate-300 p-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {domains.map((d) => (
                <option key={d} value={d === 'All' ? '' : d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          {/* Work Arrangement */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Work Arrangement
            </label>
            <div className="grid grid-cols-2 gap-2">
              {workModes.map((wm) => {
                const isSelected = (filters.workMode === '' && wm === 'All') || filters.workMode === wm;
                return (
                  <button
                    key={wm}
                    type="button"
                    onClick={() => onChange({ ...filters, workMode: wm === 'All' ? '' : wm })}
                    className={`py-2 px-3 text-xs font-medium rounded-lg border text-center transition-all ${
                      isSelected
                        ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {wm}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Minimum Referral Reward */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Referral Reward
            </label>
            <div className="space-y-1.5">
              {rewards.map((r) => (
                <label
                  key={r.value}
                  className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-slate-50 cursor-pointer text-sm"
                >
                  <input
                    type="radio"
                    name="rewardMin"
                    value={r.value}
                    checked={filters.rewardMin === r.value}
                    onChange={(e) => onChange({ ...filters, rewardMin: e.target.value })}
                    className="text-blue-600 focus:ring-blue-500 h-4 w-4"
                  />
                  <span className="text-slate-800">{r.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Referral Slot Availability */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Referral Slot Availability
            </label>
            <div className="grid grid-cols-2 gap-2">
              {availabilities.map((av) => {
                const isSelected = (filters.availability === '' && av === 'All') || filters.availability === av;
                return (
                  <button
                    key={av}
                    type="button"
                    onClick={() => onChange({ ...filters, availability: av === 'All' ? '' : av })}
                    className={`py-2 px-3 text-xs font-medium rounded-lg border text-center transition-all ${
                      isSelected
                        ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {av}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Experience Level */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Experience Level
            </label>
            <select
              value={filters.experience}
              onChange={(e) => onChange({ ...filters, experience: e.target.value === 'All' ? '' : e.target.value })}
              className="w-full text-sm rounded-lg border border-slate-300 p-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {experiences.map((exp) => (
                <option key={exp} value={exp}>
                  {exp}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-5 border-t border-slate-200 bg-slate-50 flex items-center gap-3">
          <button
            type="button"
            onClick={onReset}
            className="flex-1 py-2.5 px-4 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 flex items-center justify-center gap-1.5 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset All</span>
          </button>
          <button
            type="button"
            onClick={onApply}
            className="flex-1 py-2.5 px-4 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm flex items-center justify-center gap-1.5 transition-colors"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Apply Filters</span>
          </button>
        </div>
      </div>
    </div>
  );
};
