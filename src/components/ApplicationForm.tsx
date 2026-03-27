'use client';

import { useState } from 'react';
import { CheckIcon } from '@/components/icons';
import { FormField, inputCls } from '@/components/ui/FormField';

const COUNTRIES = [
  'Australia', 'Austria', 'Belgium', 'Brazil', 'Canada', 'Croatia', 'Czech Republic',
  'Denmark', 'Estonia', 'Finland', 'France', 'Germany', 'Greece', 'Hungary', 'Iceland',
  'India', 'Ireland', 'Israel', 'Italy', 'Latvia', 'Lithuania', 'Luxembourg', 'Malta',
  'Netherlands', 'New Zealand', 'Norway', 'Philippines', 'Poland', 'Portugal', 'Romania',
  'Singapore', 'Slovakia', 'Slovenia', 'South Africa', 'Spain', 'Sweden', 'Switzerland',
  'United Kingdom', 'United States', 'Other',
];

type SubmitStatus = 'idle' | 'loading' | 'success' | 'error';

export default function ApplicationForm() {
  const [status, setStatus] = useState<SubmitStatus>('idle');

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus('loading');

    const form = e.currentTarget;
    const getValue = (name: string) =>
      (form.elements.namedItem(name) as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement).value;

    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: getValue('name'),
          email: getValue('email'),
          phone: getValue('phone'),
          country: getValue('country'),
          room: getValue('room'),
          referral: getValue('referral'),
        }),
      });
      setStatus(res.ok ? 'success' : 'error');
    } catch {
      setStatus('error');
    }
  }

  if (status === 'success') {
    return (
      <div className="text-center py-16">
        <div className="inline-flex items-center justify-center w-14 h-14 border border-forest mb-6">
          <CheckIcon />
        </div>
        <h3 className="font-serif text-2xl text-charcoal mb-3">Application Received</h3>
        <p className="font-serif text-gray-500 text-[17px] leading-relaxed max-w-sm mx-auto">
          Thank you for applying. We&apos;ll be in touch soon with next steps.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <FormField label="Full Name">
        <input type="text" name="name" required className={inputCls} />
      </FormField>

      <FormField label="Email Address">
        <input type="email" name="email" required className={inputCls} />
      </FormField>

      <FormField label="Phone Number">
        <input type="tel" name="phone" className={inputCls} />
      </FormField>

      <FormField label="Country">
        <select name="country" required className={`${inputCls} appearance-none`}>
          <option value="">Select your country…</option>
          {COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </FormField>

      <FormField label="Room Preference">
        <select name="room" className={`${inputCls} appearance-none`}>
          <option value="shared">Shared Room — €990</option>
          <option value="private">Private Room — €1300</option>
        </select>
      </FormField>

      <FormField label="How did you hear about this retreat?">
        <textarea name="referral" rows={3} className={`${inputCls} resize-none`} />
      </FormField>

      {status === 'error' && (
        <p className="font-sans text-[13px] text-red-500">
          Something went wrong. Please try again or email us directly.
        </p>
      )}

      <button
        type="submit"
        disabled={status === 'loading'}
        className="w-full bg-forest text-white font-sans text-[12px] tracking-[0.2em] uppercase py-4 hover:bg-forest/90 transition-colors disabled:opacity-60 mt-2"
      >
        {status === 'loading' ? 'Submitting…' : 'Submit Application'}
      </button>
    </form>
  );
}
