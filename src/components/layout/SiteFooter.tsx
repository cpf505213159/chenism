import Link from 'next/link';
import { getAiMode } from '@/lib/ai/guard';
import { Container } from '@/components/ui/Container';
import { GithubIcon } from '@/components/ui/Icons';
import { CopyEmailButton } from '@/components/ui/CopyEmailButton';
import { site, getSocial, socialHref } from '@/data/site';
import { isAdminEnabled } from '@/lib/admin/guard';
import { AdminEntry } from './AdminEntry';

export function SiteFooter() {
  const year = new Date().getFullYear();
  // 后台不可用的环境下，入口连渲染都不渲染
  const adminEnabled = isAdminEnabled();
  const github = getSocial('github');

  return (
    <footer className="no-print mt-12 border-t border-line-strong bg-surface-2/45">
      <Container className="py-12">
        <div className="grid gap-10 sm:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <p className="font-editorial text-[1.05rem] font-semibold text-ink">{site.name}</p>
            <p className="mt-1.5 max-w-[36ch] text-[0.85rem] leading-relaxed text-muted">
              {site.role} · {site.location}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.8rem]">
              <CopyEmailButton
                email={site.email}
                className="inline-flex items-center gap-1.5 text-muted underline decoration-line-strong underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
                iconSize={13}
              />
              {github && (
                <a
                  href={socialHref(github)}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-1.5 text-muted underline decoration-line-strong underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
                >
                  <GithubIcon size={13} />
                  {github.label}
                </a>
              )}
            </div>
          </div>

          <nav aria-label="页脚导航">
            <p className="kicker mb-3">栏目</p>
            <ul className="space-y-2 text-[0.84rem]">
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
            <p className="kicker mb-3">归档与订阅</p>
            <ul className="space-y-2 text-[0.84rem]">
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
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            {site.icp && (
              <a
                href="https://beian.miit.gov.cn/"
                target="_blank"
                rel="noreferrer noopener"
                className="transition-colors hover:text-accent"
              >
                {site.icp}
              </a>
            )}
            {site.police && (
              <a
                href={`https://beian.mps.gov.cn/#/query/webSearch${
                  site.police.replace(/\D/g, '') ? `?code=${site.police.replace(/\D/g, '')}` : ''
                }`}
                target="_blank"
                rel="noreferrer noopener"
                className="transition-colors hover:text-accent"
              >
                {site.police}
              </a>
            )}
            <span>Next.js 驱动 · 无第三方追踪</span>
          </div>
        </div>
      </Container>
    </footer>
  );
}
