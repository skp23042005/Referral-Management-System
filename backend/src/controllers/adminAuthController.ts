import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { Admin } from '../models/Admin';
import { env } from '../config/env';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { logActivity } from '../services/activityLogger';

export const adminAuthController = {
  async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        res.status(400).json({
          success: false,
          message: 'Please provide both email and password.'
        });
        return;
      }

      const admin = await Admin.findOne({ email: email.toLowerCase().trim() });
      if (!admin || !admin.isActive) {
        res.status(401).json({
          success: false,
          message: 'Invalid credentials or inactive account.'
        });
        return;
      }

      const isMatch = await admin.comparePassword(password);
      if (!isMatch) {
        res.status(401).json({
          success: false,
          message: 'Invalid credentials or inactive account.'
        });
        return;
      }

      admin.lastLogin = new Date();
      await admin.save();

      const token = jwt.sign(
        { id: admin._id, email: admin.email, role: admin.role },
        env.JWT_SECRET,
        { expiresIn: '7d' }
      );

      // Set HTTP-only cookie
      res.cookie('adminToken', token, {
        httpOnly: true,
        secure: env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
      });

      await logActivity({
        adminId: admin._id,
        adminEmail: admin.email,
        action: 'ADMIN_LOGIN',
        entityType: 'AUTH',
        description: `Admin ${admin.name} (${admin.email}) logged in successfully.`,
        ipAddress: req.ip
      });

      res.status(200).json({
        success: true,
        message: 'Admin login successful.',
        token,
        user: {
          id: admin._id,
          name: admin.name,
          email: admin.email,
          role: admin.role
        },
        data: {
          token,
          admin: {
            id: admin._id,
            name: admin.name,
            email: admin.email,
            role: admin.role,
            lastLogin: admin.lastLogin
          },
          user: {
            id: admin._id,
            name: admin.name,
            email: admin.email,
            role: admin.role
          }
        }
      });
    } catch (err) {
      next(err);
    }
  },

  async getMe(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.admin) {
        res.status(401).json({ success: false, message: 'Not authenticated.' });
        return;
      }

      res.status(200).json({
        success: true,
        data: {
          admin: {
            id: req.admin._id,
            name: req.admin.name,
            email: req.admin.email,
            role: req.admin.role,
            lastLogin: req.admin.lastLogin
          }
        }
      });
    } catch (err) {
      next(err);
    }
  },

  async logout(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      res.clearCookie('adminToken');
      if (req.admin) {
        await logActivity({
          adminId: req.admin._id,
          adminEmail: req.admin.email,
          action: 'ADMIN_LOGOUT',
          entityType: 'AUTH',
          description: `Admin ${req.admin.email} logged out.`,
          ipAddress: req.ip
        });
      }
      res.status(200).json({
        success: true,
        message: 'Logged out successfully.'
      });
    } catch (err) {
      next(err);
    }
  }
};
