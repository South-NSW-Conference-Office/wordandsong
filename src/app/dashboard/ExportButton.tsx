'use client';

import type { Registration } from '@/lib/types';

export function ExportButton({ registrations }: { registrations: Registration[] }) {
  const downloadCSV = () => {
    const headers = ['Name', 'Email', 'Phone', 'Country', 'Room', 'How They Heard', 'Submitted', 'Status'];
    const rows = registrations.map((r) => [
      r.name,
      r.email,
      r.phone,
      r.country,
      r.room,
      r.referral,
      new Date(r.submittedAt).toLocaleDateString('en-GB'),
      r.status,
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((v) => `"${(v ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `registrations-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <button
      onClick={downloadCSV}
      className="font-sans text-[11px] tracking-[0.2em] uppercase border border-charcoal/20 text-charcoal/60 px-4 py-2 hover:border-charcoal/40 hover:text-charcoal transition-colors"
    >
      Export CSV
    </button>
  );
}
