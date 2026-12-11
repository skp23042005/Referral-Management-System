import mongoose, { Document, Schema } from 'mongoose';

export interface IActivityLog extends Document {
  adminId?: mongoose.Types.ObjectId;
  adminEmail?: string;
  action: string;
  entityType: 'REFERRAL' | 'JOB' | 'CANDIDATE' | 'SETTINGS' | 'SYSTEM' | 'AUTH';
  entityId?: string;
  description: string;
  ipAddress?: string;
  createdAt: Date;
}

const activityLogSchema = new Schema<IActivityLog>(
  {
    adminId: {
      type: Schema.Types.ObjectId,
      ref: 'Admin'
    },
    adminEmail: {
      type: String
    },
    action: {
      type: String,
      required: true,
      index: true
    },
    entityType: {
      type: String,
      enum: ['REFERRAL', 'JOB', 'CANDIDATE', 'SETTINGS', 'SYSTEM', 'AUTH'],
      required: true,
      index: true
    },
    entityId: {
      type: String
    },
    description: {
      type: String,
      required: true
    },
    ipAddress: {
      type: String
    }
  },
  {
    timestamps: { createdAt: true, updatedAt: false }
  }
);

export const ActivityLog = mongoose.model<IActivityLog>('ActivityLog', activityLogSchema);
