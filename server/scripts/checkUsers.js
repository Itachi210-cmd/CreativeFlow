import mongoose from 'mongoose';
import { validateEnv } from '../config/env.js';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';

async function checkUsers() {
  try {
    validateEnv();
    await connectDB();

    const dbName = mongoose.connection.name;
    const users = await User.find({}).select('+password').sort({ role: 1, email: 1 });

    console.log(`Database: ${dbName}`);
    console.log(`Total users: ${users.length}`);

    for (const user of users) {
      const looksLikeBcrypt = typeof user.password === 'string' && user.password.startsWith('$2');
      console.log(
        `- email=${user.email} | role=${user.role} | isActive=${user.isActive} | bcryptHash=${looksLikeBcrypt}`
      );
    }
  } catch (err) {
    console.error('checkUsers failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

checkUsers();
