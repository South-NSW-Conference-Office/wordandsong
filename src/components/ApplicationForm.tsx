'use client';

import { useState, useRef } from 'react';
import { CheckIcon } from '@/components/icons';
import { FormField, inputCls } from '@/components/ui/FormField';
import type { BatchKey } from '@/lib/types';

const COUNTRIES = [
  'Australia', 'Austria', 'Belgium', 'Brazil', 'Canada', 'Croatia', 'Czech Republic',
  'Denmark', 'Estonia', 'Finland', 'France', 'Germany', 'Greece', 'Hungary', 'Iceland',
  'India', 'Ireland', 'Israel', 'Italy', 'Latvia', 'Lithuania', 'Luxembourg', 'Malta',
  'Netherlands', 'New Zealand', 'Norway', 'Philippines', 'Poland', 'Portugal', 'Romania',
  'Singapore', 'Slovakia', 'Slovenia', 'South Africa', 'Spain', 'Sweden', 'Switzerland',
  'United Kingdom', 'United States', 'Other',
];

type SubmitStatus = 'idle' | 'loading' | 'success' | 'error';

function ConfirmationModal({ onClose }: { onClose: () => void }) {
  return (
    // z-60 so the receipt sits above the application dialog itself.
    <div className="fixed inset-0 z-[60] flex items-center justify-center px-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white max-w-md w-full shadow-2xl animate-fade-in">
        {/* Forest top bar */}
        <div className="bg-forest px-8 py-6 text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 border border-white/40 mb-4">
            <CheckIcon color="#fff" />
          </div>
          <h2 className="font-serif text-xl text-white md:text-2xl">Application Received</h2>
        </div>

        {/* Body */}
        <div className="px-8 py-8 text-center">
          <p className="font-serif text-[16px] leading-relaxed text-charcoal mb-3 md:text-[18px]">
            Thank you for applying to the<br />Word &amp; Song Sabbatical.
          </p>
          <p className="font-serif text-[15px] leading-relaxed text-gray-500 mb-8 md:text-[16px]">
            We&apos;ll be in touch soon with next steps.<br />
            June 8–18, 2026 &bull; Mikkeli, Finland
          </p>

          <button
            onClick={onClose}
            className="w-full bg-forest text-white font-sans text-[12px] tracking-[0.2em] uppercase py-3 hover:bg-forest/90 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ApplicationForm({
  batch = 'fall',
  onDone,
}: {
  batch?: BatchKey;
  /** Called when the applicant dismisses the confirmation, so a parent dialog
   *  can close itself rather than leaving an empty form behind the receipt. */
  onDone?: () => void;
}) {
  const [status, setStatus] = useState<SubmitStatus>('idle');
  const [showModal, setShowModal] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const handleClose = () => {
    setShowModal(false);
    setStatus('idle');
    onDone?.();
  };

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
          batch: getValue('batch'),
          name: getValue('name'),
          email: getValue('email'),
          country: getValue('country'),
          referral: getValue('referral'),
        }),
      });

      if (res.ok) {
        formRef.current?.reset();
        setStatus('success');
        setShowModal(true);
      } else {
        setStatus('error');
      }
    } catch {
      setStatus('error');
    }
  }

  return (
    <>
      {showModal && <ConfirmationModal onClose={handleClose} />}

      <form ref={formRef} onSubmit={handleSubmit} className="space-y-4">
        {/* The intake comes from whichever season button was pressed, so it is
            carried as a hidden value rather than asked for again. */}
        <input type="hidden" name="batch" value={batch} />

        <div className="grid sm:grid-cols-2 gap-4">
          <FormField label="Full Name">
            <input type="text" name="name" required className={inputCls} />
          </FormField>

          <FormField label="Email Address">
            <input type="email" name="email" required className={inputCls} />
          </FormField>
        </div>

        <FormField label="Country">
          <select name="country" required className={`${inputCls} appearance-none`}>
            <option value="">Select your country…</option>
            {COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </FormField>

        <FormField label="How did you hear about this retreat?">
          <textarea name="referral" rows={2} className={`${inputCls} resize-none`} />
        </FormField>

        {status === 'error' && (
          <p className="font-sans text-[12px] text-red-500 md:text-[13px]">
            Something went wrong. Please try again or email us directly.
          </p>
        )}

        <button
          type="submit"
          disabled={status === 'loading'}
          className="w-full bg-forest text-white font-sans text-[12px] tracking-[0.2em] uppercase py-3 hover:bg-forest/90 transition-colors disabled:opacity-60 mt-2"
        >
          {status === 'loading' ? 'Submitting…' : 'Submit Application'}
        </button>
      </form>
    </>
  );
}
