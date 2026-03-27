'use client';

import type { Registration } from '@/lib/types';
import { useDashboardAction } from '@/hooks/useDashboardAction';

const NEXT_STATUS: Record<Registration['status'], Registration['status']> = {
  pending: 'confirmed',
  confirmed: 'cancelled',
  cancelled: 'pending',
};

const STATUS_COLORS: Record<Registration['status'], string> = {
  pending: 'bg-yellow-50 text-yellow-700 border-yellow-200',
  confirmed: 'bg-green-50 text-green-700 border-green-200',
  cancelled: 'bg-red-50 text-red-600 border-red-200',
};

export function StatusBadge({ id, currentStatus }: { id: string; currentStatus: Registration['status'] }) {
  const { execute, loading } = useDashboardAction();

  return (
    <button
      onClick={() => execute({ action: 'status', id, status: NEXT_STATUS[currentStatus] })}
      disabled={loading}
      className={`font-sans text-[11px] tracking-wide uppercase px-2 py-1 border transition-colors disabled:opacity-50 ${STATUS_COLORS[currentStatus]}`}
    >
      {currentStatus}
    </button>
  );
}
