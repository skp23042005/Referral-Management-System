import { Router } from 'express';
import { settingsController } from '../controllers/settingsController';
import { authenticateAdmin } from '../middleware/authMiddleware';

const router = Router();

router.get('/', settingsController.getSettings);
router.put('/', authenticateAdmin, settingsController.updateSettings);

export default router;
