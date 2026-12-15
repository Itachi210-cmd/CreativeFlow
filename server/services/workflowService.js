import { ROLES } from '../models/User.js';
import { TASK_STATUSES } from '../models/Task.js';
import { AppError } from '../utils/AppError.js';

export const TRANSITIONS = Object.freeze({
  [TASK_STATUSES.CREATED]: {
    actor: ROLES.SME,
    allowed: [TASK_STATUSES.REFERENCE_SUBMITTED],
  },
  [TASK_STATUSES.REFERENCE_REJECTED]: {
    actor: ROLES.SME,
    allowed: [TASK_STATUSES.REFERENCE_SUBMITTED],
  },
  [TASK_STATUSES.REFERENCE_SUBMITTED]: {
    actor: ROLES.ADMIN,
    allowed: [TASK_STATUSES.REFERENCE_APPROVED, TASK_STATUSES.REFERENCE_REJECTED],
  },
  [TASK_STATUSES.REFERENCE_APPROVED]: {
    actor: ROLES.ADMIN,
    allowed: [TASK_STATUSES.DESIGN_IN_PROGRESS],
  },
  [TASK_STATUSES.DESIGN_IN_PROGRESS]: {
    actor: ROLES.DES,
    allowed: [TASK_STATUSES.DESIGN_SUBMITTED],
  },
  [TASK_STATUSES.DESIGN_REJECTED_BY_SME]: {
    actor: ROLES.DES,
    allowed: [TASK_STATUSES.DESIGN_SUBMITTED],
  },
  [TASK_STATUSES.DESIGN_REJECTED_BY_ADMIN]: {
    actor: ROLES.DES,
    allowed: [TASK_STATUSES.DESIGN_SUBMITTED],
  },
  [TASK_STATUSES.DESIGN_SUBMITTED]: {
    actor: ROLES.SME,
    allowed: [TASK_STATUSES.SME_APPROVED, TASK_STATUSES.DESIGN_REJECTED_BY_SME],
  },
  [TASK_STATUSES.SME_APPROVED]: {
    actor: ROLES.ADMIN,
    allowed: [TASK_STATUSES.COMPLETED, TASK_STATUSES.DESIGN_REJECTED_BY_ADMIN],
  },
});

const REJECTION_STATUSES = new Set([
  TASK_STATUSES.REFERENCE_REJECTED,
  TASK_STATUSES.DESIGN_REJECTED_BY_SME,
  TASK_STATUSES.DESIGN_REJECTED_BY_ADMIN,
]);

const REFERENCE_EDITABLE_STATUSES = new Set([
  TASK_STATUSES.CREATED,
  TASK_STATUSES.REFERENCE_REJECTED,
]);

const UNAPPROVED_REFERENCE_STATUSES = new Set([
  TASK_STATUSES.CREATED,
  TASK_STATUSES.REFERENCE_SUBMITTED,
  TASK_STATUSES.REFERENCE_REJECTED,
]);

function getIdString(value) {
  if (!value) return '';
  if (typeof value === 'string') return value;
  if (value._id) return value._id.toString();
  return value.toString();
}

export function assertTaskReadAccess(task, actorUser) {
  if (actorUser.role === ROLES.ADMIN) return;

  const actorId = getIdString(actorUser._id);
  if (actorUser.role === ROLES.SME && getIdString(task.assignedSME) === actorId) return;
  if (actorUser.role === ROLES.DES && getIdString(task.assignedDesigner) === actorId) return;

  throw new AppError('You do not have permission to view this task', 403, 'FORBIDDEN');
}

export function serializeTaskForRole(task, role) {
  const json = typeof task.toJSON === 'function' ? task.toJSON() : { ...task };

  // Designers may see references only after they have been approved
  if (role === ROLES.DES && UNAPPROVED_REFERENCE_STATUSES.has(json.status)) {
    json.references = [];
  }

  return json;
}

export function assertCanEditReferences(task, actorUser) {
  if (actorUser.role !== ROLES.SME) {
    throw new AppError('Only the assigned SME can edit references', 403, 'FORBIDDEN');
  }

  if (getIdString(task.assignedSME) !== getIdString(actorUser._id)) {
    throw new AppError('You can only edit references on tasks assigned to you', 403, 'FORBIDDEN');
  }

  if (!REFERENCE_EDITABLE_STATUSES.has(task.status)) {
    throw new AppError(
      `References cannot be edited while task is in ${task.status} status`,
      409,
      'INVALID_TRANSITION'
    );
  }
}

export function createInitialTaskData({ title, description, assignedSME, createdBy }) {
  return {
    title,
    description,
    createdBy,
    assignedSME,
    status: TASK_STATUSES.CREATED,
    history: [
      {
        from: null,
        to: TASK_STATUSES.CREATED,
        actor: createdBy,
        reason: '',
        at: new Date(),
      },
    ],
  };
}

export function transitionTask({
  task,
  targetStatus,
  actorUser,
  reason = '',
  assignedDesigner,
  creative,
}) {
  const rule = TRANSITIONS[task.status];

  if (!rule || !rule.allowed.includes(targetStatus)) {
    throw new AppError(
      `Invalid status transition from ${task.status} to ${targetStatus}`,
      409,
      'INVALID_TRANSITION'
    );
  }

  if (actorUser.role !== rule.actor) {
    throw new AppError(
      `Role ${actorUser.role} is not permitted to transition from ${task.status}`,
      403,
      'FORBIDDEN'
    );
  }

  const actorId = getIdString(actorUser._id);
  if (rule.actor === ROLES.SME && getIdString(task.assignedSME) !== actorId) {
    throw new AppError('You can only act on tasks assigned to you', 403, 'FORBIDDEN');
  }

  if (rule.actor === ROLES.DES && getIdString(task.assignedDesigner) !== actorId) {
    throw new AppError('You can only act on tasks assigned to you', 403, 'FORBIDDEN');
  }

  const trimmedReason = typeof reason === 'string' ? reason.trim() : '';
  if (REJECTION_STATUSES.has(targetStatus) && !trimmedReason) {
    throw new AppError('Rejection reason is required', 400, 'VALIDATION_ERROR');
  }

  if (
    targetStatus === TASK_STATUSES.REFERENCE_SUBMITTED &&
    (!Array.isArray(task.references) || task.references.length === 0)
  ) {
    throw new AppError(
      'At least one reference is required before submitting for review',
      400,
      'VALIDATION_ERROR'
    );
  }

  if (targetStatus === TASK_STATUSES.DESIGN_IN_PROGRESS) {
    if (!assignedDesigner) {
      throw new AppError('Designer selection is required', 400, 'VALIDATION_ERROR');
    }
    task.assignedDesigner = assignedDesigner;
  }

  if (targetStatus === TASK_STATUSES.DESIGN_SUBMITTED) {
    if (!creative || !creative.type || !creative.url) {
      throw new AppError('Creative type and URL are required', 400, 'VALIDATION_ERROR');
    }
    const maxVersion = (task.creatives || []).reduce(
      (max, item) => (item.version > max ? item.version : max),
      0
    );
    task.creatives.push({
      type: creative.type,
      url: creative.url,
      note: creative.note || '',
      version: maxVersion + 1,
      submittedAt: new Date(),
    });
  }

  const fromStatus = task.status;
  task.status = targetStatus;

  // Update and clear rejection reason fields so stale feedback is never shown
  if (targetStatus === TASK_STATUSES.REFERENCE_REJECTED) {
    task.referenceRejectionReason = trimmedReason;
  } else if (
    targetStatus === TASK_STATUSES.REFERENCE_SUBMITTED ||
    targetStatus === TASK_STATUSES.REFERENCE_APPROVED
  ) {
    task.referenceRejectionReason = '';
  }

  if (targetStatus === TASK_STATUSES.DESIGN_SUBMITTED) {
    task.smeRejectionReason = '';
    task.adminRejectionReason = '';
  } else if (targetStatus === TASK_STATUSES.DESIGN_REJECTED_BY_SME) {
    task.smeRejectionReason = trimmedReason;
    task.adminRejectionReason = '';
  } else if (targetStatus === TASK_STATUSES.SME_APPROVED) {
    task.smeRejectionReason = '';
    task.adminRejectionReason = '';
  } else if (targetStatus === TASK_STATUSES.DESIGN_REJECTED_BY_ADMIN) {
    task.adminRejectionReason = trimmedReason;
    task.smeRejectionReason = '';
  } else if (targetStatus === TASK_STATUSES.COMPLETED) {
    task.smeRejectionReason = '';
    task.adminRejectionReason = '';
    task.completedAt = new Date();
  }

  task.history.push({
    from: fromStatus,
    to: targetStatus,
    actor: actorUser._id,
    reason: trimmedReason,
    at: new Date(),
  });

  return task;
}
