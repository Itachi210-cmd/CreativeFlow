import { Router } from 'express';
import { createUser, createUserSchema, listUsers } from '../controllers/userController.js';
import { ROLES } from '../models/User.js';
import { authMiddleware } from '../middleware/auth.js';
import { roleMiddleware } from '../middleware/role.js';
import { validateBody } from '../middleware/validate.js';

const router = Router();

router.use(authMiddleware);
router.use(roleMiddleware(ROLES.ADMIN));

router.get('/', listUsers);
router.post('/', validateBody(createUserSchema), createUser);

export default router;
