import React, { useEffect, useState, useCallback } from 'react';
import {
  Briefcase,
  Plus,
  Edit,
  Trash2,
  X,
  Search,
  CheckCircle2,
  AlertCircle,
  Eye,
  Sliders
} from 'lucide-react';
import { adminApi, publicApi } from '../../services/api';
import { Job, WorkMode, EmploymentType, JobStatus } from '../../types';
import { LiveCapacityBadge } from '../../components/LiveCapacityBadge';

export const AdminJobs: React.FC = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Modal State (Create / Edit)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingJobId, setEditingJobId] = useState<string | null>(null);

  // Form Fields
  const [title, setTitle] = useState('');
  const [companyName, setCompanyName] = useState('ReferralPro Corporate');
  const [department, setDepartment] = useState('Engineering');
  const [domain, setDomain] = useState('Software Development');
  const [description, setDescription] = useState('');
  const [responsibilitiesText, setResponsibilitiesText] = useState('');
  const [requirementsText, setRequirementsText] = useState('');
  const [skillsText, setSkillsText] = useState('');
  const [experienceMin, setExperienceMin] = useState(2);
  const [experienceMax, setExperienceMax] = useState(5);
  const [location, setLocation] = useState('Remote');
  const [workMode, setWorkMode] = useState<WorkMode>('Remote');
  const [employmentType, setEmploymentType] = useState<EmploymentType>('Full Time');
  const [salaryMin, setSalaryMin] = useState(1200000);
  const [salaryMax, setSalaryMax] = useState(2000000);
  const [referralCapacity, setReferralCapacity] = useState(10);
  const [referralReward, setReferralReward] = useState(2500);
  const [status, setStatus] = useState<JobStatus>('OPEN');

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await publicApi.getJobs({ limit: 50 });
      if (res.data?.success) {
        setJobs(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const handleOpenCreate = () => {
    setEditingJobId(null);
    setTitle('');
    setCompanyName('ReferralPro Corporate');
    setDepartment('Engineering');
    setDomain('Software Development');
    setDescription('');
    setResponsibilitiesText('');
    setRequirementsText('');
    setSkillsText('React, TypeScript, Node.js');
    setExperienceMin(2);
    setExperienceMax(5);
    setLocation('Remote');
    setWorkMode('Remote');
    setEmploymentType('Full Time');
    setSalaryMin(1200000);
    setSalaryMax(2000000);
    setReferralCapacity(10);
    setReferralReward(2500);
    setStatus('OPEN');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (job: Job) => {
    setEditingJobId(job._id);
    setTitle(job.title);
    setCompanyName(job.companyName);
    setDepartment(job.department);
    setDomain(job.domain);
    setDescription(job.description);
    setResponsibilitiesText((job.responsibilities || []).join('\n'));
    setRequirementsText((job.requirements || []).join('\n'));
    setSkillsText((job.skills || []).join(', '));
    setExperienceMin(job.experienceMin);
    setExperienceMax(job.experienceMax);
    setLocation(job.location);
    setWorkMode(job.workMode);
    setEmploymentType(job.employmentType);
    setSalaryMin(job.salaryMin);
    setSalaryMax(job.salaryMax);
    setReferralCapacity(job.referralCapacity);
    setReferralReward(job.referralReward);
    setStatus(job.status);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    const payload = {
      title,
      companyName,
      department,
      domain,
      description,
      responsibilities: responsibilitiesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      requirements: requirementsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      skills: skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      experienceMin: Number(experienceMin),
      experienceMax: Number(experienceMax),
      location,
      workMode,
      employmentType,
      salaryMin: Number(salaryMin),
      salaryMax: Number(salaryMax),
      referralCapacity: Number(referralCapacity),
      referralReward: Number(referralReward),
      status
    };

    try {
      if (editingJobId) {
        await adminApi.updateJob(editingJobId, payload);
        setFeedback({ text: 'Job opening updated successfully.', type: 'success' });
      } else {
        await adminApi.createJob(payload);
        setFeedback({ text: 'New job opening created successfully.', type: 'success' });
      }
      setIsModalOpen(false);
      fetchJobs();
    } catch (err: any) {
      setFeedback({
        text: err.response?.data?.message || 'Failed to save job opening.',
        type: 'error'
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this job opening?')) return;
    try {
      await adminApi.deleteJob(id);
      fetchJobs();
    } catch (err) {
      console.error(err);
    }
  };

  const filteredJobs = jobs.filter(
    (j) =>
      j.title.toLowerCase().includes(search.toLowerCase()) ||
      j.department.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Title & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Job Requisitions</h2>
          <p className="text-xs text-slate-500">
            Create, edit, and configure referral capacity & rewards for corporate positions
          </p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-600/20 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Post New Opening</span>
        </button>
      </div>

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

      {/* Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search job requisitions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Position Title</th>
                <th className="py-3 px-4">Department & Mode</th>
                <th className="py-3 px-4">Referral Capacity</th>
                <th className="py-3 px-4">Reward</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    Loading jobs...
                  </td>
                </tr>
              ) : filteredJobs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    No job requisitions found.
                  </td>
                </tr>
              ) : (
                filteredJobs.map((j) => (
                  <tr key={j._id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{j.title}</div>
                      <div className="text-[11px] text-slate-500">
                        ₹{(j.salaryMin / 100000).toFixed(0)}L – ₹{(j.salaryMax / 100000).toFixed(0)}L
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-slate-800">{j.department}</div>
                      <div className="text-[11px] text-slate-400">
                        {j.workMode} · {j.location}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <LiveCapacityBadge
                        status={j.availabilityStatus}
                        remainingSlots={j.remainingSlots}
                        totalCapacity={j.referralCapacity}
                        size="sm"
                      />
                    </td>
                    <td className="py-3.5 px-4 font-bold text-emerald-700">
                      {j.referralReward > 0 ? `₹${j.referralReward.toLocaleString()}` : 'None'}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-semibold text-slate-700">{j.status}</span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleOpenEdit(j)}
                          className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
                          title="Edit"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(j._id)}
                          className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg"
                          title="Delete"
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
      </div>

      {/* CREATE / EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl my-8 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base">
                {editingJobId ? 'Edit Job Opening' : 'Post New Job Requisition'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Job Title *</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full text-xs rounded-xl border border-slate-300 p-2.5 focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Department *</label>
                  <input
                    type="text"
                    required
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full text-xs rounded-xl border border-slate-300 p-2.5 focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Work Mode</label>
                  <select
                    value={workMode}
                    onChange={(e) => setWorkMode(e.target.value as WorkMode)}
                    className="w-full text-xs rounded-xl border border-slate-300 p-2.5 bg-white"
                  >
                    <option value="Remote">Remote</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="On-site">On-site</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Location</label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full text-xs rounded-xl border border-slate-300 p-2.5"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as JobStatus)}
                    className="w-full text-xs rounded-xl border border-slate-300 p-2.5 bg-white"
                  >
                    <option value="OPEN">OPEN</option>
                    <option value="FULL">FULL</option>
                    <option value="CLOSED">CLOSED</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Referral Capacity *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={referralCapacity}
                    onChange={(e) => setReferralCapacity(Number(e.target.value))}
                    className="w-full text-xs rounded-xl border border-slate-300 p-2.5"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Referral Reward (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={referralReward}
                    onChange={(e) => setReferralReward(Number(e.target.value))}
                    className="w-full text-xs rounded-xl border border-slate-300 p-2.5"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Min Exp (Yrs)</label>
                  <input
                    type="number"
                    min="0"
                    value={experienceMin}
                    onChange={(e) => setExperienceMin(Number(e.target.value))}
                    className="w-full text-xs rounded-xl border border-slate-300 p-2.5"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Job Description *</label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full text-xs rounded-xl border border-slate-300 p-2.5"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Skills (comma separated)
                </label>
                <input
                  type="text"
                  value={skillsText}
                  onChange={(e) => setSkillsText(e.target.value)}
                  className="w-full text-xs rounded-xl border border-slate-300 p-2.5"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-bold"
                >
                  {saving ? 'Saving...' : editingJobId ? 'Save Changes' : 'Create Job'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
