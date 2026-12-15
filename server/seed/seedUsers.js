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
    const email = userData.email.toLowerCase();
    const existing = await User.findOne({ email });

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

    const created = await User.create(userData);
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
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

const isMainModule =
  process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/'));

if (isMainModule) {
  runSeed();
}
