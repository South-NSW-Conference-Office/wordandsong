'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Booking } from '@/lib/db/schema';

/**
 * Confirm / decline / cancel / delete for one booking row.
 *
 * The error state exists chiefly for one message: the 409 that comes back when
 * confirming dates that clash with an already-confirmed booking. That refusal
 * is the database's double-booking guard doing its job, so it is shown inline
 * next to the buttons where the staff member is looking, not swallowed.
 */

const btnBase =
  'font-sans text-[11px] tracking-[0.15em] uppercase px-3 py-1.5 transition-colors disabled:opacity-50 disabled:cursor-not-allowed';

export function BookingActions({ booking }: { booking: Booking }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  async function act(payload: Record<string, unknown>) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/dashboard/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: booking.id, ...payload }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setError(body.error ?? 'Something went wrong.');
      }
      router.refresh();
    } catch {
      setError('Could not reach the server.');
    } finally {
      setBusy(false);
    }
  }

  const setStatus = (status: Booking['status']) => act({ action: 'status', status });

  function remove() {
    if (window.confirm(`Delete the request from ${booking.contactName}? This cannot be undone.`)) {
      act({ action: 'delete' });
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        {booking.status === 'pending' && (
          <>
            <button
              onClick={() => setStatus('confirmed')}
              disabled={busy}
              className={`${btnBase} bg-forest text-white hover:bg-forest/90`}
            >
              Confirm
            </button>
            <button
              onClick={() => setStatus('declined')}
              disabled={busy}
              className={`${btnBase} border border-charcoal/30 text-charcoal/70 hover:border-charcoal hover:text-charcoal`}
            >
              Decline
            </button>
          </>
        )}

        {booking.status === 'confirmed' && (
          <button
            onClick={() => setStatus('cancelled')}
            disabled={busy}
            className={`${btnBase} border border-red-300 text-red-700 hover:bg-red-50`}
          >
            Cancel Booking
          </button>
        )}

        {(booking.status === 'declined' || booking.status === 'cancelled') && (
          <>
            <button
              onClick={() => setStatus('confirmed')}
              disabled={busy}
              className={`${btnBase} border border-forest/40 text-forest hover:bg-forest hover:text-white`}
            >
              Confirm
            </button>
            <button
              onClick={remove}
              disabled={busy}
              className={`${btnBase} text-red-600/70 hover:text-red-700`}
            >
              Delete
            </button>
          </>
        )}
      </div>

      {error && (
        <p role="alert" className="mt-1.5 font-sans text-[11px] text-red-600 max-w-[220px]">
          {error}
        </p>
      )}
    </div>
  );
}
