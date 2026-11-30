import Link from 'next/link';
import { Container } from '@/components/ui/Container';
import { NavLinks } from '@/components/layout/NavLinks';
import { nav, site } from '@/data/site';
import { getAiMode } from '@/lib/ai/guard';

export function SiteHeader() {
  return (
    // 纸面底色直铺，不做 backdrop-blur（避免低端机滚动重绘卡顿），也去掉多余图标
    <header className="no-print sticky top-0 z-40 border-b border-line bg-bg">
      <Container className="flex h-16 items-center justify-between gap-4">
        <Link href="/" className="group flex items-baseline gap-2.5 whitespace-nowrap">
          <span className="font-editorial text-[1.1rem] font-semibold tracking-[-0.01em] text-ink">
            {site.name}
          </span>
          <span className="hidden font-mono text-[0.68rem] tracking-[0.06em] text-faint transition-colors group-hover:text-accent sm:inline">
            / {site.handle}
          </span>
        </Link>

        <nav aria-label="主导航">
          <NavLinks items={getAiMode() === 'off' ? nav.filter((i) => i.href !== '/ask') : nav} />
        </nav>
      </Container>
    </header>
  );
}
