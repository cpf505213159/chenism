import Link from 'next/link';
import { getAiMode } from '@/lib/ai/guard';
import { Container } from '@/components/ui/Container';
import { GithubIcon, MailIcon } from '@/components/ui/Icons';
import { site, getSocial, socialHref } from '@/data/site';
import { isAdminEnabled } from '@/lib/admin/guard';
import { AdminEntry } from './AdminEntry';

export function SiteFooter() {
  const year = new Date().getFullYear();
  // 后台不可用的环境下，入口连渲染都不渲染
  const adminEnabled = isAdminEnabled();
  const github = getSocial('github');

  return (
    <footer className="no-print mt-10 border-t border-line bg-surface">
      <Container className="py-12">
        <div className="grid gap-10 sm:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2">
              <span
                aria-hidden
                className="flex h-6 w-6 items-center justify-center rounded-md bg-ink text-white"
              >
                <svg width="12" height="12" viewBox="0 0 20 20" fill="none">
                  <rect x="2.5" y="11" width="3.5" height="6.5" rx="1" fill="#93c5fd" />
                  <rect x="8.25" y="7" width="3.5" height="10.5" rx="1" fill="#3b82f6" />
                  <rect x="14" y="2.5" width="3.5" height="15" rx="1" fill="#2dd4bf" />
                </svg>
              </span>
              <p className="text-[0.95rem] font-semibold tracking-[-0.02em] text-ink">
                {site.name}
              </p>
            </div>
            <p className="mt-2 max-w-[36ch] text-[0.85rem] leading-relaxed text-muted">
              {site.role} · {site.location}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <a
                href={`mailto:${site.email}`}
                className="inline-flex items-center gap-1.5 rounded-md border border-line bg-bg px-2.5 py-1.5 text-[0.78rem] text-muted transition-colors hover:border-accent-border hover:bg-accent-soft hover:text-accent"
              >
                <MailIcon size={13} />
                {site.email}
              </a>
              {github && (
                <a
                  href={socialHref(github)}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-1.5 rounded-md border border-line bg-bg px-2.5 py-1.5 text-[0.78rem] text-muted transition-colors hover:border-accent-border hover:bg-accent-soft hover:text-accent"
                >
                  <GithubIcon size={13} />
                  {github.label}
                </a>
              )}
            </div>
          </div>

          <nav aria-label="页脚导航">
            <p className="kicker mb-3">浏览</p>
            <ul className="space-y-2 text-[0.85rem]">
              {(getAiMode() === 'off' ? site.nav.filter((i) => i.href !== '/ask') : site.nav).map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-muted transition-colors hover:text-accent">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="kicker mb-3">订阅与导出</p>
            <ul className="space-y-2 text-[0.85rem]">
              <li>
                <a href="/resume.pdf" className="text-muted transition-colors hover:text-accent">
                  简历 PDF
                </a>
              </li>
              <li>
                <a href="/resume.json" className="text-muted transition-colors hover:text-accent">
                  简历 JSON
                </a>
              </li>
              <li>
                <a href="/rss.xml" className="text-muted transition-colors hover:text-accent">
                  RSS 订阅
                </a>
              </li>
              <li>
                <Link href="/resume" className="text-muted transition-colors hover:text-accent">
                  打印版简历
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5 font-mono text-[0.68rem] text-faint">
          <p
            title={
              adminEnabled
                ? '按 Shift + D 看数据快照 · Ctrl(⌘) + Shift + A 进后台'
                : '按 Shift + D 看看这个站自己的数据快照'
            }
          >
            © {year} {site.name} · 内容与代码均为本人作品
            {adminEnabled && <AdminEntry />}
          </p>
          <p>Next.js 驱动 · 无第三方追踪</p>
        </div>
      </Container>
    </footer>
  );
}
