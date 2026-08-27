'use client';

import type { Subscriber } from '@/lib/newsletter';

export function SubscriberExport({ subscribers }: { subscribers: Subscriber[] }) {
  const downloadCSV = () => {
    const headers = ['Email', 'Source', 'Subscribed'];
    const rows = subscribers.map((s) => [
      s.email,
      s.source,
      new Date(s.subscribedAt).toLocaleDateString('en-GB'),
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((v) => `"${(v ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <button
      onClick={downloadCSV}
      disabled={subscribers.length === 0}
      className="font-sans text-[11px] tracking-[0.2em] uppercase border border-charcoal/20 text-charcoal/60 px-4 py-2 hover:border-charcoal/40 hover:text-charcoal transition-colors disabled:opacity-40"
    >
      Export CSV
    </button>
  );
}
