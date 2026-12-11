import { Router } from 'express';
import { adminAuthController } from '../controllers/adminAuthController';
import { authenticateAdmin } from '../middleware/authMiddleware';

const router = Router();

router.post('/login', adminAuthController.login);
router.post('/logout', authenticateAdmin, adminAuthController.logout);
router.get('/me', authenticateAdmin, adminAuthController.getMe);

export default router;
