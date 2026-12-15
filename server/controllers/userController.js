import { z } from 'zod';
import { ROLES, User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';

export const createUserSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100, 'Name cannot exceed 100 characters'),
  email: z.string().trim().email('Please provide a valid email address').toLowerCase(),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(Object.values(ROLES), {
    errorMap: () => ({ message: 'Role must be ADMIN, SME, or DES' }),
  }),
});

export async function listUsers(req, res, next) {
  try {
    const { role } = req.query;
    const filter = { isActive: true };

    if (role !== undefined) {
      if (!Object.values(ROLES).includes(role)) {
        throw new AppError(
          'Invalid role filter. Must be ADMIN, SME, or DES.',
          400,
          'VALIDATION_ERROR'
        );
      }
      filter.role = role;
    }

    const users = await User.find(filter).sort({ name: 1 });

    res.status(200).json({
      success: true,
      users: users.map((u) => u.toJSON()),
    });
  } catch (err) {
    next(err);
  }
}

export async function createUser(req, res, next) {
  try {
    const { name, email, password, role } = req.body;

    const existing = await User.findOne({ email });
    if (existing) {
      throw new AppError('A user with this email already exists', 409, 'DUPLICATE_RESOURCE');
    }

    const user = await User.create({ name, email, password, role });

    res.status(201).json({
      success: true,
      user: user.toJSON(),
    });
  } catch (err) {
    next(err);
  }
}
