import React, { useEffect, useState, useCallback } from 'react';
import { Search, Award, Users2, CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react';
import { adminApi } from '../../services/api';
import { Referrer } from '../../types';

export const AdminReferrers: React.FC = () => {
  const [referrers, setReferrers] = useState<Referrer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, limit: 15, total: 0, totalPages: 1 });

  const fetchReferrers = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = { page, limit: 15 };
      if (search.trim()) params.search = search.trim();
      const res = await adminApi.getReferrers(params);
      if (res.data?.success) {
        setReferrers(res.data.data);
        if (res.data.pagination) setPagination(res.data.pagination);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    fetchReferrers();
  }, [fetchReferrers]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">Referrer Leaderboard & Directory</h2>
        <p className="text-xs text-slate-500">
          Track employee and community referrers, placement conversion rates, and reward eligibility
        </p>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search referrers by name, email or phone..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Referrer Name</th>
                <th className="py-3 px-4">Contact</th>
                <th className="py-3 px-4">Relationship</th>
                <th className="py-3 px-4">Total Nominated</th>
                <th className="py-3 px-4">Placed / Hired</th>
                <th className="py-3 px-4 text-right">Success Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    Loading referrers...
                  </td>
                </tr>
              ) : referrers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    No referrers found.
                  </td>
                </tr>
              ) : (
                referrers.map((r) => (
                  <tr key={r._id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-slate-900">{r.name}</td>
                    <td className="py-3.5 px-4 text-slate-600">
                      <div>{r.email}</div>
                      <div className="text-[11px] text-slate-400">{r.phone}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-medium text-[11px]">
                        {r.relationship}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-900">{r.totalReferrals || 0}</td>
                    <td className="py-3.5 px-4 font-bold text-emerald-700">{r.selectedCount || 0}</td>
                    <td className="py-3.5 px-4 text-right">
                      <span className="font-extrabold text-blue-600 text-sm">
                        {r.successRate || 0}%
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
