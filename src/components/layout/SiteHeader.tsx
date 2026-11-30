import Link from 'next/link';
import { Container } from '@/components/ui/Container';
import { NavLinks } from '@/components/layout/NavLinks';
import { nav, site } from '@/data/site';
import { getAiMode } from '@/lib/ai/guard';

export function SiteHeader() {
  return (
    // 用不透明白底而不是 backdrop-blur：滚动时模糊滤镜每帧都要重算整块背景，
    // 是低端机上最容易被感知到的卡顿来源之一。
    <header className="no-print sticky top-0 z-40 border-b border-line bg-surface shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
      <Container className="flex h-16 items-center justify-between gap-4">
        <Link href="/" className="group flex items-center gap-2.5 whitespace-nowrap">
          <span
            aria-hidden
            className="flex h-7 w-7 items-center justify-center rounded-lg bg-ink text-white shadow-2xs transition-transform duration-200 group-hover:scale-[1.04]"
          >
            <svg width="15" height="15" viewBox="0 0 20 20" fill="none">
              <rect x="2.5" y="11" width="3.5" height="6.5" rx="1" fill="#93c5fd" />
              <rect x="8.25" y="7" width="3.5" height="10.5" rx="1" fill="#3b82f6" />
              <rect x="14" y="2.5" width="3.5" height="15" rx="1" fill="#2dd4bf" />
            </svg>
          </span>
          <span className="flex items-baseline gap-2">
            <span className="text-[0.95rem] font-semibold tracking-[-0.025em] text-ink">
              {site.name}
            </span>
            <span className="hidden font-mono text-[0.68rem] tracking-wide text-faint transition-colors group-hover:text-accent sm:inline">
              / {site.handle}
            </span>
          </span>
        </Link>

        <div className="flex items-center gap-1">
          <NavLinks items={getAiMode() === 'off' ? nav.filter((i) => i.href !== '/ask') : nav} />
        </div>
      </Container>
    </header>
  );
}
