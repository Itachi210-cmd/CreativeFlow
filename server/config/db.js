import mongoose from 'mongoose';
import { env } from './env.js';

export async function connectDB(uri = process.env.MONGO_URI || env.mongoUri) {
  if (!uri) {
    console.error('MongoDB connection error: MONGO_URI is not configured.');
    process.exit(1);
  }

  try {
    const conn = await mongoose.connect(uri);
    console.log(`MongoDB connected: ${conn.connection.host} (db: ${conn.connection.name})`);
    return conn;
  } catch (err) {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  }
}

export function getDbStatus() {
  // 0 = disconnected, 1 = connected, 2 = connecting, 3 = disconnecting
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  return states[mongoose.connection.readyState] || 'unknown';
}
