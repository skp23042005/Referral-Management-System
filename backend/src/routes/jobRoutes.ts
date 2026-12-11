import { Router } from 'express';
import { jobController } from '../controllers/jobController';
import { authenticateAdmin } from '../middleware/authMiddleware';

const router = Router();

// Public routes
router.get('/', jobController.getPublicJobs);
router.get('/:id', jobController.getJobById);
router.get('/:id/availability', jobController.getJobAvailability);

// Admin routes
router.post('/', authenticateAdmin, jobController.createJob);
router.put('/:id', authenticateAdmin, jobController.updateJob);
router.put('/:id/capacity', authenticateAdmin, jobController.updateJobCapacity);
router.delete('/:id', authenticateAdmin, jobController.deleteJob);

export default router;
