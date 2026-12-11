import { Referral } from '../models/Referral';

/**
 * Generates a unique, professional corporate Referral ID.
 * Format: REF-YYYY-XXXXXX (e.g. REF-2026-000123 or REF-2026-894215)
 */
export async function generateReferralId(): Promise<string> {
  const currentYear = new Date().getFullYear();
  let unique = false;
  let referralId = '';
  let attempts = 0;

  while (!unique && attempts < 10) {
    attempts++;
    // Generate a 6-digit random number padded with leading zeros
    const randomSuffix = Math.floor(100000 + Math.random() * 900000);
    referralId = `REF-${currentYear}-${randomSuffix}`;

    const existing = await Referral.findOne({ referralId });
    if (!existing) {
      unique = true;
    }
  }

  if (!unique) {
    // Fallback timestamp-based suffix
    const timestamp = Date.now().toString().slice(-6);
    referralId = `REF-${currentYear}-${timestamp}`;
  }

  return referralId;
}
