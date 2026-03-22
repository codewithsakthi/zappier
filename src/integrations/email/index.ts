import nodemailer from 'nodemailer';
import { IntegrationDefinition, IntegrationHandler, ExecutionContext } from '../types';

export const EmailActionDefinition: IntegrationDefinition = {
  id: 'email-send',
  name: 'Send Email',
  type: 'action',
  description: 'Send an email via SMTP',
  fields: [
    { key: 'to', label: 'To', type: 'string', required: true },
    { key: 'subject', label: 'Subject', type: 'string', required: true },
    { key: 'text', label: 'Body Text', type: 'string', required: true },
  ],
};

export const EmailAction: IntegrationHandler = {
  execute: async (config: any, context: ExecutionContext) => {
    try {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: Number(process.env.SMTP_PORT) || 587,
        secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });

      const info = await transporter.sendMail({
        from: `"Zapier Clone" <${process.env.SMTP_USER}>`,
        to: config.to,
        subject: config.subject,
        text: config.text,
      });

      return {
        messageId: info.messageId,
        status: 'Email sent successfully',
      };
    } catch (error: any) {
      throw new Error(`Failed to send email: ${error.message}`);
    }
  },
};
