import { ROLES, User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';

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
