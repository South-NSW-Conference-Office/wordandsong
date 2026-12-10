'use client';

import { useEffect, useState, useRef } from 'react';
import { CheckIcon } from '@/components/icons';
import { FormField, inputCls } from '@/components/ui/FormField';
import { site } from '@/content/site';

type SubmitStatus = 'idle' | 'loading' | 'success' | 'error';

// A native modal <dialog>: showModal() makes the page behind it inert, moves
// focus in, and closes it on Escape, which fires onClose like the button does.
function ConfirmationModal({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby="contact-sent-title"
      className="bg-white max-w-md w-[calc(100%-2rem)] p-0 shadow-2xl animate-fade-in backdrop:bg-black/60 backdrop:backdrop-blur-sm"
    >
      <div className="bg-forest px-8 py-6 text-center">
        <div className="inline-flex items-center justify-center w-12 h-12 border border-white/40 mb-4">
          <CheckIcon color="#fff" />
        </div>
        <h2 id="contact-sent-title" className="font-serif text-xl text-white md:text-2xl">Message Sent</h2>
      </div>
      <div className="px-8 py-8 text-center">
        <p className="font-serif text-[16px] leading-relaxed text-charcoal mb-8 md:text-[18px]">
          Thank you for reaching out.<br />
          We&apos;ll reply as soon as we can.
        </p>
        <form method="dialog">
          <button
            className="w-full bg-forest text-white font-sans text-[12px] tracking-[0.2em] uppercase py-3 hover:bg-forest/90 transition-colors"
          >
            Close
          </button>
        </form>
      </div>
    </dialog>
  );
}

export function ContactForm() {
  const [status, setStatus] = useState<SubmitStatus>('idle');
  const [showModal, setShowModal] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const handleClose = () => {
    setShowModal(false);
    setStatus('idle');
  };

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus('loading');

    const form = e.currentTarget;
    const getValue = (name: string) =>
      (form.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement).value;

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: getValue('name'),
          email: getValue('email'),
          subject: getValue('subject'),
          message: getValue('message'),
          website: getValue('website'), // honeypot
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

      <form ref={formRef} onSubmit={handleSubmit} className="space-y-3 md:space-y-4 text-left">
        {/* Name and email share a row: two short fields stacked made the form
            taller than the message box it exists to serve. */}
        <div className="grid sm:grid-cols-2 gap-3 md:gap-4">
          <FormField label="Name">
            <input type="text" name="name" required className={inputCls} />
          </FormField>

          <FormField label="Email Address">
            <input type="email" name="email" required className={inputCls} />
          </FormField>
        </div>

        <FormField label="Subject">
          <input type="text" name="subject" className={inputCls} />
        </FormField>

        <FormField label="Message">
          <textarea name="message" rows={4} required className={`${inputCls} resize-none h-20 md:h-auto`} />
        </FormField>

        {/* Honeypot — hidden from real users */}
        <div className="hidden" aria-hidden="true">
          <label>
            Website
            <input type="text" name="website" tabIndex={-1} autoComplete="off" />
          </label>
        </div>

        {status === 'error' && (
          <p role="alert" className="font-sans text-[12px] text-charcoal border-l-2 border-gold pl-3 md:text-[13px]">
            Something went wrong. Please try again or email us directly at{' '}
            <a href={`mailto:${site.email}`} className="underline underline-offset-2 hover:text-forest">
              {site.email}
            </a>
            .
          </p>
        )}

        {/* Not full-width: this is the lesser of the page's two forms, and a
            full-bleed forest bar here reads as loud as the application's. */}
        <div className="text-center pt-1">
          <button
            type="submit"
            disabled={status === 'loading'}
            className="inline-block bg-forest text-white font-sans text-[10px] md:text-[12px] tracking-[0.15em] md:tracking-[0.2em] uppercase px-8 md:px-10 py-3 hover:bg-forest/90 transition-colors disabled:opacity-60"
          >
            {status === 'loading' ? 'Sending…' : 'Send Message'}
          </button>
        </div>
      </form>
    </>
  );
}
