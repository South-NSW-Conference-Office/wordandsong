'use client';

import { useState, useRef } from 'react';
import { CheckIcon } from '@/components/icons';
import { FormField, inputCls, inputErrorCls } from '@/components/ui/FormField';
import { venue } from '@/content/venue';

/**
 * Asks to book the venue for a run of nights.
 *
 * The request is provisional: staff hold the calendar and confirm by hand, so
 * this form must never read as a completed booking. That shapes the copy in the
 * success state — "request received", not "you're booked".
 *
 * Validation is duplicated in `lib/bookings.ts` and enforced there. What runs
 * here is only for a faster reply; the server never trusts it.
 */

type SubmitStatus = 'idle' | 'loading' | 'success' | 'error';
type FieldErrors = Record<string, string>;

const FUNCTION_TYPES = [
  'Retreat',
  'Camp',
  'Conference',
  'Church weekend',
  'Family gathering',
  'Other',
];

/** Today + n days as YYYY-MM-DD, for the date inputs' `min`. */
function isoDaysFromNow(days: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function SuccessPanel({ onClose }: { onClose: () => void }) {
  return (
    <div className="bg-white border border-gray-200 shadow-xl animate-fade-in">
      <div className="bg-forest px-8 py-6 text-center">
        <div className="inline-flex items-center justify-center w-12 h-12 border border-white/40 mb-4">
          <CheckIcon color="#fff" />
        </div>
        <h2 className="font-serif text-2xl text-white">Request Received</h2>
      </div>

      <div className="px-8 py-8 text-center">
        <p className="font-serif text-[18px] leading-relaxed text-charcoal mb-3">
          Thank you — we have your booking request.
        </p>
        <p className="font-serif text-[16px] leading-relaxed text-gray-500 mb-8">
          This is not a confirmed booking yet. We&apos;ll check your dates
          against our calendar and write back to you shortly.
        </p>

        <button
          onClick={onClose}
          className="w-full bg-forest text-white font-sans text-[12px] tracking-[0.2em] uppercase py-3 hover:bg-forest/90 transition-colors"
        >
          Make Another Request
        </button>
      </div>
    </div>
  );
}

export default function BookingRequestForm() {
  const [status, setStatus] = useState<SubmitStatus>('idle');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const cls = (field: string) => (errors[field] ? inputErrorCls : inputCls);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus('loading');
    setErrors({});
    setFormError(null);

    const form = e.currentTarget;
    const data = new FormData(form);
    const payload = Object.fromEntries(data.entries());

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        form.reset();
        setStatus('success');
        return;
      }

      const body = await res.json().catch(() => ({}));

      if (res.status === 422 && body.errors) {
        setErrors(body.errors as FieldErrors);
        setStatus('idle');
        return;
      }

      setFormError(body.error ?? 'Something went wrong. Please try again.');
      setStatus('error');
    } catch {
      setFormError('We could not reach the server. Please check your connection.');
      setStatus('error');
    }
  }

  if (status === 'success') {
    return <SuccessPanel onClose={() => setStatus('idle')} />;
  }

  const minDate = isoDaysFromNow(venue.stay.leadTimeDays);

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="space-y-5" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="Arrival" error={errors.startDate} htmlFor="startDate">
          <input
            id="startDate"
            type="date"
            name="startDate"
            min={minDate}
            required
            className={cls('startDate')}
          />
        </FormField>

        <FormField label="Departure" error={errors.endDate} htmlFor="endDate">
          <input
            id="endDate"
            type="date"
            name="endDate"
            min={minDate}
            required
            className={cls('endDate')}
          />
        </FormField>
      </div>

      <FormField
        label="Number of Guests"
        error={errors.groupSize}
        hint={`The venue takes ${venue.capacity.min}–${venue.capacity.max} guests.`}
        htmlFor="groupSize"
      >
        <input
          id="groupSize"
          type="number"
          name="groupSize"
          min={venue.capacity.min}
          max={venue.capacity.max}
          required
          className={cls('groupSize')}
        />
      </FormField>

      <FormField label="Type of Function" htmlFor="functionType">
        <select id="functionType" name="functionType" className={inputCls} defaultValue="">
          <option value="">Please choose…</option>
          {FUNCTION_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </FormField>

      <FormField label="Your Name" error={errors.contactName} htmlFor="contactName">
        <input
          id="contactName"
          type="text"
          name="contactName"
          required
          className={cls('contactName')}
        />
      </FormField>

      <FormField label="Email Address" error={errors.contactEmail} htmlFor="contactEmail">
        <input
          id="contactEmail"
          type="email"
          name="contactEmail"
          required
          className={cls('contactEmail')}
        />
      </FormField>

      <FormField label="Phone Number" htmlFor="contactPhone">
        <input id="contactPhone" type="tel" name="contactPhone" className={inputCls} />
      </FormField>

      <FormField label="Church or Organisation" htmlFor="organisation">
        <input id="organisation" type="text" name="organisation" className={inputCls} />
      </FormField>

      <FormField
        label="Anything Else"
        hint="Accessibility needs, catering, arrival times — anything that helps us plan."
        htmlFor="notes"
      >
        <textarea id="notes" name="notes" rows={4} className={inputCls} />
      </FormField>

      {/* Honeypot. Hidden from people, filled in by naive bots. */}
      <div aria-hidden="true" className="absolute left-[-9999px] w-px h-px overflow-hidden">
        <label htmlFor="website">Leave this field empty</label>
        <input id="website" type="text" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      {formError && (
        <p role="alert" className="font-sans text-[13px] text-red-600">
          {formError}
        </p>
      )}

      <button
        type="submit"
        disabled={status === 'loading'}
        className="w-full bg-forest text-white font-sans text-[12px] tracking-[0.2em] uppercase py-4 hover:bg-forest/90 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
      >
        {status === 'loading' ? 'Sending…' : 'Request These Dates'}
      </button>

      <p className="font-sans text-[12px] text-charcoal/50 text-center">
        Submitting sends us a request. We&apos;ll confirm your dates by email.
      </p>
    </form>
  );
}
