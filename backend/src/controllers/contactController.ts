import { Request, Response, NextFunction } from 'express';
import { ContactMessage } from '../models/ContactMessage';
import { AuthenticatedRequest } from '../middleware/authMiddleware';

export const contactController = {
  /**
   * Public: Submit contact inquiry
   */
  async submitContact(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { name, email, phone, subject, message } = req.body;

      if (!name || !email || !subject || !message) {
        res.status(400).json({
          success: false,
          message: 'Please fill in all required fields (Name, Email, Subject, Message).'
        });
        return;
      }

      const contact = await ContactMessage.create({
        name: name.trim(),
        email: email.toLowerCase().trim(),
        phone: phone?.trim(),
        subject: subject.trim(),
        message: message.trim()
      });

      res.status(201).json({
        success: true,
        message: 'Your inquiry has been received. Our team will contact you shortly.',
        data: { id: contact._id }
      });
    } catch (err) {
      next(err);
    }
  },

  /**
   * Admin: List contact messages
   */
  async getMessages(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { status, page = '1', limit = '20' } = req.query;

      const pageNum = Math.max(1, parseInt(page as string, 10) || 1);
      const limitNum = Math.min(100, Math.max(1, parseInt(limit as string, 10) || 20));
      const skip = (pageNum - 1) * limitNum;

      const filter: any = {};
      if (status && status !== 'ALL') {
        filter.status = status;
      }

      const total = await ContactMessage.countDocuments(filter);
      const messages = await ContactMessage.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum);

      res.status(200).json({
        success: true,
        data: messages,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages: Math.ceil(total / limitNum)
        }
      });
    } catch (err) {
      next(err);
    }
  },

  /**
   * Admin: Update message status (READ, RESOLVED)
   */
  async updateMessageStatus(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const { status } = req.body;

      const message = await ContactMessage.findByIdAndUpdate(
        id,
        { status },
        { new: true }
      );

      if (!message) {
        res.status(404).json({ success: false, message: 'Message not found.' });
        return;
      }

      res.status(200).json({
        success: true,
        message: 'Message status updated.',
        data: message
      });
    } catch (err) {
      next(err);
    }
  }
};
