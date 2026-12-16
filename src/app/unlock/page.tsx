import type { Metadata } from 'next';
import { UnlockForm } from './UnlockForm';
import { Container } from '@/components/ui/Container';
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
    <div className="border-b border-line bg-surface-2/35">
      <Container className="relative py-16 sm:py-20 lg:py-24">
        <p
          aria-hidden
          className="absolute right-5 top-6 hidden font-mono text-[0.68rem] tracking-[0.16em] text-faint sm:block"
        >
          CHENISM · PRIVATE FILE
        </p>

        <div className="grid w-full gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-20">
          <div>
            <div className="flex items-center gap-3">
              <span aria-hidden className="h-px w-7 bg-accent" />
              <p className="kicker text-accent">读者通行证 · Reader’s Pass</p>
            </div>

            <h1 className="mt-6 font-editorial text-[clamp(2.5rem,5.4vw,4.25rem)] font-semibold leading-[1.05] tracking-[-0.035em] text-ink">
              私人档案，
              <br />
              <span className="text-accent">请先对暗号。</span>
            </h1>

            <blockquote className="mt-7 border-l-2 border-accent pl-4 font-editorial text-[0.96rem] leading-[1.8] text-muted">
              {site.tagline}
            </blockquote>

            <p className="mt-5 text-[0.88rem] leading-[1.8] text-faint">
              这里收录了{site.name}的 {stats.projects} 个项目复盘、一份简历与站内问答。
              <br />
              输入访问密码，即可继续阅读。
            </p>

            <dl className="mt-9 grid max-w-[31rem] grid-cols-3 gap-4 border-t border-line-strong pt-4">
              <div>
                <dt className="kicker mb-1">项目档案</dt>
                <dd className="font-mono text-[1.05rem] text-ink">{stats.projects}</dd>
              </div>
              <div>
                <dt className="kicker mb-1">量化结果</dt>
                <dd className="font-mono text-[1.05rem] text-ink">{stats.metrics}</dd>
              </div>
              <div>
                <dt className="kicker mb-1">免验证期</dt>
                <dd className="font-mono text-[1.05rem] text-ink">30 天</dd>
              </div>
            </dl>
          </div>

          <UnlockForm next={next} />
        </div>
      </Container>
    </div>
  );
}
