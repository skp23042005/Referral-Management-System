import mongoose, { Document, Schema } from 'mongoose';

export type ReferralStatus =
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'SHORTLISTED'
  | 'INTERVIEW'
  | 'SELECTED'
  | 'REJECTED'
  | 'WITHDRAWN'
  | 'CLOSED';

export interface IStatusHistory {
  status: ReferralStatus;
  changedBy?: string;
  note?: string;
  timestamp: Date;
}

export interface IReferral extends Document {
  referralId: string;
  referrerId: mongoose.Types.ObjectId;
  candidateId: mongoose.Types.ObjectId;
  jobId: mongoose.Types.ObjectId;
  candidateEmail: string;
  candidatePhone: string;
  status: ReferralStatus;
  statusHistory: IStatusHistory[];
  notes?: string;
  submittedAt: Date;
  updatedAt: Date;
}

const referralSchema = new Schema<IReferral>(
  {
    referralId: {
      type: String,
      required: [true, 'Referral ID is required'],
      unique: true,
      trim: true,
      index: true
    },
    referrerId: {
      type: Schema.Types.ObjectId,
      ref: 'Referrer',
      required: true,
      index: true
    },
    candidateId: {
      type: Schema.Types.ObjectId,
      ref: 'Candidate',
      required: true,
      index: true
    },
    jobId: {
      type: Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
      index: true
    },
    candidateEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true
    },
    candidatePhone: {
      type: String,
      required: true,
      trim: true
    },
    status: {
      type: String,
      enum: [
        'SUBMITTED',
        'UNDER_REVIEW',
        'SHORTLISTED',
        'INTERVIEW',
        'SELECTED',
        'REJECTED',
        'WITHDRAWN',
        'CLOSED'
      ],
      default: 'SUBMITTED',
      index: true
    },
    statusHistory: [
      {
        status: { type: String, required: true },
        changedBy: { type: String, default: 'System' },
        note: { type: String },
        timestamp: { type: Date, default: Date.now }
      }
    ],
    notes: {
      type: String,
      trim: true
    },
    submittedAt: {
      type: Date,
      default: Date.now,
      index: true
    }
  },
  {
    timestamps: true
  }
);

// Compound index to guarantee candidate email or phone is unique per job opening
referralSchema.index({ candidateEmail: 1, jobId: 1 }, { unique: true });
referralSchema.index({ candidatePhone: 1, jobId: 1 });

export const Referral = mongoose.model<IReferral>('Referral', referralSchema);
