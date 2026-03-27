'use client';

import { useDashboardAction } from '@/hooks/useDashboardAction';

export function DeleteButton({ id, name }: { id: string; name: string }) {
  const { execute, loading } = useDashboardAction();

  const handleDelete = () => {
    if (confirm(`Delete registration for ${name}?`)) {
      execute({ action: 'delete', id });
    }
  };

  return (
    <button
      onClick={handleDelete}
      disabled={loading}
      className="font-sans text-[11px] tracking-wide uppercase text-red-400 hover:text-red-600 transition-colors disabled:opacity-50"
    >
      Delete
    </button>
  );
}
