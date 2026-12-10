import { getSubscribers } from '@/lib/newsletter';
import Image from 'next/image';
import { LogoutButton } from './LogoutButton';
import { SubscriberExport } from './SubscriberExport';

export const dynamic = 'force-dynamic';

export default function DashboardPage() {
  const subscribers = getSubscribers();

  return (
    <main className="min-h-screen bg-cream font-serif">
      {/* Header */}
      <header className="bg-forest px-6 md:px-10 py-5 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Image src="https://s3.ap-southeast-2.wasabisys.com/adventistcommunityservices/wordandsong/logo.png" alt="Word & Song" width={120} height={80} className="w-24 object-contain" />
          <div className="border-l border-white/20 pl-4">
            <p className="font-sans text-[10px] tracking-[0.25em] uppercase text-white/60">Admin</p>
            <p className="font-sans text-[12px] tracking-[0.15em] uppercase text-white md:text-[13px]">Newsletter</p>
          </div>
        </div>
        <LogoutButton />
      </header>

      <div className="max-w-7xl mx-auto px-6 md:px-10 py-10">
        {/* Newsletter subscribers */}
        <div className="bg-white border border-gray-200 shadow-sm overflow-x-auto">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
            <h2 className="text-lg text-charcoal md:text-xl">
              Newsletter Subscribers
              <span className="font-sans text-[12px] text-charcoal/40 ml-2">{subscribers.length}</span>
            </h2>
            <SubscriberExport subscribers={subscribers} />
          </div>

          {subscribers.length === 0 ? (
            <div className="text-center py-16">
              <p className="font-sans text-[12px] tracking-[0.15em] uppercase text-charcoal/30 md:text-[13px]">No subscribers yet</p>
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
                    <td className="px-4 py-3 text-[14px] text-charcoal md:text-[15px]">{s.email}</td>
                    <td className="px-4 py-3 text-[12px] text-charcoal/50 whitespace-nowrap md:text-[13px]">{s.source}</td>
                    <td className="px-4 py-3 text-[12px] text-charcoal/50 whitespace-nowrap md:text-[13px]">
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
