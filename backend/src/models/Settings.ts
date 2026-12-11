import mongoose, { Document, Schema } from 'mongoose';

export interface IFAQ {
  question: string;
  answer: string;
  category: string;
  order: number;
}

export interface ISettings extends Document {
  organizationName: string;
  logoUrl?: string;
  supportEmail: string;
  supportPhone: string;
  address: string;
  websiteUrl?: string;
  socialLinks: {
    linkedin?: string;
    twitter?: string;
    github?: string;
    facebook?: string;
  };
  aboutText?: string;
  footerText?: string;
  faqs: IFAQ[];
  updatedAt: Date;
}

const settingsSchema = new Schema<ISettings>(
  {
    organizationName: {
      type: String,
      default: 'ReferralPro Corporate Careers'
    },
    logoUrl: {
      type: String,
      default: ''
    },
    supportEmail: {
      type: String,
      default: 'careers@referralpro.com'
    },
    supportPhone: {
      type: String,
      default: '+1 (800) 555-0199'
    },
    address: {
      type: String,
      default: '100 Innovation Boulevard, Tech Park, Suite 400, San Francisco, CA'
    },
    websiteUrl: {
      type: String,
      default: 'https://referralpro.com'
    },
    socialLinks: {
      linkedin: { type: String, default: 'https://linkedin.com' },
      twitter: { type: String, default: 'https://twitter.com' },
      github: { type: String, default: 'https://github.com' },
      facebook: { type: String, default: 'https://facebook.com' }
    },
    aboutText: {
      type: String,
      default:
        'ReferralPro is a centralized, transparent referral management platform designed to help companies attract top talent through high-trust professional networks.'
    },
    footerText: {
      type: String,
      default: '© 2026 ReferralPro Inc. All rights reserved. Confidential Candidate Handling.'
    },
    faqs: [
      {
        question: { type: String, required: true },
        answer: { type: String, required: true },
        category: { type: String, default: 'General' },
        order: { type: Number, default: 0 }
      }
    ]
  },
  {
    timestamps: true
  }
);

export const Settings = mongoose.model<ISettings>('Settings', settingsSchema);
