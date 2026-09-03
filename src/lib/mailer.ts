import nodemailer from 'nodemailer';
import type { Registration } from './types';
import { sabbaticalBatches } from '@/content/site';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT ?? 587),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const NOTIFY_TO = ['fgtalonding@adventist.ph', 'wordandsong@outlook.com'];
const FROM = process.env.SMTP_FROM ?? process.env.SMTP_USER;

export type ContactMessage = {
  name: string;
  email: string;
  subject: string;
  message: string;
};

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export async function sendContactNotification(raw: ContactMessage) {
  const c = {
    name: escapeHtml(raw.name),
    email: escapeHtml(raw.email),
    subject: escapeHtml(raw.subject),
    message: escapeHtml(raw.message),
  };
  await transporter.sendMail({
    from: FROM,
    to: NOTIFY_TO,
    replyTo: raw.email,
    subject: `Contact Form — ${raw.subject || raw.name}`,
    html: `
      <div style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto; color: #2c2c2c;">
        <div style="background: #3a5a3a; padding: 24px 32px;">
          <p style="margin: 0; font-family: sans-serif; font-size: 11px; letter-spacing: 0.2em; text-transform: uppercase; color: rgba(255,255,255,0.6);">Word & Song</p>
          <h1 style="margin: 6px 0 0; font-size: 22px; color: #fff; font-weight: normal;">New Contact Message</h1>
        </div>

        <div style="background: #faf8f4; padding: 32px;">
          <table style="width: 100%; border-collapse: collapse;">
            ${[
              ['Name', c.name],
              ['Email', c.email],
              ['Subject', c.subject || '—'],
            ]
              .map(
                ([label, value]) => `
              <tr>
                <td style="padding: 10px 0; font-family: sans-serif; font-size: 11px; letter-spacing: 0.15em; text-transform: uppercase; color: #888; width: 140px; vertical-align: top;">${label}</td>
                <td style="padding: 10px 0; font-size: 17px; color: #2c2c2c; border-bottom: 1px solid #e8e4dc;">${value}</td>
              </tr>`
              )
              .join('')}
          </table>

          <p style="margin-top: 24px; font-size: 17px; line-height: 1.6; white-space: pre-wrap;">${c.message}</p>
        </div>
      </div>
    `,
  });
}

export async function sendNewsletterNotification(email: string, source: string) {
  const e = escapeHtml(email);
  const s = escapeHtml(source);
  await transporter.sendMail({
    from: FROM,
    to: NOTIFY_TO,
    replyTo: email,
    subject: `Newsletter signup — ${email}`,
    html: `
      <div style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto; color: #2c2c2c;">
        <div style="background: #3a5a3a; padding: 24px 32px;">
          <p style="margin: 0; font-family: sans-serif; font-size: 11px; letter-spacing: 0.2em; text-transform: uppercase; color: rgba(255,255,255,0.6);">Word &amp; Song</p>
          <h1 style="margin: 6px 0 0; font-size: 22px; color: #fff; font-weight: normal;">New Newsletter Signup</h1>
        </div>
        <div style="background: #faf8f4; padding: 32px;">
          <table style="width: 100%; border-collapse: collapse;">
            ${[
              ['Email', e],
              ['Signed up from', s],
            ]
              .map(
                ([label, value]) => `
              <tr>
                <td style="padding: 10px 0; font-family: sans-serif; font-size: 11px; letter-spacing: 0.15em; text-transform: uppercase; color: #888; width: 140px; vertical-align: top;">${label}</td>
                <td style="padding: 10px 0; font-size: 17px; color: #2c2c2c; border-bottom: 1px solid #e8e4dc;">${value}</td>
              </tr>`
              )
              .join('')}
          </table>
        </div>
      </div>
    `,
  });
}

export async function sendRegistrationNotification(r: Registration) {
  // Room and phone are no longer asked for; older records may still carry them.
  const roomLabel = r.room === 'private'
    ? 'Private Room — €1300'
    : r.room === 'shared'
      ? 'Shared Room — €990'
      : null;
  const batchLabel = r.batch
    ? sabbaticalBatches.find((b) => b.key === r.batch)?.label ?? r.batch
    : 'Not specified';

  await transporter.sendMail({
    from: FROM,
    to: NOTIFY_TO,
    // The intake goes in the subject: this email is the durable record, and it
    // is what the ministry sorts applicants by.
    subject: `New Application (${batchLabel}) — ${r.name}`,
    html: `
      <div style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto; color: #2c2c2c;">
        <div style="background: #3a5a3a; padding: 24px 32px;">
          <p style="margin: 0; font-family: sans-serif; font-size: 11px; letter-spacing: 0.2em; text-transform: uppercase; color: rgba(255,255,255,0.6);">Word & Song Sabbatical</p>
          <h1 style="margin: 6px 0 0; font-size: 22px; color: #fff; font-weight: normal;">New Registration</h1>
        </div>

        <div style="background: #faf8f4; padding: 32px;">
          <table style="width: 100%; border-collapse: collapse;">
            ${[
              ['Intake', batchLabel],
              ['Name', r.name],
              ['Email', r.email],
              ['Country', r.country],
              ...(r.phone ? [['Phone', r.phone]] : []),
              ...(roomLabel ? [['Room', roomLabel]] : []),
              ['How they heard', r.referral || '—'],
              ['Submitted', new Date(r.submittedAt).toLocaleString('en-GB', { dateStyle: 'long', timeStyle: 'short' })],
            ]
              .map(
                ([label, value]) => `
              <tr>
                <td style="padding: 10px 0; font-family: sans-serif; font-size: 11px; letter-spacing: 0.15em; text-transform: uppercase; color: #888; width: 140px; vertical-align: top;">${label}</td>
                <td style="padding: 10px 0; font-size: 17px; color: #2c2c2c; border-bottom: 1px solid #e8e4dc;">${value}</td>
              </tr>`
              )
              .join('')}
          </table>

          <div style="margin-top: 28px;">
            <a href="${process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'}/dashboard"
               style="display: inline-block; background: #3a5a3a; color: #fff; font-family: sans-serif; font-size: 11px; letter-spacing: 0.2em; text-transform: uppercase; padding: 12px 24px; text-decoration: none;">
              View Dashboard
            </a>
          </div>
        </div>

        <div style="padding: 16px 32px; text-align: center;">
          <p style="font-family: sans-serif; font-size: 11px; color: #aaa; margin: 0;">
            Word &amp; Song Sabbatical &bull; June 8–18, 2026 &bull; Mikkeli, Finland
          </p>
        </div>
      </div>
    `,
  });
}
