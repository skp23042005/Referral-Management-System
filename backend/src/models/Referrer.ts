import mongoose, { Document, Schema } from 'mongoose';

export type ReferrerRelationship =
  | 'Friend'
  | 'Colleague'
  | 'Former Colleague'
  | 'Classmate'
  | 'Professional Contact'
  | 'Other';

export interface IReferrer extends Document {
  name: string;
  email: string;
  phone: string;
  relationship: ReferrerRelationship;
  message?: string;
  createdAt: Date;
  updatedAt: Date;
}

const referrerSchema = new Schema<IReferrer>(
  {
    name: {
      type: String,
      required: [true, 'Referrer name is required'],
      trim: true
    },
    email: {
      type: String,
      required: [true, 'Referrer email is required'],
      lowercase: true,
      trim: true,
      index: true
    },
    phone: {
      type: String,
      required: [true, 'Referrer phone is required'],
      trim: true,
      index: true
    },
    relationship: {
      type: String,
      required: [true, 'Relationship is required'],
      default: 'Colleague'
    },
    message: {
      type: String,
      trim: true
    }
  },
  {
    timestamps: true
  }
);

export const Referrer = mongoose.model<IReferrer>('Referrer', referrerSchema);
