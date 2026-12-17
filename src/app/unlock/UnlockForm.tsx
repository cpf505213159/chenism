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
      className="relative w-full border border-white/15 bg-[#181714] p-7 sm:p-9"
    >
      <span
        aria-hidden
        className="absolute -left-px -top-px h-4 w-4 border-l border-t border-[#9fdcd8]"
      />
      <span
        aria-hidden
        className="absolute -bottom-px -right-px h-4 w-4 border-b border-r border-[#9fdcd8]"
      />

      <div className="flex items-center justify-between border-b border-white/15 pb-4 font-mono text-[0.6rem] uppercase tracking-[0.22em] text-white/55">
        <span>Access request</span>
        <span className="tabular-nums">01 / 01</span>
      </div>

      <h2
        id="unlock-title"
        className="mt-7 font-editorial text-[2.2rem] font-semibold leading-[1.05] tracking-[-0.03em] text-[#f4f0e6]"
      >
        输入访问密码
      </h2>
      <p className="mt-3 text-balance text-[0.82rem] leading-[1.7] text-white/55">
        此档案仅对受邀读者开放，验证通过后 30 天内无需再次输入。
      </p>

      <form onSubmit={submit} className="mt-8" noValidate>
        <input type="text" name="username" autoComplete="username" value="visitor" readOnly hidden />
        <div className="flex items-baseline justify-between">
          <label
            htmlFor="access-password"
            className="font-mono text-[0.62rem] uppercase tracking-[0.2em] text-white/60"
          >
            访问密码 / Access code
          </label>
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            aria-label={show ? '隐藏密码' : '显示密码'}
            className="font-mono text-[0.66rem] text-white/55 transition-colors hover:text-[#9fdcd8]"
          >
            {show ? '隐藏' : '显示'}
          </button>
        </div>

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
          className="mt-3 h-14 w-full border-0 border-b border-white/25 bg-transparent px-0 font-mono text-[1.05rem] tracking-[0.1em] text-[#f4f0e6] placeholder:font-sans placeholder:tracking-normal placeholder:text-white/35 focus:border-[#9fdcd8] focus:outline-none"
        />

        <p
          id="access-error"
          role="alert"
          className="mt-2 min-h-[1.25rem] text-[0.8rem] leading-relaxed text-[#e6a08c]"
        >
          {error}
        </p>

        <button
          type="submit"
          disabled={busy || password.length === 0}
          className="mt-5 flex h-14 w-full items-center justify-between border border-[#f4f0e6] bg-[#f4f0e6] px-5 text-left text-[0.95rem] font-medium text-[#111110] transition-colors hover:border-[#9fdcd8] hover:bg-[#9fdcd8] disabled:pointer-events-none disabled:cursor-not-allowed disabled:border-white/20 disabled:bg-transparent disabled:text-white/45"
        >
          <span>{busy ? '验证中…' : '进入档案'}</span>
          <span aria-hidden className="font-mono text-[0.7rem] tracking-[0.15em]">
            ENTER ↵
          </span>
        </button>
      </form>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 font-mono text-[0.6rem] tracking-[0.1em] text-white/45">
        <span>30 天免输入 · 仅此浏览器</span>
        <span className="max-w-[15rem] truncate">
          {next === '/' ? '验证后回到首页' : `验证后前往 ${next}`}
        </span>
      </div>
    </section>
  );
}
