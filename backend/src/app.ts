import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import path from 'path';
import { env } from './config/env';
import { errorHandler } from './middleware/errorHandler';

// Route imports
import adminAuthRoutes from './routes/adminAuthRoutes';
import jobRoutes from './routes/jobRoutes';
import referralRoutes from './routes/referralRoutes';
import candidateRoutes from './routes/candidateRoutes';
import referrerRoutes from './routes/referrerRoutes';
import contactRoutes from './routes/contactRoutes';
import adminReportRoutes from './routes/adminReportRoutes';
import settingsRoutes from './routes/settingsRoutes';

export const createApp = (): Application => {
  const app: Application = express();

  // Security Middlewares
  app.use(
    helmet({
      crossOriginResourcePolicy: false,
      crossOriginEmbedderPolicy: false
    })
  );

  app.use(
    cors({
      origin: [env.CLIENT_URL, 'http://localhost:5173', 'http://127.0.0.1:5173'],
      credentials: true
    })
  );

  // Parsing Middlewares
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Static uploads directory
  const uploadsPath = path.resolve(__dirname, '../uploads');
  app.use('/uploads', express.static(uploadsPath));

  // Health check endpoint
  app.get('/api/health', (_req: Request, res: Response) => {
    res.status(200).json({
      status: 'OK',
      timestamp: new Date().toISOString(),
      service: 'ReferralPro Management API',
      version: '1.0.0'
    });
  });

  // API Routes
  app.use('/api/admin/auth', adminAuthRoutes);
  app.use('/api/jobs', jobRoutes);
  app.use('/api/referrals', referralRoutes);
  app.use('/api/admin/candidates', candidateRoutes);
  app.use('/api/admin/referrers', referrerRoutes);
  app.use('/api/contact', contactRoutes);
  app.use('/api/admin/reports', adminReportRoutes);
  app.use('/api/settings', settingsRoutes);

  // 404 Route Catch-all
  app.use('*', (req: Request, res: Response) => {
    res.status(404).json({
      success: false,
      message: `Resource not found: ${req.originalUrl}`
    });
  });

  // Centralized Error Handler
  app.use(errorHandler);

  return app;
};
