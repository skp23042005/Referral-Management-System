import { Response, NextFunction } from 'express';
import { Referrer } from '../models/Referrer';
import { Referral } from '../models/Referral';
import { AuthenticatedRequest } from '../middleware/authMiddleware';

export const referrerController = {
  /**
   * Admin: List referrers with performance statistics
   */
  async getReferrers(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { search, page = '1', limit = '15' } = req.query;

      const pageNum = Math.max(1, parseInt(page as string, 10) || 1);
      const limitNum = Math.min(100, Math.max(1, parseInt(limit as string, 10) || 15));
      const skip = (pageNum - 1) * limitNum;

      const filter: any = {};
      if (search && typeof search === 'string' && search.trim() !== '') {
        const searchRegex = new RegExp(search.trim(), 'i');
        filter.$or = [{ name: searchRegex }, { email: searchRegex }, { phone: searchRegex }];
      }

      const total = await Referrer.countDocuments(filter);
      const referrers = await Referrer.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum);

      // Aggregate statistics for each referrer
      const referrerStats = await Promise.all(
        referrers.map(async (ref) => {
          const totalReferrals = await Referral.countDocuments({ referrerId: ref._id });
          const selectedCount = await Referral.countDocuments({ referrerId: ref._id, status: 'SELECTED' });
          const pendingCount = await Referral.countDocuments({
            referrerId: ref._id,
            status: { $in: ['SUBMITTED', 'UNDER_REVIEW', 'SHORTLISTED', 'INTERVIEW'] }
          });
          const successRate = totalReferrals > 0 ? Math.round((selectedCount / totalReferrals) * 100) : 0;

          return {
            ...ref.toObject(),
            totalReferrals,
            selectedCount,
            pendingCount,
            successRate
          };
        })
      );

      res.status(200).json({
        success: true,
        data: referrerStats,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages: Math.ceil(total / limitNum)
        }
      });
    } catch (err) {
      next(err);
    }
  }
};
