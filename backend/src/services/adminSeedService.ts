import bcrypt from 'bcryptjs';
import { Admin } from '../models/Admin';
import { Job } from '../models/Job';
import { Settings } from '../models/Settings';
import { env } from '../config/env';

/**
 * Initializes and verifies the default admin account.
 * Runs on backend startup immediately after the database connection is established.
 */
export async function seedDefaultAdmin(): Promise<void> {
  const targetEmail = (env.DEFAULT_ADMIN_EMAIL || 'admin@referralpro.com').toLowerCase().trim();
  const defaultPassword = env.DEFAULT_ADMIN_PASSWORD || 'Admin@123456';
  const defaultName = env.DEFAULT_ADMIN_NAME || 'System Administrator';

  try {
    let admin = await Admin.findOne({ email: targetEmail });

    if (!admin) {
      console.log(`⚡ Seeding default admin account: ${targetEmail}`);
      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(defaultPassword, salt);

      admin = await Admin.create({
        name: defaultName,
        email: targetEmail,
        passwordHash,
        role: 'admin',
        isActive: true
      });
      console.log(`✅ Default admin successfully created: ${admin.email}`);
    } else {
      let updated = false;

      // Ensure account is active
      if (!admin.isActive) {
        admin.isActive = true;
        updated = true;
      }

      // Verify that demo password authenticates properly
      const isValid = await admin.comparePassword(defaultPassword);
      if (!isValid) {
        console.log(`🔄 Re-synchronizing demo admin password hash for ${targetEmail}...`);
        const salt = await bcrypt.genSalt(10);
        admin.passwordHash = await bcrypt.hash(defaultPassword, salt);
        updated = true;
      }

      if (updated) {
        await admin.save();
        console.log(`✅ Default admin account synchronized & verified active: ${admin.email}`);
      } else {
        console.log(`✅ Existing admin account verified and active: ${admin.email}`);
      }
    }

    // If jobs are completely empty (e.g. fresh memory server), seed initial catalog
    const jobsCount = await Job.countDocuments();
    if (jobsCount === 0) {
      console.log('⚡ Initializing demo job opportunities catalog...');
      const { runSeed } = await import('../seed/seedData');
      await runSeed();
    }
  } catch (err) {
    console.error('❌ Failed to initialize default admin account:', err);
    throw err;
  }
}
