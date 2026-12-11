export type WorkMode = 'Remote' | 'Hybrid' | 'On-site';
export type EmploymentType = 'Full Time' | 'Part Time' | 'Contract' | 'Internship';
export type JobStatus = 'OPEN' | 'FULL' | 'CLOSED' | 'EXPIRED';
export type AvailabilityStatus = 'AVAILABLE' | 'LIMITED' | 'FULL' | 'CLOSED' | 'EXPIRED';
export type RewardType = 'Fixed' | 'Percentage' | 'None';

export interface Job {
  _id: string;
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
  remainingSlots: number;
  availabilityStatus: AvailabilityStatus;
  isAvailable: boolean;
  isNew: boolean;
  referralReward: number;
  rewardType: RewardType;
  rewardCurrency: string;
  deadline?: string;
  status: JobStatus;
  isFeatured: boolean;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Candidate {
  _id: string;
  name: string;
  email: string;
  phone: string;
  location?: string;
  qualification?: string;
  college?: string;
  experience: number;
  currentJobTitle?: string;
  skills: string[];
  linkedinUrl?: string;
  githubUrl?: string;
  portfolioUrl?: string;
  resumeUrl: string;
  resumeOriginalName?: string;
  referralCount?: number;
  latestStatus?: string;
  latestJobTitle?: string;
  createdAt: string;
}

export interface Referrer {
  _id: string;
  name: string;
  email: string;
  phone: string;
  relationship: string;
  message?: string;
  totalReferrals?: number;
  selectedCount?: number;
  pendingCount?: number;
  successRate?: number;
  createdAt: string;
}

export type ReferralStatus =
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'SHORTLISTED'
  | 'INTERVIEW'
  | 'SELECTED'
  | 'REJECTED'
  | 'WITHDRAWN'
  | 'CLOSED';

export interface StatusHistoryItem {
  status: ReferralStatus;
  changedBy?: string;
  note?: string;
  timestamp: string;
}

export interface Referral {
  _id: string;
  referralId: string;
  referrerId: Referrer;
  candidateId: Candidate;
  jobId: Job;
  candidateEmail: string;
  candidatePhone: string;
  status: ReferralStatus;
  statusHistory: StatusHistoryItem[];
  notes?: string;
  submittedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface Admin {
  id: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'SUPER_ADMIN';
  lastLogin?: string;
}

export interface FAQ {
  question: string;
  answer: string;
  category: string;
  order: number;
}

export interface Settings {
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
  faqs: FAQ[];
}

export interface DashboardMetrics {
  summary: {
    totalReferrals: number;
    todayReferrals: number;
    thisMonthReferrals: number;
    reviewPending: number;
    shortlistedCount: number;
    interviewCount: number;
    selectedCount: number;
    rejectedCount: number;
    selectionRate: number;
    openJobsCount: number;
    totalCandidatesCount: number;
  };
  statusDistribution: { name: string; count: number; color: string }[];
  monthlyTrend: { month: string; referrals: number; selected: number }[];
  jobWiseReferrals: { jobTitle: string; referrals: number; capacity: number; remaining: number }[];
}

export interface ContactMessage {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  status: 'UNREAD' | 'READ' | 'RESOLVED';
  createdAt: string;
}
