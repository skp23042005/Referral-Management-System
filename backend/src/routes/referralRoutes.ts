import { Router } from 'express';
import { referralController } from '../controllers/referralController';
import { uploadResume } from '../config/upload';
import { submissionLimiter, trackingLimiter } from '../middleware/rateLimiter';
import { authenticateAdmin } from '../middleware/authMiddleware';

const router = Router();

// Public routes
router.post(
  '/',
  submissionLimiter,
  uploadResume.single('resume'),
  referralController.submitReferral
);
router.post('/track', trackingLimiter, referralController.trackReferral);
router.get('/receipt/:referralId', referralController.getReceiptData);

// Admin routes
router.get('/', authenticateAdmin, referralController.getAdminReferrals);
router.get('/:id', authenticateAdmin, referralController.getAdminReferralById);
router.put('/:id/status', authenticateAdmin, referralController.updateReferralStatus);
router.delete('/:id', authenticateAdmin, referralController.deleteReferral);

export default router;
