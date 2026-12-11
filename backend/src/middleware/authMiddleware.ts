import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { Admin, IAdmin } from '../models/Admin';

export interface AuthenticatedRequest extends Request {
  admin?: IAdmin;
}

export const authenticateAdmin = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    let token: string | undefined;

    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    } else if (req.cookies && req.cookies.adminToken) {
      token = req.cookies.adminToken;
    }

    if (!token) {
      res.status(401).json({
        success: false,
        message: 'Authentication required. Access denied.'
      });
      return;
    }

    const decoded = jwt.verify(token, env.JWT_SECRET) as { id: string; role: string };

    const admin = await Admin.findById(decoded.id).select('-passwordHash');
    if (!admin || !admin.isActive) {
      res.status(401).json({
        success: false,
        message: 'Invalid or inactive admin account.'
      });
      return;
    }

    const normalizedRole = (admin.role || decoded.role || '').toLowerCase();
    if (!['admin', 'super_admin'].includes(normalizedRole)) {
      res.status(403).json({
        success: false,
        message: 'Forbidden. Admin privileges required.'
      });
      return;
    }

    req.admin = admin;
    next();
  } catch (err: any) {
    res.status(401).json({
      success: false,
      message: 'Invalid or expired authentication token.'
    });
  }
};
