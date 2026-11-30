'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils/format';
// 从 nav 模块取，而不是 site：site.ts 里有 node:fs（运行时读配置），不能进客户端 bundle
import { nav } from '@/data/nav';

export function NavLinks({
  className,
  items = nav,
}: {
  className?: string;
  /** 由服务端传入：AI_MODE=off 时会滤掉 /ask（客户端读不到这个环境变量） */
  items?: typeof nav;
}) {
  const pathname = usePathname();

  return (
    <ul className={cn('flex items-center gap-1 overflow-x-auto', className)}>
      {items.map((item) => {
        const active =
          item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'inline-flex items-center rounded-md px-3 py-1.5 text-[0.8125rem] transition-colors',
                active
                  ? 'bg-accent-soft font-medium text-accent'
                  : 'text-muted hover:bg-surface-2 hover:text-ink',
              )}
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
