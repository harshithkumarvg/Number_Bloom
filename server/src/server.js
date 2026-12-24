import { createApp } from './app.js';
import { connectDatabase } from './config/database.js';
import { env } from './config/env.js';

async function bootstrap() {
  await connectDatabase(env.mongoUri);
  const app = createApp();
  app.listen(env.port, () => {
    console.log(`Number Bloom API running on port ${env.port}`);
  });
}

bootstrap().catch((error) => {
  console.error('Failed to start Number Bloom API:', error);
  process.exit(1);
});
