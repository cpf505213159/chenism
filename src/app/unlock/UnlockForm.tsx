'use client';

import { useState } from 'react';

export function UnlockForm({ next }: { next: string }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/unlock', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error ?? '验证失败');
      window.location.assign(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : '验证失败');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[380px] flex-col justify-center px-5">
      <div className="mb-7">
        <p className="kicker mb-2">访问验证</p>
        <h1 className="text-[1.35rem] font-semibold tracking-[-0.02em]">这个站点需要访问密码</h1>
        <p className="mt-1.5 text-[0.8rem] leading-relaxed text-faint">
          输入访问密码后，浏览器会记住 30 天。
        </p>
      </div>

      <form onSubmit={submit} className="space-y-3">
        <label className="block">
          <span className="mb-1 block font-mono text-[0.65rem] uppercase tracking-[0.1em] text-faint">
            访问密码
          </span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoFocus
            autoComplete="current-password"
            className="w-full rounded-md border border-line bg-surface px-3 py-2 text-[0.9rem] text-ink outline-none focus:border-accent"
          />
        </label>

        {error && (
          <p className="rounded-md border border-accent/40 bg-accent-soft px-3 py-2 text-[0.8rem] text-accent">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={busy || password.length === 0}
          className="w-full rounded-md bg-ink px-4 py-2.5 text-[0.88rem] font-medium text-bg transition-opacity hover:opacity-85 disabled:opacity-40"
        >
          {busy ? '验证中…' : '进入站点'}
        </button>
      </form>
    </div>
  );
}
