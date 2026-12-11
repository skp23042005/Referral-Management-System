import React, { useEffect, useState, useCallback } from 'react';
import {
  Search,
  Filter,
  Eye,
  Edit,
  Trash2,
  Printer,
  X,
  CheckCircle2,
  AlertCircle,
  FileText,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  ShieldAlert
} from 'lucide-react';
import { adminApi } from '../../services/api';
import { Referral, ReferralStatus } from '../../types';

export const AdminReferrals: React.FC = () => {
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, limit: 15, total: 0, totalPages: 1 });

  // Detail Modal State
  const [selectedReferral, setSelectedReferral] = useState<Referral | null>(null);

  // Status Change Modal State
  const [statusModalRef, setStatusModalRef] = useState<Referral | null>(null);
  const [newStatus, setNewStatus] = useState<ReferralStatus>('UNDER_REVIEW');
  const [statusNote, setStatusNote] = useState('');
  const [statusUpdating, setStatusUpdating] = useState(false);

  // Delete Confirmation State
  const [deleteRefId, setDeleteRefId] = useState<string | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

  const fetchReferrals = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = {
        page,
        limit: 15,
        status: statusFilter !== 'ALL' ? statusFilter : undefined
      };
      if (search.trim()) params.search = search.trim();

      const res = await adminApi.getReferrals(params);
      if (res.data?.success) {
        setReferrals(res.data.data);
        if (res.data.pagination) setPagination(res.data.pagination);
      }
    } catch (err) {
      console.error('Failed to load referrals:', err);
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, search]);

  useEffect(() => {
    fetchReferrals();
  }, [fetchReferrals]);

  const handleStatusSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!statusModalRef) return;
    setStatusUpdating(true);
    try {
      const res = await adminApi.updateReferralStatus(statusModalRef._id, {
        status: newStatus,
        note: statusNote
      });
      if (res.data?.success) {
        setStatusModalRef(null);
        setStatusNote('');
        fetchReferrals();
      }
    } catch (err) {
      console.error('Failed to update status:', err);
    } finally {
      setStatusUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteRefId) return;
    try {
      await adminApi.deleteReferral(deleteRefId);
      setDeleteConfirmOpen(false);
      setDeleteRefId(null);
      fetchReferrals();
    } catch (err) {
      console.error('Failed to delete referral:', err);
    }
  };

  const getStatusBadge = (status: ReferralStatus) => {
    const map: Record<string, string> = {
      SUBMITTED: 'bg-blue-50 text-blue-700 border-blue-200',
      UNDER_REVIEW: 'bg-amber-50 text-amber-800 border-amber-200',
      SHORTLISTED: 'bg-purple-50 text-purple-700 border-purple-200',
      INTERVIEW: 'bg-cyan-50 text-cyan-700 border-cyan-200',
      SELECTED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      REJECTED: 'bg-rose-50 text-rose-700 border-rose-200',
      WITHDRAWN: 'bg-slate-100 text-slate-600 border-slate-300',
      CLOSED: 'bg-slate-100 text-slate-600 border-slate-300'
    };
    return (
      <span
        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
          map[status] || 'bg-slate-100 text-slate-700'
        }`}
      >
        {status.replace('_', ' ')}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Referral Management</h2>
          <p className="text-xs text-slate-500">
            Review, evaluate and update candidate hiring stages and notes
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-center gap-4">
        {/* Search */}
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by Referral ID, candidate name, or phone..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-2 w-full md:w-auto">
          <span className="text-xs font-semibold text-slate-500 shrink-0">Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="text-xs font-semibold rounded-xl border border-slate-200 py-2 px-3 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="ALL">All Statuses</option>
            <option value="SUBMITTED">Submitted</option>
            <option value="UNDER_REVIEW">Under Review</option>
            <option value="SHORTLISTED">Shortlisted</option>
            <option value="INTERVIEW">Interview</option>
            <option value="SELECTED">Selected</option>
            <option value="REJECTED">Rejected</option>
            <option value="WITHDRAWN">Withdrawn</option>
          </select>
        </div>
      </div>

      {/* Referrals Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Referral ID</th>
                <th className="py-3 px-4">Candidate</th>
                <th className="py-3 px-4">Job Position</th>
                <th className="py-3 px-4">Referrer</th>
                <th className="py-3 px-4">Submitted</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    Loading referrals...
                  </td>
                </tr>
              ) : referrals.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    No referrals found matching the selected criteria.
                  </td>
                </tr>
              ) : (
                referrals.map((r) => (
                  <tr key={r._id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-blue-600">
                      {r.referralId}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{r.candidateId?.name}</div>
                      <div className="text-[11px] text-slate-500">{r.candidateId?.email}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900 truncate max-w-[180px]">
                        {r.jobId?.title}
                      </div>
                      <div className="text-[11px] text-slate-500">{r.jobId?.department}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-slate-800">{r.referrerId?.name}</div>
                      <div className="text-[11px] text-slate-400">
                        {r.referrerId?.relationship}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-500">
                      {new Date(r.submittedAt).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-4">{getStatusBadge(r.status)}</td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setSelectedReferral(r)}
                          title="View Details"
                          className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            setStatusModalRef(r);
                            setNewStatus(r.status);
                            setStatusNote('');
                          }}
                          title="Update Status"
                          className="p-1.5 text-slate-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <a
                          href={`/referral-confirmed?referralId=${r.referralId}`}
                          target="_blank"
                          rel="noreferrer"
                          title="Print Receipt"
                          className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
                        >
                          <Printer className="w-4 h-4" />
                        </a>
                        <button
                          onClick={() => {
                            setDeleteRefId(r._id);
                            setDeleteConfirmOpen(true);
                          }}
                          title="Delete / Withdraw"
                          className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="p-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>
              Page {pagination.page} of {pagination.totalPages} ({pagination.total} referrals)
            </span>
            <div className="flex items-center gap-2">
              <button
                disabled={page === 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                disabled={page === pagination.totalPages}
                onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* VIEW DETAILS DRAWER / MODAL */}
      {selectedReferral && (
        <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={() => setSelectedReferral(null)}
          />
          <div className="relative w-full max-w-xl bg-white shadow-2xl h-full flex flex-col z-10 overflow-y-auto">
            {/* Header */}
            <div className="p-6 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div>
                <span className="font-mono text-xs font-bold text-blue-600">
                  {selectedReferral.referralId}
                </span>
                <h3 className="text-lg font-bold text-slate-900">Referral Full Record</h3>
              </div>
              <button
                onClick={() => setSelectedReferral(null)}
                className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6 flex-1 text-xs">
              {/* Status Header */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="text-slate-500 block">Current Status</span>
                  <div className="mt-1">{getStatusBadge(selectedReferral.status)}</div>
                </div>
                <div className="text-right">
                  <span className="text-slate-400 block">Submitted</span>
                  <span className="font-semibold text-slate-800">
                    {new Date(selectedReferral.submittedAt).toLocaleDateString()}
                  </span>
                </div>
              </div>

              {/* Candidate Info */}
              <div className="space-y-3">
                <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] pb-1 border-b border-slate-100">
                  Candidate Credentials
                </h4>
                <div className="grid grid-cols-2 gap-3 text-slate-700">
                  <div>
                    <span className="text-slate-400 block">Name</span>
                    <span className="font-semibold text-slate-900">
                      {selectedReferral.candidateId?.name}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Email</span>
                    <span>{selectedReferral.candidateId?.email}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Phone</span>
                    <span>{selectedReferral.candidateId?.phone}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Location</span>
                    <span>{selectedReferral.candidateId?.location || 'Not provided'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Experience</span>
                    <span>{selectedReferral.candidateId?.experience || 0} Years</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Qualification</span>
                    <span>{selectedReferral.candidateId?.qualification || 'N/A'}</span>
                  </div>
                </div>

                {/* Resume Download Link */}
                {selectedReferral.candidateId?.resumeUrl && (
                  <div className="pt-2">
                    <a
                      href={`http://localhost:5000${selectedReferral.candidateId.resumeUrl}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-blue-50 text-blue-700 border border-blue-200 rounded-lg font-bold hover:bg-blue-100 transition-colors"
                    >
                      <FileText className="w-4 h-4" />
                      <span>
                        Open Resume (
                        {selectedReferral.candidateId.resumeOriginalName || 'Resume.pdf'})
                      </span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}
              </div>

              {/* Referrer Info */}
              <div className="space-y-3">
                <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] pb-1 border-b border-slate-100">
                  Referrer Profile
                </h4>
                <div className="grid grid-cols-2 gap-3 text-slate-700">
                  <div>
                    <span className="text-slate-400 block">Name</span>
                    <span className="font-semibold text-slate-900">
                      {selectedReferral.referrerId?.name}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Relationship</span>
                    <span>{selectedReferral.referrerId?.relationship}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Email</span>
                    <span>{selectedReferral.referrerId?.email}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Phone</span>
                    <span>{selectedReferral.referrerId?.phone}</span>
                  </div>
                </div>
                {selectedReferral.referrerId?.message && (
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 italic">
                    "{selectedReferral.referrerId.message}"
                  </div>
                )}
              </div>

              {/* Status Audit History */}
              <div className="space-y-3">
                <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] pb-1 border-b border-slate-100">
                  Audit History
                </h4>
                <div className="space-y-2">
                  {selectedReferral.statusHistory?.map((h, i) => (
                    <div key={i} className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
                      <div className="flex justify-between font-bold">
                        <span>{h.status}</span>
                        <span className="text-slate-400 font-normal">
                          {new Date(h.timestamp).toLocaleDateString()}
                        </span>
                      </div>
                      {h.note && <p className="text-slate-600 mt-1 italic">"{h.note}"</p>}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* UPDATE STATUS MODAL */}
      {statusModalRef && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-sm">
                Change Referral Status ({statusModalRef.referralId})
              </h3>
              <button
                onClick={() => setStatusModalRef(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleStatusSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">New Status *</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as ReferralStatus)}
                  className="w-full text-xs font-semibold rounded-xl border border-slate-300 p-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="SUBMITTED">SUBMITTED</option>
                  <option value="UNDER_REVIEW">UNDER_REVIEW</option>
                  <option value="SHORTLISTED">SHORTLISTED</option>
                  <option value="INTERVIEW">INTERVIEW</option>
                  <option value="SELECTED">SELECTED</option>
                  <option value="REJECTED">REJECTED</option>
                  <option value="WITHDRAWN">WITHDRAWN</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Evaluation Note / Reason (Optional)
                </label>
                <textarea
                  rows={3}
                  placeholder="e.g. Cleared technical interview round with high scores..."
                  value={statusNote}
                  onChange={(e) => setStatusNote(e.target.value)}
                  className="w-full text-xs rounded-xl border border-slate-300 p-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setStatusModalRef(null)}
                  className="px-4 py-2 text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={statusUpdating}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-bold disabled:opacity-50"
                >
                  {statusUpdating ? 'Updating...' : 'Update & Notify Referrer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION DIALOG */}
      {deleteConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4 text-center">
            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 text-base">Withdraw Referral?</h3>
            <p className="text-xs text-slate-500">
              Are you sure you want to withdraw this referral? The candidate slot will be returned to the
              live opening capacity.
            </p>
            <div className="flex items-center justify-center gap-2 pt-2">
              <button
                onClick={() => setDeleteConfirmOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 text-xs font-bold text-white bg-rose-600 rounded-lg hover:bg-rose-700"
              >
                Yes, Withdraw Referral
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
