import { getRegistrations } from '@/lib/store';
import { getSubscribers } from '@/lib/newsletter';
import { isDatabaseConfigured } from '@/lib/db';
import type { Subscriber } from '@/lib/newsletter';
import type { Registration } from '@/lib/types';
import Image from 'next/image';
import Link from 'next/link';
import { LogoutButton } from './LogoutButton';
import { ExportButton } from './ExportButton';
import { SubscriberExport } from './SubscriberExport';
import { StatusBadge } from './StatusBadge';
import { DeleteButton } from './DeleteButton';

export const dynamic = 'force-dynamic';

const CAPACITY = 40;

export default async function DashboardPage() {
  const registrations = getRegistrations();

  // Subscribers live in Postgres. Without a database — or if it is unreachable
  // — the rest of the dashboard should still render, so the list degrades to
  // empty and says why rather than taking the whole page down.
  let subscribers: Subscriber[] = [];
  let subscribersUnavailable = !isDatabaseConfigured();
  if (!subscribersUnavailable) {
    try {
      subscribers = await getSubscribers();
    } catch (err) {
      console.error('Failed to load subscribers:', err);
      subscribersUnavailable = true;
    }
  }

  const total = registrations.length;
  const confirmed = registrations.filter((r) => r.status === 'confirmed').length;
  const pending = registrations.filter((r) => r.status === 'pending').length;
  const shared = registrations.filter((r) => r.room === 'shared').length;
  const privateRoom = registrations.filter((r) => r.room === 'private').length;
  const spotsLeft = Math.max(0, CAPACITY - total);
  const countries = Array.from(new Set(registrations.map((r) => r.country).filter(Boolean))).sort();

  return (
    <main className="min-h-screen bg-cream font-serif">
      {/* Header */}
      <header className="bg-forest px-6 md:px-10 py-5 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Image src="https://s3.ap-southeast-2.wasabisys.com/adventistcommunityservices/wordandsong/logo.png" alt="Word & Song" width={120} height={80} className="w-24 object-contain" />
          <div className="border-l border-white/20 pl-4">
            <p className="font-sans text-[10px] tracking-[0.25em] uppercase text-white/60">Admin</p>
            <p className="font-sans text-[13px] tracking-[0.15em] uppercase text-white">Registrations</p>
          </div>
        </div>
        <nav className="flex items-center gap-5">
          <Link
            href="/dashboard/bookings"
            className="font-sans text-[11px] tracking-[0.2em] uppercase text-white/70 hover:text-white transition-colors"
          >
            Venue Bookings
          </Link>
          <LogoutButton />
        </nav>
      </header>

      <div className="max-w-7xl mx-auto px-6 md:px-10 py-10">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-10">
          {[
            { label: 'Total', value: total, sub: `of ${CAPACITY}` },
            { label: 'Confirmed', value: confirmed, sub: 'registrations' },
            { label: 'Pending', value: pending, sub: 'registrations' },
            { label: 'Shared Room', value: shared, sub: 'bookings' },
            { label: 'Private Room', value: privateRoom, sub: 'bookings' },
          ].map((s) => (
            <div key={s.label} className="bg-white border border-gray-200 p-5 text-center shadow-sm">
              <p className="font-sans text-[11px] tracking-[0.2em] uppercase text-charcoal/50 mb-1">{s.label}</p>
              <p className="text-4xl text-charcoal mb-0.5">{s.value}</p>
              <p className="font-sans text-[11px] text-charcoal/40">{s.sub}</p>
            </div>
          ))}
        </div>

        {/* Capacity bar */}
        <div className="bg-white border border-gray-200 p-5 shadow-sm mb-10">
          <div className="flex justify-between items-center mb-2">
            <p className="font-sans text-[11px] tracking-[0.2em] uppercase text-charcoal/50">Capacity</p>
            <p className="font-sans text-[12px] text-charcoal/60">{spotsLeft} spots remaining</p>
          </div>
          <div className="w-full bg-gray-100 h-2">
            <div
              className="bg-forest h-2 transition-all"
              style={{ width: `${Math.min(100, (total / CAPACITY) * 100)}%` }}
            />
          </div>
          <div className="flex justify-between mt-1">
            <span className="font-sans text-[11px] text-charcoal/40">0</span>
            <span className="font-sans text-[11px] text-charcoal/40">{CAPACITY}</span>
          </div>
        </div>

        {/* Countries */}
        {countries.length > 0 && (
          <div className="bg-white border border-gray-200 p-5 shadow-sm mb-10">
            <p className="font-sans text-[11px] tracking-[0.2em] uppercase text-charcoal/50 mb-3">Countries Represented</p>
            <div className="flex flex-wrap gap-2">
              {countries.map((c) => (
                <span key={c} className="font-sans text-[12px] bg-cream border border-gray-200 px-3 py-1 text-charcoal/70">
                  {c}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Table */}
        <div className="bg-white border border-gray-200 shadow-sm overflow-x-auto">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
            <h2 className="text-xl text-charcoal">All Registrations</h2>
            <ExportButton registrations={registrations} />
          </div>

          {registrations.length === 0 ? (
            <div className="text-center py-20">
              <p className="font-sans text-[13px] tracking-[0.15em] uppercase text-charcoal/30">No registrations yet</p>
            </div>
          ) : (
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-gray-100 bg-cream/50">
                  {['Name', 'Email', 'Phone', 'Country', 'Room', 'How they heard', 'Submitted', 'Status', 'Actions'].map((h) => (
                    <th key={h} className="px-4 py-3 font-sans text-[11px] tracking-[0.15em] uppercase text-charcoal/50 whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {registrations.map((r: Registration) => (
                  <tr key={r.id} className="border-b border-gray-50 hover:bg-cream/30 transition-colors">
                    <td className="px-4 py-3 text-[15px] text-charcoal font-medium whitespace-nowrap">{r.name}</td>
                    <td className="px-4 py-3 text-[14px] text-charcoal/70">{r.email}</td>
                    <td className="px-4 py-3 text-[14px] text-charcoal/70 whitespace-nowrap">{r.phone || '—'}</td>
                    <td className="px-4 py-3 text-[14px] text-charcoal/70 whitespace-nowrap">{r.country}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className={`font-sans text-[11px] tracking-wide uppercase px-2 py-1 ${r.room === 'private' ? 'bg-gold/20 text-yellow-800' : 'bg-gray-100 text-charcoal/60'}`}>
                        {r.room}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[13px] text-charcoal/50 max-w-[180px] truncate">{r.referral || '—'}</td>
                    <td className="px-4 py-3 text-[13px] text-charcoal/50 whitespace-nowrap">
                      {new Date(r.submittedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge id={r.id} currentStatus={r.status} />
                    </td>
                    <td className="px-4 py-3">
                      <DeleteButton id={r.id} name={r.name} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Newsletter subscribers */}
        <div className="bg-white border border-gray-200 shadow-sm overflow-x-auto mt-10">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
            <h2 className="text-xl text-charcoal">
              Newsletter Subscribers
              <span className="font-sans text-[12px] text-charcoal/40 ml-2">{subscribers.length}</span>
            </h2>
            <SubscriberExport subscribers={subscribers} />
          </div>

          {subscribersUnavailable ? (
            <div className="text-center py-16">
              <p className="font-sans text-[13px] tracking-[0.15em] uppercase text-charcoal/40 mb-2">
                Subscribers unavailable
              </p>
              <p className="font-serif text-[15px] text-charcoal/50">
                Set DATABASE_URL and redeploy to see newsletter signups.
              </p>
            </div>
          ) : subscribers.length === 0 ? (
            <div className="text-center py-16">
              <p className="font-sans text-[13px] tracking-[0.15em] uppercase text-charcoal/30">No subscribers yet</p>
            </div>
          ) : (
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-gray-100 bg-cream/50">
                  {['Email', 'Signed up from', 'Subscribed'].map((h) => (
                    <th key={h} className="px-4 py-3 font-sans text-[11px] tracking-[0.15em] uppercase text-charcoal/50 whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {subscribers.map((s) => (
                  <tr key={s.id} className="border-b border-gray-50 hover:bg-cream/30 transition-colors">
                    <td className="px-4 py-3 text-[15px] text-charcoal">{s.email}</td>
                    <td className="px-4 py-3 text-[13px] text-charcoal/50 whitespace-nowrap">{s.source}</td>
                    <td className="px-4 py-3 text-[13px] text-charcoal/50 whitespace-nowrap">
                      {new Date(s.subscribedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </main>
  );
}
