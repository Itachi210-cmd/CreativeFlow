import { env, validateEnv } from './config/env.js';
import { connectDB } from './config/db.js';
import app from './app.js';

async function startServer() {
  validateEnv();
  await connectDB();

  app.listen(env.port, '0.0.0.0', () => {
    console.log(`CreativeFlow API listening on port ${env.port} (${env.nodeEnv})`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err.message);
  process.exit(1);
});
