import { Request, Response, NextFunction } from 'express';
import { Job, IJob } from '../models/Job';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { logActivity } from '../services/activityLogger';

export const jobController = {
  /**
   * Public marketplace query with robust filtering, sorting, and pagination
   */
  async getPublicJobs(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const {
        search,
        category,
        domain,
        location,
        workMode,
        experience,
        rewardMin,
        availability,
        sort,
        page = '1',
        limit = '12'
      } = req.query;

      const pageNum = Math.max(1, parseInt(page as string, 10) || 1);
      const limitNum = Math.min(50, Math.max(1, parseInt(limit as string, 10) || 12));
      const skip = (pageNum - 1) * limitNum;

      const filter: any = {};

      // Category quick tabs
      if (category === 'High Reward') {
        filter.referralReward = { $gte: 2000 };
      } else if (category === 'Remote') {
        filter.workMode = 'Remote';
      } else if (category === 'Urgent Hiring') {
        filter.isFeatured = true;
      }

      // Keyword Search
      if (search && typeof search === 'string' && search.trim() !== '') {
        const searchRegex = new RegExp(search.trim(), 'i');
        filter.$or = [
          { title: searchRegex },
          { companyName: searchRegex },
          { department: searchRegex },
          { location: searchRegex },
          { skills: { $in: [searchRegex] } },
          { tags: { $in: [searchRegex] } }
        ];
      }

      // Domain Filter
      if (domain && domain !== 'All') {
        filter.domain = domain;
      }

      // Location Filter
      if (location && typeof location === 'string' && location.trim() !== '') {
        filter.location = new RegExp(location.trim(), 'i');
      }

      // Work Arrangement
      if (workMode && workMode !== 'All') {
        filter.workMode = workMode;
      }

      // Minimum Reward Filter
      if (rewardMin) {
        const minVal = parseInt(rewardMin as string, 10);
        if (!isNaN(minVal) && minVal > 0) {
          filter.referralReward = { $gte: minVal };
        }
      }

      // Experience Filter
      if (experience) {
        if (experience === 'Fresher') {
          filter.experienceMin = 0;
        } else if (experience === '0-2 Years') {
          filter.experienceMin = { $lte: 2 };
        } else if (experience === '2-5 Years') {
          filter.experienceMin = { $gte: 2, $lte: 5 };
        } else if (experience === '5+ Years') {
          filter.experienceMin = { $gte: 5 };
        }
      }

      // Sorting
      let sortOption: any = { createdAt: -1 };
      if (sort === 'newest') {
        sortOption = { createdAt: -1 };
      } else if (sort === 'reward') {
        sortOption = { referralReward: -1 };
      } else if (sort === 'salary') {
        sortOption = { salaryMax: -1 };
      } else if (sort === 'capacity') {
        // Sort by referral capacity descending
        sortOption = { referralCapacity: -1 };
      } else if (sort === 'closingSoon') {
        sortOption = { deadline: 1 };
      }

      const total = await Job.countDocuments(filter);
      const jobs = await Job.find(filter)
        .sort(sortOption)
        .skip(skip)
        .limit(limitNum);

      // Post-filter for availability if specified (since availability relies on virtual logic)
      let formattedJobs: any[] = jobs.map((j) => j.toJSON());

      if (availability && availability !== 'All') {
        const targetAvail = (availability as string).toUpperCase();
        formattedJobs = formattedJobs.filter(
          (j) => j.availabilityStatus === targetAvail
        );
      }

      res.status(200).json({
        success: true,
        data: formattedJobs,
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
   * Public: Get single job details
   */
  async getJobById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const job = await Job.findById(id);

      if (!job) {
        res.status(404).json({
          success: false,
          message: 'Job opening not found.'
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: job.toJSON()
      });
    } catch (err) {
      next(err);
    }
  },

  /**
   * Public: Real-time Live Referral Capacity check
   */
  async getJobAvailability(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const job = await Job.findById(id).select(
        'title referralCapacity currentReferralCount status deadline'
      );

      if (!job) {
        res.status(404).json({
          success: false,
          message: 'Job not found.'
        });
        return;
      }

      const jobJson = job.toJSON() as any;
      res.status(200).json({
        success: true,
        data: {
          jobId: job._id,
          title: job.title,
          capacity: job.referralCapacity,
          submitted: job.currentReferralCount,
          remaining: jobJson.remainingSlots,
          status: jobJson.availabilityStatus,
          isAvailable: jobJson.isAvailable,
          deadline: job.deadline
        }
      });
    } catch (err) {
      next(err);
    }
  },

  /**
   * Admin: Create Job Opening
   */
  async createJob(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const jobData = req.body;
      const job = await Job.create(jobData);

      await logActivity({
        adminId: req.admin?._id,
        adminEmail: req.admin?.email,
        action: 'ADMIN_CREATED_JOB',
        entityType: 'JOB',
        entityId: job._id.toString(),
        description: `Created job opening "${job.title}" with capacity ${job.referralCapacity}.`,
        ipAddress: req.ip
      });

      res.status(201).json({
        success: true,
        message: 'Job opening created successfully.',
        data: job.toJSON()
      });
    } catch (err) {
      next(err);
    }
  },

  /**
   * Admin: Update Job Opening
   */
  async updateJob(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const updateData = req.body;

      const job = await Job.findByIdAndUpdate(id, updateData, {
        new: true,
        runValidators: true
      });

      if (!job) {
        res.status(404).json({
          success: false,
          message: 'Job opening not found.'
        });
        return;
      }

      await logActivity({
        adminId: req.admin?._id,
        adminEmail: req.admin?.email,
        action: 'ADMIN_UPDATED_JOB',
        entityType: 'JOB',
        entityId: job._id.toString(),
        description: `Updated job opening "${job.title}".`,
        ipAddress: req.ip
      });

      res.status(200).json({
        success: true,
        message: 'Job opening updated successfully.',
        data: job.toJSON()
      });
    } catch (err) {
      next(err);
    }
  },

  /**
   * Admin: Adjust Capacity & Slot Controls
   */
  async updateJobCapacity(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const { action, capacityChange, newCapacity, status } = req.body;

      const job = await Job.findById(id);
      if (!job) {
        res.status(404).json({
          success: false,
          message: 'Job opening not found.'
        });
        return;
      }

      if (action === 'SET_CAPACITY' && typeof newCapacity === 'number') {
        if (newCapacity < job.currentReferralCount) {
          res.status(400).json({
            success: false,
            message: `Capacity cannot be set lower than currently accepted referrals (${job.currentReferralCount}).`
          });
          return;
        }
        job.referralCapacity = newCapacity;
      } else if (action === 'INCREMENT' && typeof capacityChange === 'number') {
        const target = job.referralCapacity + capacityChange;
        if (target < job.currentReferralCount) {
          res.status(400).json({
            success: false,
            message: `Capacity cannot fall below current referrals (${job.currentReferralCount}).`
          });
          return;
        }
        job.referralCapacity = Math.max(1, target);
      } else if (action === 'TOGGLE_STATUS' && status) {
        job.status = status;
      }

      // If capacity was increased beyond current count and status was FULL, reset to OPEN
      if (job.status === 'FULL' && job.referralCapacity > job.currentReferralCount) {
        job.status = 'OPEN';
      }

      await job.save();

      await logActivity({
        adminId: req.admin?._id,
        adminEmail: req.admin?.email,
        action: 'ADMIN_UPDATED_CAPACITY',
        entityType: 'JOB',
        entityId: job._id.toString(),
        description: `Adjusted capacity for "${job.title}" to ${job.referralCapacity}, status: ${job.status}.`,
        ipAddress: req.ip
      });

      res.status(200).json({
        success: true,
        message: 'Capacity updated successfully.',
        data: job.toJSON()
      });
    } catch (err) {
      next(err);
    }
  },

  /**
   * Admin: Delete/Archive Job Opening
   */
  async deleteJob(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const job = await Job.findByIdAndDelete(id);

      if (!job) {
        res.status(404).json({
          success: false,
          message: 'Job opening not found.'
        });
        return;
      }

      await logActivity({
        adminId: req.admin?._id,
        adminEmail: req.admin?.email,
        action: 'ADMIN_DELETED_JOB',
        entityType: 'JOB',
        entityId: id,
        description: `Deleted job opening "${job.title}".`,
        ipAddress: req.ip
      });

      res.status(200).json({
        success: true,
        message: 'Job opening deleted successfully.'
      });
    } catch (err) {
      next(err);
    }
  }
};
