'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

// Shared hook for dashboard mutations — encapsulates fetch + loading + refresh.
export function useDashboardAction() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const execute = async (payload: object) => {
    setLoading(true);
    try {
      await fetch('/api/dashboard/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    } finally {
      setLoading(false);
      router.refresh();
    }
  };

  return { execute, loading };
}
