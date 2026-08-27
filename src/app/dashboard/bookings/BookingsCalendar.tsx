import type { Booking } from '@/lib/db/schema';

/**
 * Six months of whole-venue availability at a glance.
 *
 * Pure server rendering — the calendar is a read of the same rows the tables
 * below it show, so there is nothing to hydrate. All date arithmetic is UTC:
 * bookings are calendar dates, and building cells in local time would shift
 * spans by a day for a viewer west of UTC.
 *
 * A day is shown occupied when some confirmed booking has start <= day < end —
 * the half-open span used everywhere else, so a departure day renders free for
 * the next arrival. Pending requests shade gold underneath; confirmed wins
 * when both cover a day, because the calendar answers "is the venue taken?",
 * and a pending request never takes the venue.
 */

type DayInfo = { confirmed?: string; pending?: string };

/** YYYY-MM-DD for a UTC year/month(0-based)/day. */
function iso(year: number, month: number, day: number): string {
  return new Date(Date.UTC(year, month, day)).toISOString().slice(0, 10);
}

const MONTH_LABEL = new Intl.DateTimeFormat('en-GB', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

function Month({
  year,
  month,
  days,
  today,
}: {
  year: number;
  month: number;
  days: Map<string, DayInfo>;
  today: string;
}) {
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  // getUTCDay: Sunday 0 … Saturday 6 → Monday-first column index 0…6.
  const firstColumn = (new Date(Date.UTC(year, month, 1)).getUTCDay() + 6) % 7;

  const cells: (number | null)[] = [
    ...Array.from({ length: firstColumn }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  return (
    <div className="bg-white border border-gray-200 p-4 shadow-sm">
      <p className="font-sans text-[12px] tracking-[0.2em] uppercase text-charcoal/60 mb-3">
        {MONTH_LABEL.format(new Date(Date.UTC(year, month, 1)))}
      </p>
      <div className="grid grid-cols-7 gap-1">
        {WEEKDAYS.map((d, i) => (
          <div
            key={`${d}-${i}`}
            className="text-center font-sans text-[10px] uppercase text-charcoal/30 pb-1"
          >
            {d}
          </div>
        ))}
        {cells.map((day, i) => {
          if (day === null) return <div key={`empty-${i}`} />;
          const key = iso(year, month, day);
          const info = days.get(key);
          const isToday = key === today;

          let cls = 'text-charcoal/60';
          let title: string | undefined;
          if (info?.confirmed) {
            cls = 'bg-forest text-white';
            title = `Confirmed — ${info.confirmed}`;
          } else if (info?.pending) {
            cls = 'bg-gold/30 text-charcoal';
            title = `Requested — ${info.pending}`;
          }

          return (
            <div
              key={key}
              title={title}
              className={`text-center font-sans text-[12px] py-1.5 ${cls} ${
                isToday ? 'ring-1 ring-charcoal/50' : ''
              }`}
            >
              {day}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function BookingsCalendar({ bookings, months = 6 }: { bookings: Booking[]; months?: number }) {
  const now = new Date();
  const today = iso(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());

  // One pass over the bookings paints every day each span covers; the month
  // grids then just look their days up.
  const days = new Map<string, DayInfo>();
  for (const b of bookings) {
    if (b.status !== 'confirmed' && b.status !== 'pending') continue;
    const start = new Date(`${b.startDate}T00:00:00Z`);
    const end = new Date(`${b.endDate}T00:00:00Z`);
    for (let d = start; d < end; d = new Date(d.getTime() + 86_400_000)) {
      const key = d.toISOString().slice(0, 10);
      const info = days.get(key) ?? {};
      if (b.status === 'confirmed') info.confirmed = b.contactName;
      else info.pending = info.pending ? `${info.pending}, ${b.contactName}` : b.contactName;
      days.set(key, info);
    }
  }

  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: months }, (_, i) => {
          const year = now.getUTCFullYear() + Math.floor((now.getUTCMonth() + i) / 12);
          const month = (now.getUTCMonth() + i) % 12;
          return <Month key={`${year}-${month}`} year={year} month={month} days={days} today={today} />;
        })}
      </div>
      <div className="flex items-center gap-6 mt-3">
        <span className="flex items-center gap-2 font-sans text-[11px] text-charcoal/50">
          <span className="inline-block w-3 h-3 bg-forest" /> Confirmed
        </span>
        <span className="flex items-center gap-2 font-sans text-[11px] text-charcoal/50">
          <span className="inline-block w-3 h-3 bg-gold/30 border border-gold/50" /> Requested
        </span>
        <span className="flex items-center gap-2 font-sans text-[11px] text-charcoal/50">
          <span className="inline-block w-3 h-3 ring-1 ring-charcoal/50" /> Today
        </span>
      </div>
    </div>
  );
}
