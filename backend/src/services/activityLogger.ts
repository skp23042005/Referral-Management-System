import { ActivityLog } from '../models/ActivityLog';

interface LogOptions {
  adminId?: any;
  adminEmail?: string;
  action: string;
  entityType: 'REFERRAL' | 'JOB' | 'CANDIDATE' | 'SETTINGS' | 'SYSTEM' | 'AUTH';
  entityId?: string;
  description: string;
  ipAddress?: string;
}

export async function logActivity(options: LogOptions): Promise<void> {
  try {
    await ActivityLog.create(options);
  } catch (err) {
    console.error('Failed to log admin activity:', err);
  }
}
