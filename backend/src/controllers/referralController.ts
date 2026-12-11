import { Request, Response, NextFunction } from 'express';
import { Job } from '../models/Job';
import { Candidate } from '../models/Candidate';
import { Referrer } from '../models/Referrer';
import { Referral, ReferralStatus } from '../models/Referral';
import { generateReferralId } from '../utils/referralIdGenerator';
import { notificationService } from '../services/notificationService';
import { logActivity } from '../services/activityLogger';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { env } from '../config/env';

export const referralController = {
  /**
   * Public Referral Submission
   * Enforces atomic capacity check, duplicate candidate prevention, and file handling
   */
  async submitReferral(req: Request, res: Response, next: NextFunction): Promise<void> {
    let jobIncremented = false;
    let targetJobId: any = null;

    try {
      const {
        jobId,
        // Referrer details
        referrerName,
        referrerEmail,
        referrerPhone,
        relationship,
        referrerMessage,
        // Candidate details
        candidateName,
        candidateEmail,
        candidatePhone,
        candidateLocation,
        qualification,
        college,
        experience,
        currentJobTitle,
        skills,
        linkedinUrl,
        githubUrl,
        portfolioUrl,
        notes
      } = req.body;

      targetJobId = jobId;

      // 1. Basic validation
      if (!jobId) {
        res.status(400).json({ success: false, message: 'Please select a job position for the referral.' });
        return;
      }
      if (!referrerName || !referrerEmail || !referrerPhone || !relationship) {
        res.status(400).json({ success: false, message: 'Please fill in all required referrer information.' });
        return;
      }
      if (!candidateName || !candidateEmail || !candidatePhone) {
        res.status(400).json({ success: false, message: 'Please fill in required candidate information (Name, Email, Phone).' });
        return;
      }
      if (!req.file) {
        res.status(400).json({ success: false, message: 'Please upload the candidate\'s resume (PDF, DOC, or DOCX).' });
        return;
      }

      const normalizedCandidateEmail = candidateEmail.toLowerCase().trim();
      const normalizedCandidatePhone = candidatePhone.trim();

      // 2. Duplicate Referral Prevention Check
      const existingActiveReferral = await Referral.findOne({
        jobId,
        $or: [
          { candidateEmail: normalizedCandidateEmail },
          { candidatePhone: normalizedCandidatePhone }
        ],
        status: { $ne: 'WITHDRAWN' }
      });

      if (existingActiveReferral) {
        res.status(400).json({
          success: false,
          message: 'This candidate has already been referred for this position.'
        });
        return;
      }

      // 3. Atomic Capacity & Concurrency Protection
      // Atomically find open job and increment ONLY if currentReferralCount < referralCapacity
      const updatedJob = await Job.findOneAndUpdate(
        {
          _id: jobId,
          status: 'OPEN',
          $expr: { $lt: ['$currentReferralCount', '$referralCapacity'] }
        },
        { $inc: { currentReferralCount: 1 } },
        { new: true }
      );

      if (!updatedJob) {
        // Find whether the job doesn't exist, deadline passed, or capacity is full
        const jobCheck = await Job.findById(jobId);
        if (!jobCheck) {
          res.status(404).json({ success: false, message: 'The selected job opening was not found.' });
          return;
        }
        if (jobCheck.status !== 'OPEN') {
          res.status(400).json({ success: false, message: `This referral opportunity is currently ${jobCheck.status.toLowerCase()}.` });
          return;
        }
        if (jobCheck.deadline && new Date() > jobCheck.deadline) {
          res.status(400).json({ success: false, message: 'The referral deadline for this position has passed.' });
          return;
        }
        res.status(400).json({
          success: false,
          message: 'This referral opportunity is currently full. Referral capacity reached.'
        });
        return;
      }

      jobIncremented = true;

      // If job capacity reached exactly, mark job status as FULL
      if (updatedJob.currentReferralCount >= updatedJob.referralCapacity) {
        updatedJob.status = 'FULL';
        await updatedJob.save();
      }

      // 4. Parse Skills if passed as comma separated or JSON string
      let parsedSkills: string[] = [];
      if (Array.isArray(skills)) {
        parsedSkills = skills;
      } else if (typeof skills === 'string') {
        try {
          parsedSkills = JSON.parse(skills);
        } catch {
          parsedSkills = skills.split(',').map((s) => s.trim()).filter(Boolean);
        }
      }

      // 5. Store Candidate
      const resumeUrl = `/uploads/resumes/${req.file.filename}`;
      const candidate = await Candidate.create({
        name: candidateName.trim(),
        email: normalizedCandidateEmail,
        phone: normalizedCandidatePhone,
        location: candidateLocation,
        qualification,
        college,
        experience: Number(experience) || 0,
        currentJobTitle,
        skills: parsedSkills,
        linkedinUrl,
        githubUrl,
        portfolioUrl,
        resumeUrl,
        resumeOriginalName: req.file.originalname
      });

      // 6. Store Referrer
      const referrer = await Referrer.create({
        name: referrerName.trim(),
        email: referrerEmail.toLowerCase().trim(),
        phone: referrerPhone.trim(),
        relationship,
        message: referrerMessage
      });

      // 7. Generate Unique Referral ID
      const referralId = await generateReferralId();

      // 8. Create Referral
      const referral = await Referral.create({
        referralId,
        referrerId: referrer._id,
        candidateId: candidate._id,
        jobId: updatedJob._id,
        candidateEmail: normalizedCandidateEmail,
        candidatePhone: normalizedCandidatePhone,
        status: 'SUBMITTED',
        statusHistory: [
          {
            status: 'SUBMITTED',
            changedBy: referrerName.trim(),
            note: 'Referral submitted via web portal.',
            timestamp: new Date()
          }
        ],
        notes
      });

      // 9. Dispatch notifications (Async, safe)
      const trackingUrl = `${env.CLIENT_URL}/track-referral?referralId=${referralId}`;
      notificationService.sendReferralConfirmation({
        referralId,
        referrerName: referrer.name,
        referrerEmail: referrer.email,
        candidateName: candidate.name,
        jobTitle: updatedJob.title,
        status: 'SUBMITTED',
        trackingUrl
      });

      res.status(201).json({
        success: true,
        message: 'Referral submitted successfully.',
        data: {
          referralId: referral.referralId,
          candidateName: candidate.name,
          candidateEmail: candidate.email,
          jobId: updatedJob._id,
          jobTitle: updatedJob.title,
          companyName: updatedJob.companyName,
          status: referral.status,
          submittedAt: referral.submittedAt,
          trackingUrl
        }
      });
    } catch (err: any) {
      // Rollback job count if error happened after incrementing
      if (jobIncremented && targetJobId) {
        await Job.findByIdAndUpdate(targetJobId, {
          $inc: { currentReferralCount: -1 },
          $set: { status: 'OPEN' }
        });
      }
      next(err);
    }
  },

  /**
   * Public Secure Referral Tracking
   * Requires Referral ID + (Phone OR Email) to prevent enumeration attacks
   */
  async trackReferral(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { referralId, verificationContact } = req.body;

      if (!referralId || !verificationContact) {
        res.status(400).json({
          success: false,
          message: 'Please provide both your Referral ID and registered phone number or email.'
        });
        return;
      }

      const cleanReferralId = referralId.trim().toUpperCase();
      const cleanContact = verificationContact.trim().toLowerCase();

      const referral = await Referral.findOne({ referralId: cleanReferralId })
        .populate('jobId', 'title department companyName location workMode')
        .populate('candidateId', 'name qualification experience')
        .populate('referrerId', 'name relationship');

      if (!referral) {
        res.status(404).json({
          success: false,
          message: 'No referral found matching the provided Referral ID.'
        });
        return;
      }

      // Verify contact against candidate email, candidate phone, referrer email, or referrer phone
      const cand = referral.candidateId as any;
      const ref = referral.referrerId as any;

      const matchesCandidate =
        referral.candidateEmail.toLowerCase() === cleanContact ||
        referral.candidatePhone.toLowerCase() === cleanContact;

      const matchesReferrer =
        (ref && ref.email && ref.email.toLowerCase() === cleanContact) ||
        (ref && ref.phone && ref.phone.toLowerCase() === cleanContact);

      if (!matchesCandidate && !matchesReferrer) {
        res.status(401).json({
          success: false,
          message: 'The email or phone number provided does not match our records for this Referral ID.'
        });
        return;
      }

      // Return public-safe progress information
      res.status(200).json({
        success: true,
        data: {
          referralId: referral.referralId,
          candidateName: cand?.name,
          position: (referral.jobId as any)?.title,
          department: (referral.jobId as any)?.department,
          companyName: (referral.jobId as any)?.companyName,
          location: (referral.jobId as any)?.location,
          status: referral.status,
          statusHistory: referral.statusHistory,
          submittedAt: referral.submittedAt,
          updatedAt: referral.updatedAt
        }
      });
    } catch (err) {
      next(err);
    }
  },

  /**
   * Public: Download/Print Referral Acknowledgement Receipt Data
   */
  async getReceiptData(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { referralId } = req.params;
      const referral = await Referral.findOne({ referralId: referralId.trim().toUpperCase() })
        .populate('jobId')
        .populate('candidateId')
        .populate('referrerId');

      if (!referral) {
        res.status(404).json({
          success: false,
          message: 'Referral acknowledgement not found.'
        });
        return;
      }

      const job = referral.jobId as any;
      const candidate = referral.candidateId as any;
      const referrer = referral.referrerId as any;

      res.status(200).json({
        success: true,
        data: {
          organization: {
            name: 'ReferralPro Corporate Careers',
            email: env.DEFAULT_ADMIN_EMAIL,
            phone: '+1 (800) 555-0199',
            address: '100 Innovation Boulevard, Tech Park, Suite 400, San Francisco, CA'
          },
          referral: {
            referralId: referral.referralId,
            submissionDate: referral.submittedAt,
            status: referral.status
          },
          job: {
            title: job?.title,
            department: job?.department,
            location: job?.location,
            employmentType: job?.employmentType,
            referralReward: job?.referralReward,
            rewardCurrency: job?.rewardCurrency
          },
          referrer: {
            name: referrer?.name,
            relationship: referrer?.relationship,
            emailMasked: referrer?.email?.replace(/(.{2})(.*)(?=@)/, '$1***')
          },
          candidate: {
            name: candidate?.name,
            location: candidate?.location,
            qualification: candidate?.qualification,
            experience: candidate?.experience,
            emailMasked: candidate?.email?.replace(/(.{2})(.*)(?=@)/, '$1***')
          }
        }
      });
    } catch (err) {
      next(err);
    }
  },

  /**
   * Admin: List referrals with search, filter, and pagination
   */
  async getAdminReferrals(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { search, status, jobId, page = '1', limit = '15', sort = 'newest' } = req.query;

      const pageNum = Math.max(1, parseInt(page as string, 10) || 1);
      const limitNum = Math.min(100, Math.max(1, parseInt(limit as string, 10) || 15));
      const skip = (pageNum - 1) * limitNum;

      const filter: any = {};

      if (status && status !== 'ALL') {
        filter.status = status;
      }

      if (jobId && jobId !== 'ALL') {
        filter.jobId = jobId;
      }

      if (search && typeof search === 'string' && search.trim() !== '') {
        const searchRegex = new RegExp(search.trim(), 'i');
        filter.$or = [
          { referralId: searchRegex },
          { candidateEmail: searchRegex },
          { candidatePhone: searchRegex }
        ];
      }

      const total = await Referral.countDocuments(filter);
      const referrals = await Referral.find(filter)
        .populate('jobId', 'title department companyName referralCapacity currentReferralCount')
        .populate('candidateId', 'name email phone location experience qualification resumeUrl skills')
        .populate('referrerId', 'name email phone relationship')
        .sort(sort === 'oldest' ? { createdAt: 1 } : { createdAt: -1 })
        .skip(skip)
        .limit(limitNum);

      res.status(200).json({
        success: true,
        data: referrals,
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
   * Admin: Get single referral details
   */
  async getAdminReferralById(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const referral = await Referral.findById(id)
        .populate('jobId')
        .populate('candidateId')
        .populate('referrerId');

      if (!referral) {
        res.status(404).json({
          success: false,
          message: 'Referral record not found.'
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: referral
      });
    } catch (err) {
      next(err);
    }
  },

  /**
   * Admin: Update Referral Status (State Machine transition)
   */
  async updateReferralStatus(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const { status, note } = req.body;

      const validStatuses: ReferralStatus[] = [
        'SUBMITTED',
        'UNDER_REVIEW',
        'SHORTLISTED',
        'INTERVIEW',
        'SELECTED',
        'REJECTED',
        'WITHDRAWN',
        'CLOSED'
      ];

      if (!validStatuses.includes(status)) {
        res.status(400).json({
          success: false,
          message: `Invalid referral status. Valid values: ${validStatuses.join(', ')}`
        });
        return;
      }

      const referral = await Referral.findById(id)
        .populate('jobId')
        .populate('candidateId')
        .populate('referrerId');

      if (!referral) {
        res.status(404).json({
          success: false,
          message: 'Referral not found.'
        });
        return;
      }

      const oldStatus = referral.status;
      referral.status = status;
      referral.statusHistory.push({
        status,
        changedBy: req.admin?.name || 'Admin',
        note: note || `Status changed from ${oldStatus} to ${status}.`,
        timestamp: new Date()
      });

      await referral.save();

      // Log admin activity
      await logActivity({
        adminId: req.admin?._id,
        adminEmail: req.admin?.email,
        action: 'ADMIN_CHANGED_REFERRAL_STATUS',
        entityType: 'REFERRAL',
        entityId: referral.referralId,
        description: `Changed status of ${referral.referralId} from ${oldStatus} to ${status}.`,
        ipAddress: req.ip
      });

      // Send status update notification to referrer
      const referrer = referral.referrerId as any;
      const candidate = referral.candidateId as any;
      const job = referral.jobId as any;

      if (referrer && referrer.email) {
        notificationService.sendStatusUpdateNotification(
          referrer.email,
          referrer.name,
          candidate?.name || 'Candidate',
          job?.title || 'Job Opening',
          referral.referralId,
          status,
          note
        );
      }

      res.status(200).json({
        success: true,
        message: `Referral status updated to ${status}.`,
        data: referral
      });
    } catch (err) {
      next(err);
    }
  },

  /**
   * Admin: Delete or Withdraw Referral
   */
  async deleteReferral(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const referral = await Referral.findById(id);

      if (!referral) {
        res.status(404).json({
          success: false,
          message: 'Referral not found.'
        });
        return;
      }

      // Decrement job referral count to release the slot
      await Job.findByIdAndUpdate(referral.jobId, {
        $inc: { currentReferralCount: -1 },
        $set: { status: 'OPEN' }
      });

      await Referral.findByIdAndDelete(id);

      await logActivity({
        adminId: req.admin?._id,
        adminEmail: req.admin?.email,
        action: 'ADMIN_DELETED_REFERRAL',
        entityType: 'REFERRAL',
        entityId: referral.referralId,
        description: `Deleted referral ${referral.referralId} and restored job capacity slot.`,
        ipAddress: req.ip
      });

      res.status(200).json({
        success: true,
        message: 'Referral deleted and capacity slot released.'
      });
    } catch (err) {
      next(err);
    }
  }
};
