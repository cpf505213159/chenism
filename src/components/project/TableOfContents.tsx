'use client';

import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils/format';

export type TocHeading = {
  id: string;
  text: string;
  level: 2 | 3;
};

/**
 * 轻量滚动高亮目录：基于 IntersectionObserver，无 scroll 监听抖动。
 */
export function TableOfContents({ headings }: { headings: TocHeading[] }) {
  const [activeId, setActiveId] = useState<string>(headings[0]?.id ?? '');

  useEffect(() => {
    if (headings.length === 0 || typeof IntersectionObserver === 'undefined') return;

    const elements = headings
      .map((h) => document.getElementById(h.id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-88px 0px -62% 0px', threshold: 0 },
    );

    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, [headings]);

  if (headings.length === 0) return null;

  return (
    <ul className="space-y-2 border-l border-line-strong pl-3.5">
      {headings.map((h) => {
        const active = activeId === h.id;
        return (
          <li key={h.id} className={h.level === 3 ? 'pl-3' : undefined}>
            <a
              href={`#${h.id}`}
              aria-current={active ? 'location' : undefined}
              className={cn(
                'block text-[0.8rem] leading-snug transition-colors',
                active
                  ? '-ml-[15px] border-l-2 border-accent pl-[13px] font-medium text-accent'
                  : 'text-muted hover:text-accent',
              )}
            >
              {h.text}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
