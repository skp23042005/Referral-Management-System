import rateLimit from 'express-rate-limit';

// Rate limiter for referral submission (prevents spam and automated bot floods)
export const submissionLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 30, // max 30 submissions per window per IP
  message: {
    success: false,
    message: 'Too many referral submissions from this IP address. Please try again after 15 minutes.'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Rate limiter for tracking lookups (prevents brute-force ID guessing)
export const trackingLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes
  max: 60, // max 60 lookup attempts
  message: {
    success: false,
    message: 'Too many tracking attempts. Please wait a few minutes before trying again.'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// General API limiter
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  message: {
    success: false,
    message: 'Too many requests. Please slow down.'
  },
  standardHeaders: true,
  legacyHeaders: false
});
