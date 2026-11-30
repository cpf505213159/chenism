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
    <ul className={cn('flex items-center gap-5 overflow-x-auto sm:gap-7', className)}>
      {items.map((item) => {
        const active =
          item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'relative inline-block py-1.5 text-[0.84rem] transition-colors',
                active
                  ? 'font-medium text-ink after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-accent'
                  : 'text-muted hover:text-ink',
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
