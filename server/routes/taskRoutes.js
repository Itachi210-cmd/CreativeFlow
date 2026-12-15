import { Router } from 'express';
import {
  assignDesigner,
  assignDesignerSchema,
  createTask,
  createTaskSchema,
  getTaskById,
  listTasks,
  reviewReferences,
  reviewReferencesSchema,
  submitReferences,
  updateReferences,
  updateReferencesSchema,
} from '../controllers/taskController.js';
import { ROLES } from '../models/User.js';
import { authMiddleware } from '../middleware/auth.js';
import { roleMiddleware } from '../middleware/role.js';
import { validateBody } from '../middleware/validate.js';

const router = Router();

router.use(authMiddleware);

router.post('/', roleMiddleware(ROLES.ADMIN), validateBody(createTaskSchema), createTask);
router.get('/', listTasks);
router.get('/:id', getTaskById);
router.put(
  '/:id/references',
  roleMiddleware(ROLES.SME),
  validateBody(updateReferencesSchema),
  updateReferences
);
router.post('/:id/references/submit', roleMiddleware(ROLES.SME), submitReferences);
router.post(
  '/:id/references/review',
  roleMiddleware(ROLES.ADMIN),
  validateBody(reviewReferencesSchema),
  reviewReferences
);
router.post(
  '/:id/assign-designer',
  roleMiddleware(ROLES.ADMIN),
  validateBody(assignDesignerSchema),
  assignDesigner
);

export default router;
