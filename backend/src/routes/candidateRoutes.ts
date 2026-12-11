import { Router } from 'express';
import { candidateController } from '../controllers/candidateController';
import { authenticateAdmin } from '../middleware/authMiddleware';

const router = Router();

router.get('/', authenticateAdmin, candidateController.getCandidates);
router.get('/:id', authenticateAdmin, candidateController.getCandidateById);

export default router;
