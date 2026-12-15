import path from 'node:path';
import { pathToFileURL } from 'node:url';
import mongoose from 'mongoose';
import { validateEnv } from '../config/env.js';
import { connectDB } from '../config/db.js';
import { ROLES, User } from '../models/User.js';

export const DEFAULT_SEED_USERS = [
  {
    name: 'Admin User',
    email: 'admin@test.com',
    password: 'Admin@123',
    role: ROLES.ADMIN,
  },
  {
    name: 'SME User',
    email: 'sme@test.com',
    password: 'Sme@123',
    role: ROLES.SME,
  },
  {
    name: 'Designer User',
    email: 'des@test.com',
    password: 'Des@123',
    role: ROLES.DES,
  },
];

export async function seedUsers(users = DEFAULT_SEED_USERS) {
  const results = [];

  for (const userData of users) {
    const email = userData.email.trim().toLowerCase();
    const existing = await User.findOne({ email }).select('+password');

    if (existing) {
      let changed = false;
      if (existing.name !== userData.name) {
        existing.name = userData.name;
        changed = true;
      }
      if (existing.role !== userData.role) {
        existing.role = userData.role;
        changed = true;
      }
      if (!existing.isActive) {
        existing.isActive = true;
        changed = true;
      }

      const passwordMatches =
        typeof existing.comparePassword === 'function'
          ? await existing.comparePassword(userData.password)
          : true;

      if (!passwordMatches) {
        existing.password = userData.password;
        changed = true;
      }

      if (changed) {
        await existing.save();
      }

      results.push({
        email: existing.email,
        role: existing.role,
        status: changed ? 'updated' : 'exists',
      });
      continue;
    }

    // Pass plaintext password; User.pre('save') hashes it once.
    const created = await User.create({
      ...userData,
      email,
      isActive: true,
    });
    results.push({ email: created.email, role: created.role, status: 'created' });
  }

  return results;
}

async function runSeed() {
  try {
    validateEnv();
    await connectDB();
    const results = await seedUsers();

    console.log('Seed complete:');
    for (const item of results) {
      console.log(`- [${item.status}] ${item.role}: ${item.email}`);
    }
    console.log(`Database: ${mongoose.connection.name}`);
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

const isMainModule =
  process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;

if (isMainModule) {
  runSeed();
}
