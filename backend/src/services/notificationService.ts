import nodemailer from 'nodemailer';
import { env } from '../config/env';
import { Notification } from '../models/Notification';

let transporter: nodemailer.Transporter | null = null;

if (env.SMTP_HOST && env.SMTP_USER) {
  transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465,
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASSWORD
    }
  });
}

interface ReferralEmailPayload {
  referralId: string;
  referrerName: string;
  referrerEmail: string;
  candidateName: string;
  jobTitle: string;
  status: string;
  trackingUrl: string;
}

export const notificationService = {
  /**
   * Dispatches referral submission confirmation email to the referrer.
   */
  async sendReferralConfirmation(payload: ReferralEmailPayload): Promise<void> {
    const subject = `Referral Submitted Successfully — ${payload.referralId}`;
    const textContent = `
Dear ${payload.referrerName},

Thank you for referring ${payload.candidateName} for the position of "${payload.jobTitle}".

Your referral has been successfully received and recorded in our centralized Talent Acquisition system.

Referral Details:
----------------------------------------
Referral ID: ${payload.referralId}
Candidate: ${payload.candidateName}
Position: ${payload.jobTitle}
Current Status: ${payload.status}
Track Status Online: ${payload.trackingUrl}
----------------------------------------

You can monitor the application review and hiring status at any time using your Referral ID and registered contact details.

Warm regards,
Talent Acquisition Team
${env.DEFAULT_ADMIN_NAME}
    `.trim();

    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #1e293b; line-height: 1.6; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden;">
        <div style="background-color: #0f172a; padding: 24px; text-align: center;">
          <h1 style="color: #ffffff; margin: 0; font-size: 20px;">ReferralPro Corporate</h1>
          <p style="color: #94a3b8; margin: 4px 0 0 0; font-size: 14px;">Talent Acquisition & Employee Referrals</p>
        </div>
        <div style="padding: 24px;">
          <h2 style="color: #0f172a; font-size: 18px; margin-top: 0;">Referral Submitted Successfully</h2>
          <p>Dear <strong>${payload.referrerName}</strong>,</p>
          <p>Thank you for submitting a candidate referral. We have received your nomination for <strong>${payload.candidateName}</strong> for the <strong>${payload.jobTitle}</strong> opening.</p>
          
          <div style="background-color: #f8fafc; border-left: 4px solid #2563eb; padding: 16px; margin: 20px 0; border-radius: 4px;">
            <p style="margin: 4px 0;"><strong>Referral ID:</strong> <span style="font-family: monospace; font-size: 16px; color: #2563eb;">${payload.referralId}</span></p>
            <p style="margin: 4px 0;"><strong>Candidate:</strong> ${payload.candidateName}</p>
            <p style="margin: 4px 0;"><strong>Position:</strong> ${payload.jobTitle}</p>
            <p style="margin: 4px 0;"><strong>Initial Status:</strong> <span style="background: #e0f2fe; color: #0369a1; padding: 2px 8px; border-radius: 4px; font-size: 12px; font-weight: bold;">${payload.status}</span></p>
          </div>

          <p>You can track the candidate's hiring progress at any time using your Referral ID:</p>
          <div style="text-align: center; margin: 24px 0;">
            <a href="${payload.trackingUrl}" style="background-color: #2563eb; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">Track Referral Status</a>
          </div>

          <p style="color: #64748b; font-size: 13px;">If you have any questions, you can contact our talent team directly at <a href="mailto:${env.DEFAULT_ADMIN_EMAIL}">${env.DEFAULT_ADMIN_EMAIL}</a>.</p>
        </div>
        <div style="background-color: #f1f5f9; padding: 16px; text-align: center; font-size: 12px; color: #64748b;">
          This is an automated notification from ReferralPro. Please do not reply directly to this email.
        </div>
      </div>
    `;

    try {
      if (transporter) {
        await transporter.sendMail({
          from: env.SMTP_FROM,
          to: payload.referrerEmail,
          subject,
          text: textContent,
          html: htmlContent
        });
        await Notification.create({
          referralId: payload.referralId,
          type: 'EMAIL',
          recipient: payload.referrerEmail,
          subject,
          message: textContent,
          status: 'SENT',
          sentAt: new Date()
        });
        console.log(`📧 Email sent to ${payload.referrerEmail} for referral ${payload.referralId}`);
      } else {
        // Fallback: SMTP not configured, log cleanly
        console.log(`📨 [MOCK EMAIL DISPATCH] To: ${payload.referrerEmail} | Subject: "${subject}" | Referral ID: ${payload.referralId}`);
        await Notification.create({
          referralId: payload.referralId,
          type: 'EMAIL',
          recipient: payload.referrerEmail,
          subject,
          message: textContent,
          status: 'SENT_LOGGED',
          sentAt: new Date()
        });
      }
    } catch (err: any) {
      console.warn('⚠️ Notification service email failed (non-fatal):', err.message);
      await Notification.create({
        referralId: payload.referralId,
        type: 'EMAIL',
        recipient: payload.referrerEmail,
        subject,
        message: textContent,
        status: 'FAILED',
        errorMessage: err.message
      });
    }

    // Optional WhatsApp dispatch
    if (env.WHATSAPP_ENABLED) {
      this.sendWhatsAppNotification(payload.referrerName, payload.referralId, payload.status);
    }
  },

  /**
   * Dispatches status update notification email.
   */
  async sendStatusUpdateNotification(
    recipientEmail: string,
    referrerName: string,
    candidateName: string,
    jobTitle: string,
    referralId: string,
    newStatus: string,
    note?: string
  ): Promise<void> {
    const subject = `Referral Status Updated: ${newStatus} — ${referralId}`;
    const textContent = `
Dear ${referrerName},

The status of your candidate referral for ${candidateName} (${jobTitle}) has been updated.

Referral ID: ${referralId}
New Status: ${newStatus}
${note ? `Notes: ${note}` : ''}

You can view the full timeline and progress updates online.

Best regards,
Talent Acquisition Team
    `.trim();

    try {
      if (transporter) {
        await transporter.sendMail({
          from: env.SMTP_FROM,
          to: recipientEmail,
          subject,
          text: textContent
        });
        await Notification.create({
          referralId,
          type: 'EMAIL',
          recipient: recipientEmail,
          subject,
          message: textContent,
          status: 'SENT',
          sentAt: new Date()
        });
      } else {
        console.log(`📨 [MOCK EMAIL STATUS UPDATE] To: ${recipientEmail} | Status: ${newStatus} | ID: ${referralId}`);
        await Notification.create({
          referralId,
          type: 'EMAIL',
          recipient: recipientEmail,
          subject,
          message: textContent,
          status: 'SENT_LOGGED',
          sentAt: new Date()
        });
      }
    } catch (err: any) {
      console.warn('⚠️ Status notification email error (non-fatal):', err.message);
    }
  },

  /**
   * Sends WhatsApp notification or logs if provider API key is pending.
   */
  async sendWhatsAppNotification(recipientPhone: string, referralId: string, status: string): Promise<void> {
    console.log(`📱 [WHATSAPP DISPATCH] Phone: ${recipientPhone} | Referral ID: ${referralId} | Status: ${status}`);
    await Notification.create({
      referralId,
      type: 'WHATSAPP',
      recipient: recipientPhone,
      message: `Your referral ${referralId} is currently: ${status}`,
      status: 'SENT_LOGGED',
      sentAt: new Date()
    });
  }
};
