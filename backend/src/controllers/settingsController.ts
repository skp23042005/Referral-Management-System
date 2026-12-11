import { Request, Response, NextFunction } from 'express';
import { Settings } from '../models/Settings';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { logActivity } from '../services/activityLogger';

export const settingsController = {
  /**
   * Public: Get site settings & FAQs
   */
  async getSettings(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      let settings = await Settings.findOne();
      if (!settings) {
        settings = await Settings.create({});
      }

      res.status(200).json({
        success: true,
        data: settings
      });
    } catch (err) {
      next(err);
    }
  },

  /**
   * Admin: Update site settings
   */
  async updateSettings(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const updateData = req.body;
      let settings = await Settings.findOne();

      if (!settings) {
        settings = await Settings.create(updateData);
      } else {
        Object.assign(settings, updateData);
        await settings.save();
      }

      await logActivity({
        adminId: req.admin?._id,
        adminEmail: req.admin?.email,
        action: 'ADMIN_UPDATED_SETTINGS',
        entityType: 'SETTINGS',
        description: 'Updated system settings & organization details.',
        ipAddress: req.ip
      });

      res.status(200).json({
        success: true,
        message: 'Settings updated successfully.',
        data: settings
      });
    } catch (err) {
      next(err);
    }
  }
};
