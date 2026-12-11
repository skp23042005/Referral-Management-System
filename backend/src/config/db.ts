import mongoose from 'mongoose';
import { env } from './env';

let mongoMemoryServer: any = null;

export const connectDB = async (): Promise<void> => {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  try {
    let mongoUri = env.MONGODB_URI;

    if (!mongoUri || mongoUri.trim() === '') {
      console.log('⚡ No MONGODB_URI provided in environment. Initializing local MongoDB Memory Server...');
      try {
        const { MongoMemoryServer } = await import('mongodb-memory-server');
        mongoMemoryServer = await MongoMemoryServer.create();
        mongoUri = mongoMemoryServer.getUri();
        console.log(`✅ In-Memory MongoDB running at: ${mongoUri}`);
      } catch (memErr) {
        console.error('Failed to start MongoMemoryServer, falling back to localhost:27017:', memErr);
        mongoUri = 'mongodb://127.0.0.1:27017/referral_management_system';
      }
    }

    await mongoose.connect(mongoUri);
    console.log(`🚀 Connected to MongoDB successfully (${mongoose.connection.host})`);
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
};

export const closeDB = async (): Promise<void> => {
  try {
    await mongoose.connection.close();
    if (mongoMemoryServer) {
      await mongoMemoryServer.stop();
    }
    console.log('MongoDB connection closed.');
  } catch (err) {
    console.error('Error closing MongoDB connection:', err);
  }
};
