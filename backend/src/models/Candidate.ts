import mongoose, { Document, Schema } from 'mongoose';

export interface ICandidate extends Document {
  name: string;
  email: string;
  phone: string;
  location?: string;
  qualification?: string;
  college?: string;
  experience?: number;
  currentJobTitle?: string;
  skills: string[];
  linkedinUrl?: string;
  githubUrl?: string;
  portfolioUrl?: string;
  resumeUrl: string;
  resumePublicId?: string;
  resumeOriginalName?: string;
  createdAt: Date;
  updatedAt: Date;
}

const candidateSchema = new Schema<ICandidate>(
  {
    name: {
      type: String,
      required: [true, 'Candidate name is required'],
      trim: true
    },
    email: {
      type: String,
      required: [true, 'Candidate email is required'],
      lowercase: true,
      trim: true,
      index: true
    },
    phone: {
      type: String,
      required: [true, 'Candidate phone is required'],
      trim: true,
      index: true
    },
    location: {
      type: String,
      trim: true
    },
    qualification: {
      type: String,
      trim: true
    },
    college: {
      type: String,
      trim: true
    },
    experience: {
      type: Number,
      default: 0
    },
    currentJobTitle: {
      type: String,
      trim: true
    },
    skills: {
      type: [String],
      default: []
    },
    linkedinUrl: {
      type: String,
      trim: true
    },
    githubUrl: {
      type: String,
      trim: true
    },
    portfolioUrl: {
      type: String,
      trim: true
    },
    resumeUrl: {
      type: String,
      required: [true, 'Resume file is required']
    },
    resumePublicId: {
      type: String
    },
    resumeOriginalName: {
      type: String
    }
  },
  {
    timestamps: true
  }
);

export const Candidate = mongoose.model<ICandidate>('Candidate', candidateSchema);
