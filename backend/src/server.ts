import { createApp } from './app';
import { connectDB } from './config/db';
import { env } from './config/env';
import { seedDefaultAdmin } from './services/adminSeedService';

const startServer = async () => {
  try {
    await connectDB();
    await seedDefaultAdmin();
    const app = createApp();

    const server = app.listen(env.PORT, () => {
      console.log(`=======================================================`);
      console.log(`🚀 ReferralPro Server active on http://localhost:${env.PORT}`);
      console.log(`📡 Environment: ${env.NODE_ENV}`);
      console.log(`🌐 Client URL: ${env.CLIENT_URL}`);
      console.log(`=======================================================`);
    });

    const shutdown = async (signal: string) => {
      console.log(`\nReceived ${signal}. Shutting down gracefully...`);
      server.close(() => {
        console.log('HTTP server closed.');
        process.exit(0);
      });
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
  } catch (err) {
    console.error('Fatal server startup failure:', err);
    process.exit(1);
  }
};

startServer();
