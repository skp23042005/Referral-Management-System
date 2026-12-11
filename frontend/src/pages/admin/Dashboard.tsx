import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users2,
  Clock,
  CheckCircle2,
  XCircle,
  Briefcase,
  UserCheck,
  TrendingUp,
  Award,
  ArrowRight,
  Eye,
  AlertTriangle,
  ChevronRight
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  Legend
} from 'recharts';
import { adminApi, publicApi } from '../../services/api';
import { DashboardMetrics, Referral, Job } from '../../types';
import { LiveCapacityBadge } from '../../components/LiveCapacityBadge';

export const Dashboard: React.FC = () => {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [recentReferrals, setRecentReferrals] = useState<Referral[]>([]);
  const [capacityAlertJobs, setCapacityAlertJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const [overviewRes, referralsRes, jobsRes] = await Promise.all([
          adminApi.getOverviewMetrics(),
          adminApi.getReferrals({ limit: 5 }),
          publicApi.getJobs({ limit: 20 })
        ]);

        if (overviewRes.data?.success) {
          setMetrics(overviewRes.data.data);
        }
        if (referralsRes.data?.success) {
          setRecentReferrals(referralsRes.data.data);
        }
        if (jobsRes.data?.success) {
          // Filter jobs with <= 2 remaining slots or status FULL
          const alerts = jobsRes.data.data.filter(
            (j: Job) => j.remainingSlots <= 2 || j.availabilityStatus === 'FULL'
          );
          setCapacityAlertJobs(alerts.slice(0, 4));
        }
      } catch (err) {
        console.error('Failed to load dashboard:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="h-24 bg-slate-200 animate-pulse rounded-2xl" />
          ))}
        </div>
        <div className="h-72 bg-slate-200 animate-pulse rounded-2xl" />
      </div>
    );
  }

  const summary = metrics?.summary || {
    totalReferrals: 0,
    todayReferrals: 0,
    thisMonthReferrals: 0,
    reviewPending: 0,
    shortlistedCount: 0,
    interviewCount: 0,
    selectedCount: 0,
    rejectedCount: 0,
    selectionRate: 0,
    openJobsCount: 0,
    totalCandidatesCount: 0
  };

  const statCards = [
    { label: 'Total Referrals', value: summary.totalReferrals, icon: Users2, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: "Today's Nominations", value: summary.todayReferrals, icon: Clock, color: 'text-indigo-600', bg: 'bg-indigo-50' },
    { label: 'Pending Reviews', value: summary.reviewPending, icon: AlertTriangle, color: 'text-amber-600', bg: 'bg-amber-50' },
    { label: 'Shortlisted', value: summary.shortlistedCount, icon: TrendingUp, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: 'Interviews Active', value: summary.interviewCount, icon: Clock, color: 'text-cyan-600', bg: 'bg-cyan-50' },
    { label: 'Hired & Selected', value: summary.selectedCount, icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Active Requisitions', value: summary.openJobsCount, icon: Briefcase, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Candidate Pool', value: summary.totalCandidatesCount, icon: UserCheck, color: 'text-slate-600', bg: 'bg-slate-100' }
  ];

  return (
    <div className="space-y-8">
      {/* Metrics Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div
              key={idx}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex items-center justify-between"
            >
              <div>
                <p className="text-xs font-semibold text-slate-500">{card.label}</p>
                <h3 className="text-2xl font-black text-slate-900 mt-1">{card.value}</h3>
              </div>
              <div className={`p-3 rounded-xl ${card.bg} ${card.color}`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Visual Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Trend Area Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Monthly Referral Velocity</h3>
              <p className="text-xs text-slate-500">Submissions vs. Successful Placements (Past 6 Months)</p>
            </div>
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
              {summary.selectionRate}% Placement Rate
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={metrics?.monthlyTrend || []}>
                <defs>
                  <linearGradient id="colorRef" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="colorSel" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Area type="monotone" dataKey="referrals" name="Total Submissions" stroke="#2563eb" fill="url(#colorRef)" strokeWidth={2} />
                <Area type="monotone" dataKey="selected" name="Placed / Hired" stroke="#10b981" fill="url(#colorSel)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Status Breakdown Pie Chart */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Referral Status Distribution</h3>
            <p className="text-xs text-slate-500">Current candidate status breakdown</p>
          </div>

          <div className="h-56 w-full my-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={metrics?.statusDistribution || []}
                  dataKey="count"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={75}
                  paddingAngle={3}
                >
                  {(metrics?.statusDistribution || []).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs border-t border-slate-100 pt-3">
            {(metrics?.statusDistribution || []).map((s, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
                <span className="text-slate-600 truncate">{s.name}:</span>
                <span className="font-bold text-slate-900">{s.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Two Column Section: Recent Referrals & Capacity Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Referrals Table */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Recent Referral Nominations</h3>
              <p className="text-xs text-slate-500">Latest candidate submissions</p>
            </div>
            <Link
              to="/admin/referrals"
              className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              <span>View All</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-y border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
                <tr>
                  <th className="py-2.5 px-3">Referral ID</th>
                  <th className="py-2.5 px-3">Candidate</th>
                  <th className="py-2.5 px-3">Position</th>
                  <th className="py-2.5 px-3">Referrer</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentReferrals.map((ref) => (
                  <tr key={ref._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-3 font-mono font-bold text-blue-600">
                      {ref.referralId}
                    </td>
                    <td className="py-3 px-3 font-semibold text-slate-900">
                      {ref.candidateId?.name}
                    </td>
                    <td className="py-3 px-3 text-slate-600 truncate max-w-[150px]">
                      {ref.jobId?.title}
                    </td>
                    <td className="py-3 px-3 text-slate-600">
                      {ref.referrerId?.name}
                    </td>
                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700">
                        {ref.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <Link
                        to={`/admin/referrals`}
                        className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg inline-block"
                        title="Manage in Referrals"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Live Capacity Health Alerts */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Capacity Health Alerts</h3>
              <p className="text-xs text-slate-500">Roles near or at full capacity</p>
            </div>
            <Link
              to="/admin/slots"
              className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              <span>Manage Slots</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {capacityAlertJobs.map((job) => (
              <div
                key={job._id}
                className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/50 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-xs font-bold text-slate-900 line-clamp-1">{job.title}</h4>
                  <LiveCapacityBadge
                    status={job.availabilityStatus}
                    remainingSlots={job.remainingSlots}
                    size="sm"
                  />
                </div>
                <div className="flex justify-between text-[11px] text-slate-500">
                  <span>
                    Accepted: <strong>{job.currentReferralCount}</strong> / {job.referralCapacity}
                  </span>
                  <span>{job.remainingSlots} remaining</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
