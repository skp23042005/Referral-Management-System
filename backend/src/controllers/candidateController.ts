import { Response, NextFunction } from 'express';
import { Candidate } from '../models/Candidate';
import { Referral } from '../models/Referral';
import { AuthenticatedRequest } from '../middleware/authMiddleware';

export const candidateController = {
  /**
   * Admin: List candidates with referral metrics and search
   */
  async getCandidates(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { search, page = '1', limit = '15' } = req.query;

      const pageNum = Math.max(1, parseInt(page as string, 10) || 1);
      const limitNum = Math.min(100, Math.max(1, parseInt(limit as string, 10) || 15));
      const skip = (pageNum - 1) * limitNum;

      const filter: any = {};
      if (search && typeof search === 'string' && search.trim() !== '') {
        const searchRegex = new RegExp(search.trim(), 'i');
        filter.$or = [
          { name: searchRegex },
          { email: searchRegex },
          { phone: searchRegex },
          { skills: { $in: [searchRegex] } },
          { currentJobTitle: searchRegex }
        ];
      }

      const total = await Candidate.countDocuments(filter);
      const candidates = await Candidate.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum);

      // Aggregate referral count and latest status for each candidate
      const candidateList = await Promise.all(
        candidates.map(async (cand) => {
          const referrals = await Referral.find({ candidateId: cand._id })
            .populate('jobId', 'title')
            .sort({ createdAt: -1 });

          return {
            ...cand.toObject(),
            referralCount: referrals.length,
            latestStatus: referrals[0]?.status || 'NONE',
            latestJobTitle: (referrals[0]?.jobId as any)?.title || 'N/A'
          };
        })
      );

      res.status(200).json({
        success: true,
        data: candidateList,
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
  },

  /**
   * Admin: Get single candidate profile
   */
  async getCandidateById(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const candidate = await Candidate.findById(id);

      if (!candidate) {
        res.status(404).json({ success: false, message: 'Candidate not found.' });
        return;
      }

      const referrals = await Referral.find({ candidateId: candidate._id })
        .populate('jobId')
        .populate('referrerId')
        .sort({ createdAt: -1 });

      res.status(200).json({
        success: true,
        data: {
          candidate,
          referrals
        }
      });
    } catch (err) {
      next(err);
    }
  }
};
