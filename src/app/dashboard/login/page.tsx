'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { FormField, inputCls } from '@/components/ui/FormField';

export default function LoginPage() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');

    const res = await fetch('/api/dashboard/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });

    if (res.ok) {
      router.push('/dashboard');
    } else {
      setError('Incorrect password.');
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-cream flex items-center justify-center px-4 font-serif">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <Image src="https://s3.ap-southeast-2.wasabisys.com/adventistcommunityservices/wordandsong/logo.png" alt="Word & Song" width={180} height={120} className="w-32 object-contain mx-auto mb-6" />
          <h1 className="text-xl text-charcoal mb-1 md:text-2xl">Dashboard</h1>
          <p className="font-sans text-[12px] tracking-[0.2em] uppercase text-charcoal/50">Registrations</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField label="Password">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className={inputCls}
            />
          </FormField>
          {error && <p className="text-red-500 font-sans text-[12px] md:text-[13px]">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-forest text-white font-sans text-[12px] tracking-[0.2em] uppercase py-3 hover:bg-forest/90 transition-colors disabled:opacity-50"
          >
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>
      </div>
    </main>
  );
}
