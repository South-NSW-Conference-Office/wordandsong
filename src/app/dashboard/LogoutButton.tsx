'use client';

import { useRouter } from 'next/navigation';

export function LogoutButton() {
  const router = useRouter();

  const handleLogout = async () => {
    await fetch('/api/dashboard/logout', { method: 'POST' });
    router.push('/dashboard/login');
  };

  return (
    <button
      onClick={handleLogout}
      className="font-sans text-[11px] tracking-[0.2em] uppercase text-white/60 hover:text-white transition-colors"
    >
      Sign Out
    </button>
  );
}
