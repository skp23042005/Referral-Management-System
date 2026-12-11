import { Router } from 'express';
import { referrerController } from '../controllers/referrerController';
import { authenticateAdmin } from '../middleware/authMiddleware';

const router = Router();

router.get('/', authenticateAdmin, referrerController.getReferrers);

export default router;
