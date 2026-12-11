import { Router } from 'express';
import { contactController } from '../controllers/contactController';
import { authenticateAdmin } from '../middleware/authMiddleware';

const router = Router();

router.post('/', contactController.submitContact);
router.get('/', authenticateAdmin, contactController.getMessages);
router.put('/:id', authenticateAdmin, contactController.updateMessageStatus);

export default router;
