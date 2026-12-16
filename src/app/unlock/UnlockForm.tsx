'use client';

import { useState } from 'react';

export function UnlockForm({ next }: { next: string }) {
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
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
    <section
      aria-labelledby="unlock-title"
      className="relative border border-line-strong bg-surface"
    >
      <div aria-hidden className="absolute inset-x-0 top-0 h-[3px] bg-ink" />

      <div className="px-6 pb-7 pt-7 sm:px-9 sm:pb-9 sm:pt-8">
        <div className="flex items-center justify-between gap-3 border-b border-line pb-3.5">
          <p className="kicker text-accent">访问验证 · Access</p>
          <span className="font-mono text-[0.68rem] tabular-nums tracking-[0.1em] text-faint">
            FORM 01
          </span>
        </div>

        <h2
          id="unlock-title"
          className="mt-6 font-editorial text-[1.8rem] font-semibold leading-[1.1] tracking-[-0.025em] text-ink"
        >
          输入访问密码
        </h2>
        <p className="mt-2 text-[0.82rem] leading-relaxed text-muted">
          验证通过后，这个浏览器 30 天内无需再输入。
        </p>

        <form onSubmit={submit} className="mt-6" noValidate>
          <input type="text" name="username" autoComplete="username" value="visitor" readOnly hidden />
          <label htmlFor="access-password" className="kicker block text-muted">
            访问密码
          </label>
          <div className="relative mt-2">
            <input
              id="access-password"
              type={show ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoFocus
              autoComplete="current-password"
              aria-invalid={error ? true : undefined}
              aria-describedby="access-error"
              placeholder="请输入访问密码"
              className="h-12 w-full rounded-[3px] border border-line-strong bg-bg px-3.5 pr-16 font-mono text-[0.95rem] tracking-[0.08em] text-ink placeholder:font-sans placeholder:tracking-normal placeholder:text-faint focus:border-accent"
            />
            <button
              type="button"
              onClick={() => setShow((v) => !v)}
              aria-label={show ? '隐藏密码' : '显示密码'}
              className="absolute inset-y-0 right-2 my-auto h-7 rounded-[2px] px-2 font-mono text-[0.68rem] tracking-[0.08em] text-faint transition-colors hover:bg-surface-2 hover:text-ink"
            >
              {show ? '隐藏' : '显示'}
            </button>
          </div>

          <p
            id="access-error"
            role="alert"
            className="mt-2 min-h-[1.25rem] text-[0.8rem] leading-relaxed text-clay"
          >
            {error}
          </p>

          <button
            type="submit"
            disabled={busy || password.length === 0}
            className="btn-primary h-12 w-full text-[0.92rem] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {busy ? '验证中…' : '进入站点'}
            {!busy && (
              <span aria-hidden className="font-mono text-[0.9rem]">
                →
              </span>
            )}
          </button>
        </form>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3.5 font-mono text-[0.68rem] text-faint">
          <span>Cookie · HttpOnly · SameSite=Lax</span>
          <span className="max-w-[16rem] truncate">
            {next === '/' ? '验证后回到首页' : `验证后前往 ${next}`}
          </span>
        </div>
      </div>
    </section>
  );
}
