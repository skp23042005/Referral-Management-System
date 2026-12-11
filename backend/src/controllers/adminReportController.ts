import { Response, NextFunction } from 'express';
import { Referral } from '../models/Referral';
import { Job } from '../models/Job';
import { Candidate } from '../models/Candidate';
import { AuthenticatedRequest } from '../middleware/authMiddleware';

export const adminReportController = {
  /**
   * Admin: Comprehensive Dashboard Analytics & Recharts Metrics
   */
  async getOverviewMetrics(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const now = new Date();
      const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

      const [
        totalReferrals,
        todayReferrals,
        thisMonthReferrals,
        submittedCount,
        underReviewCount,
        shortlistedCount,
        interviewCount,
        selectedCount,
        rejectedCount,
        withdrawnCount,
        closedCount,
        openJobsCount,
        totalCandidatesCount
      ] = await Promise.all([
        Referral.countDocuments(),
        Referral.countDocuments({ createdAt: { $gte: startOfToday } }),
        Referral.countDocuments({ createdAt: { $gte: startOfMonth } }),
        Referral.countDocuments({ status: 'SUBMITTED' }),
        Referral.countDocuments({ status: 'UNDER_REVIEW' }),
        Referral.countDocuments({ status: 'SHORTLISTED' }),
        Referral.countDocuments({ status: 'INTERVIEW' }),
        Referral.countDocuments({ status: 'SELECTED' }),
        Referral.countDocuments({ status: 'REJECTED' }),
        Referral.countDocuments({ status: 'WITHDRAWN' }),
        Referral.countDocuments({ status: 'CLOSED' }),
        Job.countDocuments({ status: 'OPEN' }),
        Candidate.countDocuments()
      ]);

      // Status distribution for Pie Charts
      const statusDistribution = [
        { name: 'Submitted', count: submittedCount, color: '#3b82f6' },
        { name: 'Under Review', count: underReviewCount, color: '#f59e0b' },
        { name: 'Shortlisted', count: shortlistedCount, color: '#8b5cf6' },
        { name: 'Interview', count: interviewCount, color: '#06b6d4' },
        { name: 'Selected', count: selectedCount, color: '#10b981' },
        { name: 'Rejected', count: rejectedCount, color: '#ef4444' }
      ];

      // Monthly Trend (past 6 months)
      const monthlyTrend = [];
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const nextD = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
        const count = await Referral.countDocuments({
          createdAt: { $gte: d, $lt: nextD }
        });
        const selected = await Referral.countDocuments({
          status: 'SELECTED',
          createdAt: { $gte: d, $lt: nextD }
        });
        monthlyTrend.push({
          month: `${monthNames[d.getMonth()]} ${d.getFullYear().toString().slice(-2)}`,
          referrals: count,
          selected
        });
      }

      // Top Jobs by Referral Volume
      const jobs = await Job.find().sort({ currentReferralCount: -1 }).limit(6);
      const jobWiseReferrals = jobs.map((j) => ({
        jobTitle: j.title.length > 20 ? `${j.title.slice(0, 18)}...` : j.title,
        referrals: j.currentReferralCount,
        capacity: j.referralCapacity,
        remaining: Math.max(0, j.referralCapacity - j.currentReferralCount)
      }));

      // Conversion rates
      const selectionRate = totalReferrals > 0 ? Math.round((selectedCount / totalReferrals) * 100) : 0;
      const reviewPending = submittedCount + underReviewCount;

      res.status(200).json({
        success: true,
        data: {
          summary: {
            totalReferrals,
            todayReferrals,
            thisMonthReferrals,
            reviewPending,
            shortlistedCount,
            interviewCount,
            selectedCount,
            rejectedCount,
            selectionRate,
            openJobsCount,
            totalCandidatesCount
          },
          statusDistribution,
          monthlyTrend,
          jobWiseReferrals
        }
      });
    } catch (err) {
      next(err);
    }
  },

  /**
   * Admin: Export Referrals to CSV
   */
  async exportReferralsCsv(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { status, jobId, startDate, endDate } = req.query;

      const filter: any = {};
      if (status && status !== 'ALL') filter.status = status;
      if (jobId && jobId !== 'ALL') filter.jobId = jobId;
      if (startDate || endDate) {
        filter.createdAt = {};
        if (startDate) filter.createdAt.$gte = new Date(startDate as string);
        if (endDate) filter.createdAt.$lte = new Date(endDate as string);
      }

      const referrals = await Referral.find(filter)
        .populate('jobId', 'title department')
        .populate('candidateId', 'name email phone location experience qualification')
        .populate('referrerId', 'name email phone relationship')
        .sort({ createdAt: -1 });

      // Build CSV
      const headers = [
        'Referral ID',
        'Submission Date',
        'Status',
        'Candidate Name',
        'Candidate Email',
        'Candidate Phone',
        'Candidate Experience (Yrs)',
        'Candidate Qualification',
        'Job Title',
        'Department',
        'Referrer Name',
        'Referrer Email',
        'Referrer Phone',
        'Relationship'
      ];

      const rows = referrals.map((r) => {
        const j = r.jobId as any;
        const c = r.candidateId as any;
        const ref = r.referrerId as any;

        const escape = (val: any) => `"${(val || '').toString().replace(/"/g, '""')}"`;

        return [
          escape(r.referralId),
          escape(r.submittedAt?.toISOString()?.slice(0, 10)),
          escape(r.status),
          escape(c?.name),
          escape(c?.email),
          escape(c?.phone),
          escape(c?.experience),
          escape(c?.qualification),
          escape(j?.title),
          escape(j?.department),
          escape(ref?.name),
          escape(ref?.email),
          escape(ref?.phone),
          escape(ref?.relationship)
        ].join(',');
      });

      const csvContent = [headers.join(','), ...rows].join('\r\n');

      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="referrals_report_${new Date().toISOString().slice(0, 10)}.csv"`
      );
      res.status(200).send(csvContent);
    } catch (err) {
      next(err);
    }
  }
};
