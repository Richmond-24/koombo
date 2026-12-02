'use client';

import { FormEvent, useState } from 'react';

export default function BonanzaWaitlistForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'duplicate' | 'error'>('idle');
  const [message, setMessage] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus('loading');
    setMessage('');
    try {
      const response = await fetch('/api/bonanza/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, campaign: 'Koombo Bonanza' }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Could not join the waitlist.');
      if (payload.duplicate) {
        setStatus('duplicate');
        setMessage(payload.message);
      } else {
        setStatus('success');
        setMessage(payload.message);
      }
      if (!payload.duplicate) { setName(''); setEmail(''); setPhone(''); }
    } catch (error) {
      setStatus('error');
      setMessage(error instanceof Error ? error.message : 'Could not join the waitlist.');
    }
  }

  return (
    <section id="bonanza" className="relative overflow-hidden bg-[#17102B] px-4 py-14 text-white sm:px-8 sm:py-20 lg:px-12">
      <div className="mx-auto grid w-full max-w-6xl items-center gap-8 rounded-3xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur sm:rounded-[36px] sm:p-8 lg:grid-cols-[1fr_0.75fr] lg:p-12">
        <div>
          <span className="inline-flex rounded-full bg-[#E4DAFB] px-4 py-2 text-xs font-extrabold uppercase tracking-[0.16em] text-[#5B21B6]">Pre-launch waitlist</span>
          <h2 className="mt-5 text-3xl font-black leading-[1.05] tracking-[-0.04em] sm:text-5xl">Join the Koombo Bonanza 💜</h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-white/75 sm:text-lg">Be among the early people joining our community as Koombo prepares to launch a new agentic social commerce ecosystem in Africa.</p>
        </div>

        <form onSubmit={handleSubmit} className="rounded-2xl bg-white p-4 text-[#17102B] sm:p-6">
          <div className="grid gap-3">
            <label className="text-sm font-bold">Full name<input required value={name} onChange={(e) => setName(e.target.value)} className="mt-1.5 h-12 w-full rounded-xl border border-[#DDD6E7] px-4 outline-none focus:border-[#5B21B6]" placeholder="Your full name" /></label>
            <label className="text-sm font-bold">Email address<input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1.5 h-12 w-full rounded-xl border border-[#DDD6E7] px-4 outline-none focus:border-[#5B21B6]" placeholder="you@example.com" /></label>
            <label className="text-sm font-bold">Phone number <span className="font-normal text-slate-400">(optional)</span><input value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1.5 h-12 w-full rounded-xl border border-[#DDD6E7] px-4 outline-none focus:border-[#5B21B6]" placeholder="+233 ..." /></label>
            <button disabled={status === 'loading'} className="mt-1 h-13 rounded-xl bg-[#5B21B6] px-5 py-3.5 text-sm font-extrabold text-white disabled:opacity-60">{status === 'loading' ? 'Joining...' : 'Join the Bonanza waitlist'}</button>
          </div>
          {message && <p role="status" className={`mt-4 whitespace-pre-line rounded-xl p-3 text-sm font-semibold ${status === 'error' ? 'bg-red-50 text-red-700' : 'bg-[#F3EFFF] text-[#5B21B6]'}`}>{message}</p>}
        </form>
      </div>
    </section>
  );
}
