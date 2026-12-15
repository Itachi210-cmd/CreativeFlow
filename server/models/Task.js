import mongoose from 'mongoose';

export const TASK_STATUSES = Object.freeze({
  CREATED: 'CREATED',
  REFERENCE_SUBMITTED: 'REFERENCE_SUBMITTED',
  REFERENCE_REJECTED: 'REFERENCE_REJECTED',
  REFERENCE_APPROVED: 'REFERENCE_APPROVED',
  DESIGN_IN_PROGRESS: 'DESIGN_IN_PROGRESS',
  DESIGN_SUBMITTED: 'DESIGN_SUBMITTED',
  DESIGN_REJECTED_BY_SME: 'DESIGN_REJECTED_BY_SME',
  SME_APPROVED: 'SME_APPROVED',
  DESIGN_REJECTED_BY_ADMIN: 'DESIGN_REJECTED_BY_ADMIN',
  COMPLETED: 'COMPLETED',
});

export const REFERENCE_TYPES = Object.freeze(['image', 'video', 'link']);
export const CREATIVE_TYPES = Object.freeze(['image', 'video', 'pdf', 'link']);

const referenceSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: {
        values: REFERENCE_TYPES,
        message: 'Reference type must be image, video, or link',
      },
      required: [true, 'Reference type is required'],
    },
    url: {
      type: String,
      required: [true, 'Reference URL is required'],
      trim: true,
    },
    note: {
      type: String,
      trim: true,
      default: '',
      maxlength: [500, 'Reference note cannot exceed 500 characters'],
    },
  },
  { _id: false }
);

const creativeSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: {
        values: CREATIVE_TYPES,
        message: 'Creative type must be image, video, pdf, or link',
      },
      required: [true, 'Creative type is required'],
    },
    url: {
      type: String,
      required: [true, 'Creative URL is required'],
      trim: true,
    },
    note: {
      type: String,
      trim: true,
      default: '',
      maxlength: [500, 'Creative note cannot exceed 500 characters'],
    },
    version: {
      type: Number,
      default: 1,
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const historyEntrySchema = new mongoose.Schema(
  {
    from: {
      type: String,
      default: null,
    },
    to: {
      type: String,
      required: true,
    },
    actor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    reason: {
      type: String,
      trim: true,
      default: '',
    },
    at: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      required: [true, 'Task description is required'],
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    assignedSME: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Assigned SME is required'],
    },
    assignedDesigner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    status: {
      type: String,
      enum: {
        values: Object.values(TASK_STATUSES),
        message: 'Invalid task status',
      },
      default: TASK_STATUSES.CREATED,
    },
    references: {
      type: [referenceSchema],
      default: [],
    },
    referenceRejectionReason: {
      type: String,
      trim: true,
      default: '',
    },
    creatives: {
      type: [creativeSchema],
      default: [],
    },
    smeRejectionReason: {
      type: String,
      trim: true,
      default: '',
    },
    adminRejectionReason: {
      type: String,
      trim: true,
      default: '',
    },
    history: {
      type: [historyEntrySchema],
      default: [],
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        if (ret._id) {
          ret.id = ret._id.toString();
          delete ret._id;
        }
        delete ret.__v;
        return ret;
      },
    },
  }
);

taskSchema.index({ status: 1 });
taskSchema.index({ assignedSME: 1 });
taskSchema.index({ assignedDesigner: 1 });

export const Task = mongoose.model('Task', taskSchema);
