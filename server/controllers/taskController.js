import mongoose from 'mongoose';
import { z } from 'zod';
import { ROLES, User } from '../models/User.js';
import { REFERENCE_TYPES, TASK_STATUSES, Task } from '../models/Task.js';
import {
  assertCanEditReferences,
  assertTaskReadAccess,
  createInitialTaskData,
  transitionTask,
} from '../services/workflowService.js';
import { AppError } from '../utils/AppError.js';

const objectIdSchema = z
  .string()
  .trim()
  .refine((val) => mongoose.isValidObjectId(val), 'Invalid user ID format');

const httpUrlSchema = z
  .string()
  .trim()
  .url('Reference URL must be a valid URL')
  .refine((val) => {
    try {
      const parsed = new URL(val);
      return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch {
      return false;
    }
  }, 'Reference URL must start with http:// or https://');

export const createTaskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Title is required')
    .max(200, 'Title cannot exceed 200 characters'),
  description: z
    .string()
    .trim()
    .min(1, 'Description is required')
    .max(2000, 'Description cannot exceed 2000 characters'),
  assignedSME: objectIdSchema,
});

export const updateReferencesSchema = z.object({
  references: z
    .array(
      z.object({
        type: z.enum(REFERENCE_TYPES, {
          errorMap: () => ({ message: 'Reference type must be image, video, or link' }),
        }),
        url: httpUrlSchema,
        note: z.string().trim().max(500, 'Note cannot exceed 500 characters').optional().default(''),
      })
    )
    .max(20, 'A task cannot have more than 20 references'),
});

export const reviewReferencesSchema = z.object({
  decision: z.enum(['APPROVE', 'REJECT'], {
    errorMap: () => ({ message: 'Decision must be APPROVE or REJECT' }),
  }),
  reason: z.string().trim().max(1000, 'Reason cannot exceed 1000 characters').optional().default(''),
});

export const assignDesignerSchema = z.object({
  designerId: objectIdSchema,
});

const POPULATE_FIELDS = [
  { path: 'createdBy', select: 'name email role' },
  { path: 'assignedSME', select: 'name email role' },
  { path: 'assignedDesigner', select: 'name email role' },
  { path: 'history.actor', select: 'name email role' },
];

function validateObjectIdParam(id) {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError(`Invalid task ID: ${id}`, 400, 'INVALID_ID');
  }
}

async function findTaskOrThrow(id) {
  validateObjectIdParam(id);
  const task = await Task.findById(id).populate(POPULATE_FIELDS);
  if (!task) {
    throw new AppError('Task not found', 404, 'NOT_FOUND');
  }
  return task;
}

export async function createTask(req, res, next) {
  try {
    const { title, description, assignedSME } = req.body;

    const smeUser = await User.findById(assignedSME);
    if (!smeUser) {
      throw new AppError('Assigned SME user not found', 404, 'NOT_FOUND');
    }
    if (smeUser.role !== ROLES.SME || !smeUser.isActive) {
      throw new AppError('Assigned user must be an active SME', 400, 'VALIDATION_ERROR');
    }

    const task = await Task.create(
      createInitialTaskData({
        title,
        description,
        assignedSME: smeUser._id,
        createdBy: req.user._id,
      })
    );

    await task.populate(POPULATE_FIELDS);

    res.status(201).json({
      success: true,
      task: task.toJSON(),
    });
  } catch (err) {
    next(err);
  }
}

export async function listTasks(req, res, next) {
  try {
    const filter = {};

    if (req.user.role === ROLES.SME) {
      filter.assignedSME = req.user._id;
    } else if (req.user.role === ROLES.DES) {
      filter.assignedDesigner = req.user._id;
    }

    if (req.query.status !== undefined && req.query.status !== '') {
      if (!Object.values(TASK_STATUSES).includes(req.query.status)) {
        throw new AppError('Invalid status filter', 400, 'VALIDATION_ERROR');
      }
      filter.status = req.query.status;
    }

    const tasks = await Task.find(filter)
      .populate([
        { path: 'createdBy', select: 'name email role' },
        { path: 'assignedSME', select: 'name email role' },
        { path: 'assignedDesigner', select: 'name email role' },
      ])
      .sort({ updatedAt: -1 });

    res.status(200).json({
      success: true,
      tasks: tasks.map((t) => t.toJSON()),
    });
  } catch (err) {
    next(err);
  }
}

export async function getTaskById(req, res, next) {
  try {
    const task = await findTaskOrThrow(req.params.id);
    assertTaskReadAccess(task, req.user);

    res.status(200).json({
      success: true,
      task: task.toJSON(),
    });
  } catch (err) {
    next(err);
  }
}

export async function updateReferences(req, res, next) {
  try {
    const task = await findTaskOrThrow(req.params.id);
    assertCanEditReferences(task, req.user);

    task.references = req.body.references;
    await task.save();
    await task.populate(POPULATE_FIELDS);

    res.status(200).json({
      success: true,
      task: task.toJSON(),
    });
  } catch (err) {
    next(err);
  }
}

export async function submitReferences(req, res, next) {
  try {
    const task = await findTaskOrThrow(req.params.id);

    transitionTask({
      task,
      targetStatus: TASK_STATUSES.REFERENCE_SUBMITTED,
      actorUser: req.user,
    });

    await task.save();
    await task.populate(POPULATE_FIELDS);

    res.status(200).json({
      success: true,
      task: task.toJSON(),
    });
  } catch (err) {
    next(err);
  }
}

export async function reviewReferences(req, res, next) {
  try {
    const task = await findTaskOrThrow(req.params.id);
    const { decision, reason } = req.body;

    const targetStatus =
      decision === 'APPROVE'
        ? TASK_STATUSES.REFERENCE_APPROVED
        : TASK_STATUSES.REFERENCE_REJECTED;

    transitionTask({
      task,
      targetStatus,
      actorUser: req.user,
      reason,
    });

    await task.save();
    await task.populate(POPULATE_FIELDS);

    res.status(200).json({
      success: true,
      task: task.toJSON(),
    });
  } catch (err) {
    next(err);
  }
}

export async function assignDesigner(req, res, next) {
  try {
    const task = await findTaskOrThrow(req.params.id);
    const { designerId } = req.body;

    const designerUser = await User.findById(designerId);
    if (!designerUser) {
      throw new AppError('Designer user not found', 404, 'NOT_FOUND');
    }
    if (designerUser.role !== ROLES.DES || !designerUser.isActive) {
      throw new AppError('Selected user must be an active Designer', 400, 'VALIDATION_ERROR');
    }

    transitionTask({
      task,
      targetStatus: TASK_STATUSES.DESIGN_IN_PROGRESS,
      actorUser: req.user,
      assignedDesigner: designerUser._id,
    });

    await task.save();
    await task.populate(POPULATE_FIELDS);

    res.status(200).json({
      success: true,
      task: task.toJSON(),
    });
  } catch (err) {
    next(err);
  }
}
