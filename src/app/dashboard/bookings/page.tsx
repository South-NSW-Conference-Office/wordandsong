import Image from 'next/image';
import Link from 'next/link';
import { listBookingRequests, nightsBetween, spansOverlap } from '@/lib/bookings';
import { isDatabaseConfigured } from '@/lib/db';
import type { Booking } from '@/lib/db/schema';
import { LogoutButton } from '../LogoutButton';
import { BookingActions } from './BookingActions';
import { BookingsCalendar } from './BookingsCalendar';

export const dynamic = 'force-dynamic';

/**
 * Venue bookings dashboard: what needs a decision, what the calendar looks
 * like, and everything that has come in.
 *
 * The conflict advisories here are advice, not enforcement — they tell staff
 * that a pending request clashes with a confirmed booking (it cannot be
 * confirmed as-is) or competes with another pending request (whichever is
 * confirmed first wins). The database's exclusion constraint is what actually
 * prevents a double-booking, so a stale page can never cause one; the worst a
 * stale advisory produces is a clear 409 from the confirm button.
 */

const DATE_FMT = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});
const fmt = (iso: string) => DATE_FMT.format(new Date(`${iso}T00:00:00Z`));

const STATUS_STYLES: Record<Booking['status'], string> = {
  pending: 'bg-gold/20 text-yellow-800',
  confirmed: 'bg-forest/10 text-forest',
  declined: 'bg-gray-100 text-charcoal/50',
  cancelled: 'bg-red-50 text-red-700',
};

function StatusPill({ status }: { status: Booking['status'] }) {
  return (
    <span
      className={`font-sans text-[11px] tracking-wide uppercase px-2 py-1 whitespace-nowrap ${STATUS_STYLES[status]}`}
    >
      {status}
    </span>
  );
}

function Notice({ title, body }: { title: string; body: string }) {
  return (
    <div className="bg-white border border-gray-200 p-10 text-center shadow-sm">
      <p className="font-sans text-[13px] tracking-[0.15em] uppercase text-charcoal/50 mb-2">
        {title}
      </p>
      <p className="font-serif text-[16px] text-charcoal/60">{body}</p>
    </div>
  );
}

export default async function BookingsDashboardPage() {
  let all: Booking[] | null = null;
  let loadError = false;

  if (isDatabaseConfigured()) {
    try {
      all = await listBookingRequests();
    } catch (err) {
      console.error('Failed to load bookings:', err);
      loadError = true;
    }
  }

  const today = new Date().toISOString().slice(0, 10);

  const bookings = all ?? [];
  const pending = bookings.filter((b) => b.status === 'pending');
  const confirmed = bookings.filter((b) => b.status === 'confirmed');
  const upcoming = confirmed
    .filter((b) => b.endDate > today)
    .sort((a, b) => a.startDate.localeCompare(b.startDate));
  const upcomingNights = upcoming.reduce((n, b) => n + nightsBetween(b.startDate, b.endDate), 0);
  const nextArrival = upcoming.find((b) => b.startDate >= today);

  /** How a pending request relates to everything else on the books. */
  function advisory(b: Booking): { label: string; cls: string } | null {
    if (confirmed.some((c) => spansOverlap(b.startDate, b.endDate, c.startDate, c.endDate))) {
      return { label: 'Clashes with confirmed', cls: 'bg-red-50 text-red-700 border border-red-200' };
    }
    const rivals = pending.filter(
      (p) => p.id !== b.id && spansOverlap(b.startDate, b.endDate, p.startDate, p.endDate)
    ).length;
    if (rivals > 0) {
      return {
        label: `Contested by ${rivals} other${rivals === 1 ? '' : 's'}`,
        cls: 'bg-gold/20 text-yellow-800 border border-gold/40',
      };
    }
    return null;
  }

  return (
    <main className="min-h-screen bg-cream font-serif">
      <header className="bg-forest px-6 md:px-10 py-5 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Image
            src="https://s3.ap-southeast-2.wasabisys.com/adventistcommunityservices/wordandsong/logo.png"
            alt="Word & Song"
            width={120}
            height={80}
            className="w-24 object-contain"
          />
          <div className="border-l border-white/20 pl-4">
            <p className="font-sans text-[10px] tracking-[0.25em] uppercase text-white/60">Admin</p>
            <p className="font-sans text-[13px] tracking-[0.15em] uppercase text-white">
              Venue Bookings
            </p>
          </div>
        </div>
        <nav className="flex items-center gap-5">
          <Link
            href="/dashboard"
            className="font-sans text-[11px] tracking-[0.2em] uppercase text-white/70 hover:text-white transition-colors"
          >
            Registrations
          </Link>
          <LogoutButton />
        </nav>
      </header>

      <div className="max-w-7xl mx-auto px-6 md:px-10 py-10">
        {!isDatabaseConfigured() ? (
          <Notice
            title="Database not configured"
            body="Set DATABASE_URL and redeploy — booking requests cannot be stored or shown until it is."
          />
        ) : loadError ? (
          <Notice
            title="Could not load bookings"
            body="The database did not respond. Check the server logs, then reload this page."
          />
        ) : (
          <>
            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
              {[
                { label: 'Awaiting Decision', value: pending.length, sub: 'requests' },
                { label: 'Upcoming Stays', value: upcoming.length, sub: 'confirmed' },
                { label: 'Nights Booked', value: upcomingNights, sub: 'upcoming' },
                {
                  label: 'Next Arrival',
                  value: nextArrival ? fmt(nextArrival.startDate) : '—',
                  sub: nextArrival ? nextArrival.contactName : 'nothing scheduled',
                },
              ].map((s) => (
                <div key={s.label} className="bg-white border border-gray-200 p-5 text-center shadow-sm">
                  <p className="font-sans text-[11px] tracking-[0.2em] uppercase text-charcoal/50 mb-1">
                    {s.label}
                  </p>
                  <p className="text-3xl text-charcoal mb-0.5">{s.value}</p>
                  <p className="font-sans text-[11px] text-charcoal/40 truncate">{s.sub}</p>
                </div>
              ))}
            </div>

            {/* Calendar */}
            <div className="mb-10">
              <h2 className="text-xl text-charcoal mb-4">Next Six Months</h2>
              <BookingsCalendar bookings={bookings} />
            </div>

            {/* Awaiting decision */}
            <div className="bg-white border border-gray-200 shadow-sm overflow-x-auto mb-10">
              <div className="px-6 py-4 border-b border-gray-100">
                <h2 className="text-xl text-charcoal">
                  Awaiting Decision
                  <span className="font-sans text-[12px] text-charcoal/40 ml-2">{pending.length}</span>
                </h2>
              </div>
              {pending.length === 0 ? (
                <div className="text-center py-14">
                  <p className="font-sans text-[13px] tracking-[0.15em] uppercase text-charcoal/30">
                    Nothing waiting — all caught up
                  </p>
                </div>
              ) : (
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-gray-100 bg-cream/50">
                      {['Dates', 'Group', 'Contact', 'Function', 'Notes', 'Conflicts', 'Actions'].map(
                        (h) => (
                          <th
                            key={h}
                            className="px-4 py-3 font-sans text-[11px] tracking-[0.15em] uppercase text-charcoal/50 whitespace-nowrap"
                          >
                            {h}
                          </th>
                        )
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {pending.map((b) => {
                      const flag = advisory(b);
                      return (
                        <tr key={b.id} className="border-b border-gray-50 hover:bg-cream/30 transition-colors align-top">
                          <td className="px-4 py-3 whitespace-nowrap">
                            <p className="text-[15px] text-charcoal font-medium">
                              {fmt(b.startDate)} → {fmt(b.endDate)}
                            </p>
                            <p className="font-sans text-[12px] text-charcoal/50">
                              {nightsBetween(b.startDate, b.endDate)} nights
                            </p>
                          </td>
                          <td className="px-4 py-3 text-[15px] text-charcoal whitespace-nowrap">
                            {b.groupSize} guests
                            {b.organisation && (
                              <p className="font-sans text-[12px] text-charcoal/50 max-w-[160px] truncate">
                                {b.organisation}
                              </p>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <p className="text-[15px] text-charcoal whitespace-nowrap">{b.contactName}</p>
                            <p className="font-sans text-[12px] text-charcoal/50">{b.contactEmail}</p>
                            {b.contactPhone && (
                              <p className="font-sans text-[12px] text-charcoal/50">{b.contactPhone}</p>
                            )}
                          </td>
                          <td className="px-4 py-3 text-[14px] text-charcoal/70 whitespace-nowrap">
                            {b.functionType || '—'}
                          </td>
                          <td className="px-4 py-3 text-[13px] text-charcoal/60 max-w-[220px]">
                            <p className="line-clamp-3 whitespace-pre-wrap">{b.notes || '—'}</p>
                          </td>
                          <td className="px-4 py-3">
                            {flag ? (
                              <span
                                className={`font-sans text-[11px] px-2 py-1 whitespace-nowrap ${flag.cls}`}
                              >
                                {flag.label}
                              </span>
                            ) : (
                              <span className="font-sans text-[11px] text-charcoal/30">None</span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <BookingActions booking={b} />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>

            {/* Everything */}
            <div className="bg-white border border-gray-200 shadow-sm overflow-x-auto">
              <div className="px-6 py-4 border-b border-gray-100">
                <h2 className="text-xl text-charcoal">
                  All Requests
                  <span className="font-sans text-[12px] text-charcoal/40 ml-2">{bookings.length}</span>
                </h2>
              </div>
              {bookings.length === 0 ? (
                <div className="text-center py-14">
                  <p className="font-sans text-[13px] tracking-[0.15em] uppercase text-charcoal/30">
                    No booking requests yet
                  </p>
                </div>
              ) : (
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-gray-100 bg-cream/50">
                      {['Dates', 'Group', 'Contact', 'Submitted', 'Status', 'Actions'].map((h) => (
                        <th
                          key={h}
                          className="px-4 py-3 font-sans text-[11px] tracking-[0.15em] uppercase text-charcoal/50 whitespace-nowrap"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map((b) => (
                      <tr key={b.id} className="border-b border-gray-50 hover:bg-cream/30 transition-colors align-top">
                        <td className="px-4 py-3 text-[14px] text-charcoal whitespace-nowrap">
                          {fmt(b.startDate)} → {fmt(b.endDate)}
                        </td>
                        <td className="px-4 py-3 text-[14px] text-charcoal/70 whitespace-nowrap">
                          {b.groupSize} guests
                        </td>
                        <td className="px-4 py-3">
                          <p className="text-[14px] text-charcoal whitespace-nowrap">{b.contactName}</p>
                          <p className="font-sans text-[12px] text-charcoal/50">{b.contactEmail}</p>
                        </td>
                        <td className="px-4 py-3 font-sans text-[13px] text-charcoal/50 whitespace-nowrap">
                          {new Date(b.submittedAt).toLocaleDateString('en-GB', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </td>
                        <td className="px-4 py-3">
                          <StatusPill status={b.status} />
                        </td>
                        <td className="px-4 py-3">
                          <BookingActions booking={b} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
