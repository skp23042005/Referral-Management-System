import { Router } from 'express';
import { adminReportController } from '../controllers/adminReportController';
import { authenticateAdmin } from '../middleware/authMiddleware';

const router = Router();

router.get('/overview', authenticateAdmin, adminReportController.getOverviewMetrics);
router.get('/export', authenticateAdmin, adminReportController.exportReferralsCsv);

export default router;
