import { Router } from 'express';
import { listUsers } from '../controllers/userController.js';
import { ROLES } from '../models/User.js';
import { authMiddleware } from '../middleware/auth.js';
import { roleMiddleware } from '../middleware/role.js';

const router = Router();

router.use(authMiddleware);
router.get('/', roleMiddleware(ROLES.ADMIN), listUsers);

export default router;
