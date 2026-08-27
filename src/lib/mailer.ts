import nodemailer from 'nodemailer';
import type { Registration } from './types';
import { nightsBetween } from './bookings';

/** The fields of a booking these emails need — narrower than the full row. */
type BookingLike = {
  startDate: string;
  endDate: string;
  groupSize: number;
  contactName: string;
  contactEmail: string;
  contactPhone: string | null;
  organisation: string | null;
  functionType: string | null;
  notes: string | null;
};

/** YYYY-MM-DD rendered for a human, in a form that is unambiguous internationally. */
const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });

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

/**
 * Tells staff a group has asked to book the venue.
 *
 * The database is the durable record now, so unlike the old registration path
 * a failure here loses a notification, not the booking itself. It is still
 * worth surfacing: staff hold the calendar, and a request nobody hears about
 * is a request nobody answers.
 */
export async function sendBookingRequestNotification(b: BookingLike) {
  const nights = nightsBetween(b.startDate, b.endDate);
  const rows: [string, string][] = [
    ['Dates', `${formatDate(b.startDate)} → ${formatDate(b.endDate)}`],
    ['Nights', String(nights)],
    ['Group size', String(b.groupSize)],
    ['Name', b.contactName],
    ['Email', b.contactEmail],
    ['Phone', b.contactPhone || '—'],
    ['Organisation', b.organisation || '—'],
    ['Function', b.functionType || '—'],
  ];

  await transporter.sendMail({
    from: FROM,
    to: NOTIFY_TO,
    replyTo: b.contactEmail,
    subject: `Booking request — ${b.contactName}, ${formatDate(b.startDate)}`,
    html: `
      <div style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto; color: #2c2c2c;">
        <div style="background: #3a5a3a; padding: 24px 32px;">
          <p style="margin: 0; font-family: sans-serif; font-size: 11px; letter-spacing: 0.2em; text-transform: uppercase; color: rgba(255,255,255,0.6);">Word &amp; Song</p>
          <h1 style="margin: 6px 0 0; font-size: 22px; color: #fff; font-weight: normal;">New Booking Request</h1>
        </div>

        <div style="background: #faf8f4; padding: 32px;">
          <table style="width: 100%; border-collapse: collapse;">
            ${rows
              .map(
                ([label, value]) => `
              <tr>
                <td style="padding: 10px 0; font-family: sans-serif; font-size: 11px; letter-spacing: 0.15em; text-transform: uppercase; color: #888; width: 140px; vertical-align: top;">${label}</td>
                <td style="padding: 10px 0; font-size: 17px; color: #2c2c2c; border-bottom: 1px solid #e8e4dc;">${escapeHtml(value)}</td>
              </tr>`
              )
              .join('')}
          </table>

          ${
            b.notes
              ? `<p style="margin-top: 24px; font-size: 17px; line-height: 1.6; white-space: pre-wrap;">${escapeHtml(b.notes)}</p>`
              : ''
          }

          <p style="margin-top: 24px; font-family: sans-serif; font-size: 13px; color: #666;">
            This request is <strong>provisional</strong> until someone confirms it in the dashboard.
          </p>

          <div style="margin-top: 20px;">
            <a href="${process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'}/dashboard/bookings"
               style="display: inline-block; background: #3a5a3a; color: #fff; font-family: sans-serif; font-size: 11px; letter-spacing: 0.2em; text-transform: uppercase; padding: 12px 24px; text-decoration: none;">
              Review Request
            </a>
          </div>
        </div>
      </div>
    `,
  });
}

/**
 * Tells the requester we have their request — and, importantly, that it is not
 * yet a booking. Staff confirm manually, so silence after submitting would
 * otherwise read as "booked".
 */
export async function sendBookingAcknowledgement(b: BookingLike) {
  await transporter.sendMail({
    from: FROM,
    to: b.contactEmail,
    replyTo: NOTIFY_TO[0],
    subject: 'We have your booking request — Word & Song',
    html: `
      <div style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto; color: #2c2c2c;">
        <div style="background: #3a5a3a; padding: 24px 32px;">
          <p style="margin: 0; font-family: sans-serif; font-size: 11px; letter-spacing: 0.2em; text-transform: uppercase; color: rgba(255,255,255,0.6);">Word &amp; Song</p>
          <h1 style="margin: 6px 0 0; font-size: 22px; color: #fff; font-weight: normal;">Thank you — we have your request</h1>
        </div>

        <div style="background: #faf8f4; padding: 32px;">
          <p style="margin: 0 0 20px; font-size: 17px; line-height: 1.6;">
            Dear ${escapeHtml(b.contactName)},
          </p>
          <p style="margin: 0 0 20px; font-size: 17px; line-height: 1.6;">
            We have received your request to book from
            <strong>${formatDate(b.startDate)}</strong> to
            <strong>${formatDate(b.endDate)}</strong>
            for ${b.groupSize} ${b.groupSize === 1 ? 'guest' : 'guests'}.
          </p>
          <p style="margin: 0 0 20px; font-size: 17px; line-height: 1.6;">
            This is <strong>not yet a confirmed booking</strong>. We will check the
            dates against our calendar and write back to you shortly.
          </p>
          <p style="margin: 0; font-size: 17px; line-height: 1.6;">
            Warmly,<br />Word &amp; Song
          </p>
        </div>
      </div>
    `,
  });
}

/**
 * Tells the requester what staff decided. Sent for confirmations and declines —
 * the two decisions the dashboard makes routinely. Cancelling an
 * already-confirmed booking is deliberately not automated: that conversation
 * should come from a person, not a template.
 */
export async function sendBookingDecision(b: BookingLike, decision: 'confirmed' | 'declined') {
  const confirmed = decision === 'confirmed';
  const nights = nightsBetween(b.startDate, b.endDate);

  await transporter.sendMail({
    from: FROM,
    to: b.contactEmail,
    replyTo: NOTIFY_TO[0],
    subject: confirmed
      ? 'Your booking is confirmed — Word & Song'
      : 'About your booking request — Word & Song',
    html: `
      <div style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto; color: #2c2c2c;">
        <div style="background: #3a5a3a; padding: 24px 32px;">
          <p style="margin: 0; font-family: sans-serif; font-size: 11px; letter-spacing: 0.2em; text-transform: uppercase; color: rgba(255,255,255,0.6);">Word &amp; Song</p>
          <h1 style="margin: 6px 0 0; font-size: 22px; color: #fff; font-weight: normal;">
            ${confirmed ? 'Your Booking Is Confirmed' : 'About Your Booking Request'}
          </h1>
        </div>

        <div style="background: #faf8f4; padding: 32px;">
          <p style="margin: 0 0 20px; font-size: 17px; line-height: 1.6;">
            Dear ${escapeHtml(b.contactName)},
          </p>
          ${
            confirmed
              ? `
          <p style="margin: 0 0 20px; font-size: 17px; line-height: 1.6;">
            Your booking from <strong>${formatDate(b.startDate)}</strong> to
            <strong>${formatDate(b.endDate)}</strong> (${nights} ${nights === 1 ? 'night' : 'nights'},
            ${b.groupSize} ${b.groupSize === 1 ? 'guest' : 'guests'}) is confirmed.
          </p>
          <p style="margin: 0 0 20px; font-size: 17px; line-height: 1.6;">
            We will be in touch closer to the time with arrival details. If
            anything changes on your side, just reply to this email.
          </p>`
              : `
          <p style="margin: 0 0 20px; font-size: 17px; line-height: 1.6;">
            Thank you for asking about
            <strong>${formatDate(b.startDate)}</strong> to
            <strong>${formatDate(b.endDate)}</strong>. We are sorry — we are not
            able to accommodate those dates.
          </p>
          <p style="margin: 0 0 20px; font-size: 17px; line-height: 1.6;">
            If your plans are flexible, reply to this email and we will gladly
            look at other dates with you.
          </p>`
          }
          <p style="margin: 0; font-size: 17px; line-height: 1.6;">
            Warmly,<br />Word &amp; Song
          </p>
        </div>
      </div>
    `,
  });
}

export async function sendRegistrationNotification(r: Registration) {
  const roomLabel = r.room === 'private' ? 'Private Room — €1300' : 'Shared Room — €990';

  await transporter.sendMail({
    from: FROM,
    to: NOTIFY_TO,
    subject: `New Application — ${r.name}`,
    html: `
      <div style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto; color: #2c2c2c;">
        <div style="background: #3a5a3a; padding: 24px 32px;">
          <p style="margin: 0; font-family: sans-serif; font-size: 11px; letter-spacing: 0.2em; text-transform: uppercase; color: rgba(255,255,255,0.6);">Word & Song Sabbatical</p>
          <h1 style="margin: 6px 0 0; font-size: 22px; color: #fff; font-weight: normal;">New Registration</h1>
        </div>

        <div style="background: #faf8f4; padding: 32px;">
          <table style="width: 100%; border-collapse: collapse;">
            ${[
              ['Name', r.name],
              ['Email', r.email],
              ['Phone', r.phone || '—'],
              ['Country', r.country],
              ['Room', roomLabel],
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
