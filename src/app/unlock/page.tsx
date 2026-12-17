import type { Metadata } from 'next';
import { UnlockForm } from './UnlockForm';
import { getSiteStats } from '@/lib/site-stats';
import { site } from '@/data/site';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: '访问验证',
  robots: { index: false, follow: false },
};

export default async function UnlockPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  const raw = typeof params.next === 'string' ? params.next : '/';
  const next = raw.startsWith('/') && !raw.startsWith('//') ? raw : '/';
  const stats = getSiteStats();

  return (
    <div
      data-unlock
      className="relative isolate flex min-h-dvh flex-col overflow-hidden bg-[#111110] text-[#f4f0e6]"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-4 z-0 border border-white/[0.08] sm:inset-5"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-[4.2%] hidden w-px bg-white/[0.07] lg:block"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 right-[4.2%] hidden w-px bg-white/[0.07] lg:block"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute -bottom-[15vw] -right-[2vw] hidden select-none font-editorial text-[37vw] leading-none tracking-[-0.1em] text-transparent lg:block"
        style={{ WebkitTextStroke: '1px rgba(244,240,230,0.08)' }}
      >
        01
      </span>

      <header className="relative z-10 mx-auto flex w-full max-w-[1600px] items-center justify-between px-8 pb-5 pt-8 sm:px-12 lg:px-20">
        <span className="font-editorial text-[1.05rem] font-semibold tracking-[-0.01em]">
          {site.name}
          <span className="ml-2.5 font-mono text-[0.62rem] font-normal tracking-[0.24em] text-white/50">
            CHENISM
          </span>
        </span>
        <span className="hidden font-mono text-[0.6rem] tracking-[0.24em] text-white/50 sm:block">
          PRIVATE ARCHIVE / VOL. 01
        </span>
      </header>

      <div className="relative z-10 mx-auto grid w-full max-w-[1600px] flex-1 grid-cols-1 items-center gap-12 px-8 py-8 sm:px-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(350px,430px)] lg:gap-24 lg:px-20">
        <section aria-labelledby="unlock-heading" className="unlock-rise">
          <p className="flex items-center gap-3 font-mono text-[0.62rem] uppercase tracking-[0.26em] text-[#9fdcd8]">
            <span className="block h-px w-8 bg-[#9fdcd8]/70" />
            Restricted readership
          </p>

          <h1
            id="unlock-heading"
            className="mt-7 font-editorial text-[clamp(4.25rem,10.8vw,10.8rem)] font-semibold leading-[0.96] tracking-[-0.055em] text-[#f4f0e6]"
          >
            <span className="block">非请</span>
            <span className="block">
              勿入<span className="text-[#9fdcd8]">。</span>
            </span>
          </h1>

          <p className="mt-9 max-w-[32rem] text-[0.96rem] leading-[1.9] text-white/60">
            这是一份未公开的个人档案，收录{site.name}的 {stats.projects} 个项目复盘与一份简历。
            <br />
            输入访问密码，继续阅读。
          </p>

          <dl className="mt-10 grid max-w-[32rem] grid-cols-3 gap-5 border-t border-white/15 pt-4">
            <div>
              <dt className="font-mono text-[0.6rem] uppercase tracking-[0.2em] text-white/50">
                档案
              </dt>
              <dd className="mt-1.5 font-editorial text-[1.8rem] leading-none text-white/90">
                {stats.projects}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[0.6rem] uppercase tracking-[0.2em] text-white/50">
                量化结果
              </dt>
              <dd className="mt-1.5 font-editorial text-[1.8rem] leading-none text-white/90">
                {stats.metrics}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[0.6rem] uppercase tracking-[0.2em] text-white/50">
                数据跨度
              </dt>
              <dd className="mt-2 font-mono text-[0.92rem] tracking-[-0.02em] text-white/90">
                {stats.span.from}—{stats.span.to}
              </dd>
            </div>
          </dl>
        </section>

        <div className="unlock-rise unlock-rise-2">
          <UnlockForm next={next} />
        </div>
      </div>

      <footer className="relative z-10 mx-auto flex w-full max-w-[1600px] items-center justify-between px-8 pb-7 pt-4 font-mono text-[0.6rem] tracking-[0.16em] text-white/45 sm:px-12 lg:px-20">
        <span>© {new Date().getFullYear()} {site.name} · CHENISM</span>
        <span>ACCESS · 30 DAYS</span>
      </footer>
    </div>
  );
}
