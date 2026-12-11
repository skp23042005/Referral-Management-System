import mongoose, { Document, Schema } from 'mongoose';

export interface INotification extends Document {
  referralId?: string;
  type: 'EMAIL' | 'WHATSAPP' | 'SYSTEM';
  recipient: string;
  subject?: string;
  message: string;
  status: 'PENDING' | 'SENT' | 'FAILED' | 'SENT_LOGGED';
  errorMessage?: string;
  sentAt?: Date;
  createdAt: Date;
}

const notificationSchema = new Schema<INotification>(
  {
    referralId: {
      type: String,
      index: true
    },
    type: {
      type: String,
      enum: ['EMAIL', 'WHATSAPP', 'SYSTEM'],
      required: true
    },
    recipient: {
      type: String,
      required: true
    },
    subject: {
      type: String
    },
    message: {
      type: String,
      required: true
    },
    status: {
      type: String,
      enum: ['PENDING', 'SENT', 'FAILED', 'SENT_LOGGED'],
      default: 'PENDING'
    },
    errorMessage: {
      type: String
    },
    sentAt: {
      type: Date
    }
  },
  {
    timestamps: true
  }
);

export const Notification = mongoose.model<INotification>('Notification', notificationSchema);
