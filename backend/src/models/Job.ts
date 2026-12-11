import mongoose, { Document, Schema } from 'mongoose';

export type WorkMode = 'Remote' | 'Hybrid' | 'On-site';
export type EmploymentType = 'Full Time' | 'Part Time' | 'Contract' | 'Internship';
export type JobStatus = 'OPEN' | 'FULL' | 'CLOSED' | 'EXPIRED';
export type RewardType = 'Fixed' | 'Percentage' | 'None';

export interface IJob extends Document {
  title: string;
  companyName: string;
  department: string;
  domain: string;
  description: string;
  responsibilities: string[];
  requirements: string[];
  skills: string[];
  experienceMin: number;
  experienceMax: number;
  location: string;
  workMode: WorkMode;
  employmentType: EmploymentType;
  salaryMin: number;
  salaryMax: number;
  salaryCurrency: string;
  referralCapacity: number;
  currentReferralCount: number;
  referralReward: number;
  rewardType: RewardType;
  rewardCurrency: string;
  deadline?: Date;
  status: JobStatus;
  isFeatured: boolean;
  tags: string[];
  remainingSlots?: number;
  availabilityStatus?: string;
  isAvailable?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const jobSchema = new Schema<IJob>(
  {
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      index: true
    },
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
      default: 'ReferralPro Corporate',
      trim: true
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      trim: true,
      index: true
    },
    domain: {
      type: String,
      required: [true, 'Domain is required'],
      default: 'Software Development',
      index: true
    },
    description: {
      type: String,
      required: [true, 'Job description is required']
    },
    responsibilities: {
      type: [String],
      default: []
    },
    requirements: {
      type: [String],
      default: []
    },
    skills: {
      type: [String],
      default: [],
      index: true
    },
    experienceMin: {
      type: Number,
      required: true,
      default: 0
    },
    experienceMax: {
      type: Number,
      required: true,
      default: 5
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
      index: true
    },
    workMode: {
      type: String,
      enum: ['Remote', 'Hybrid', 'On-site'],
      default: 'Remote',
      index: true
    },
    employmentType: {
      type: String,
      enum: ['Full Time', 'Part Time', 'Contract', 'Internship'],
      default: 'Full Time'
    },
    salaryMin: {
      type: Number,
      default: 0
    },
    salaryMax: {
      type: Number,
      default: 0
    },
    salaryCurrency: {
      type: String,
      default: 'INR'
    },
    referralCapacity: {
      type: Number,
      required: true,
      min: [1, 'Referral capacity must be at least 1'],
      default: 10
    },
    currentReferralCount: {
      type: Number,
      default: 0,
      min: [0, 'Current referral count cannot be negative']
    },
    referralReward: {
      type: Number,
      default: 0
    },
    rewardType: {
      type: String,
      enum: ['Fixed', 'Percentage', 'None'],
      default: 'Fixed'
    },
    rewardCurrency: {
      type: String,
      default: 'INR'
    },
    deadline: {
      type: Date
    },
    status: {
      type: String,
      enum: ['OPEN', 'FULL', 'CLOSED', 'EXPIRED'],
      default: 'OPEN',
      index: true
    },
    isFeatured: {
      type: Boolean,
      default: false
    },
    tags: {
      type: [String],
      default: []
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Virtual: remainingSlots
jobSchema.virtual('remainingSlots').get(function () {
  return Math.max(0, this.referralCapacity - this.currentReferralCount);
});

// Virtual: isAvailable
jobSchema.virtual('isAvailable').get(function () {
  if (this.status !== 'OPEN') return false;
  if (this.deadline && new Date() > this.deadline) return false;
  return this.currentReferralCount < this.referralCapacity;
});

// Virtual: calculatedStatus (handles auto FULL, LIMITED, AVAILABLE, EXPIRED)
jobSchema.virtual('availabilityStatus').get(function () {
  if (this.status === 'CLOSED') return 'CLOSED';
  if (this.deadline && new Date() > this.deadline) return 'EXPIRED';
  const remaining = Math.max(0, this.referralCapacity - this.currentReferralCount);
  if (remaining === 0) return 'FULL';
  if (this.referralCapacity > 3) {
    if (remaining <= 3 || remaining / this.referralCapacity <= 0.25) {
      return 'LIMITED';
    }
  } else if (remaining < this.referralCapacity) {
    return 'LIMITED';
  }
  return 'AVAILABLE';
});

// Virtual: isNewOpportunity (created within last 7 days)
jobSchema.virtual('isNew').get(function () {
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  return this.createdAt >= sevenDaysAgo;
});

export const Job = mongoose.model<IJob>('Job', jobSchema);
