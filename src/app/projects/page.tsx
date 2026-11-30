import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { Container } from '@/components/ui/Container';
import { ProjectCard } from '@/components/project/ProjectCard';
import { ProjectFilterBar } from '@/components/project/ProjectFilterBar';
import { getAllProjects, getAllStacks } from '@/lib/content/repository';
import { getAiMode } from '@/lib/ai/guard';

/** 每次请求重新渲染：后台新增/编辑项目后，列表要立刻反映（同 /resume）。 */
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: '项目',
  description:
    '按「背景与约束 → 我的角色 → 关键决策与取舍 → 结果 → 复盘」写的项目详情，每个都带可核验的指标与源码入口。',
  alternates: { canonical: '/projects' },
};

export default function ProjectsPage() {
  const projects = getAllProjects();
  // 只展示出现频次最高的 10 个技术栈，否则筛选条会变成一面墙
  const stacks = getAllStacks().slice(0, 10);

  return (
    <>
      <section className="bg-hero-canvas border-b border-line">
        <Container className="py-12 sm:py-16">
          <header className="max-w-[64ch]">
            <p className="kicker mb-3.5 text-accent">项目库 · PORTFOLIO</p>
            <h1 className="text-[clamp(1.9rem,4vw,2.75rem)] font-bold leading-[1.12] tracking-[-0.03em] text-ink">
              {projects.length} 个项目，每个都写了失败的判断
            </h1>
            <p className="mt-4 text-[0.95rem] leading-relaxed text-muted">
              只写自己真正做过决策的部分。指标都标了衡量方式——没有测量方式的结果，和广告词没有区别。
            </p>
          </header>
        </Container>
      </section>

      <Container className="py-10 sm:py-14">
        <Suspense fallback={<div className="mb-8 h-9" />}>
          <ProjectFilterBar stacks={stacks} />
        </Suspense>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((p, i) => (
            <div
              key={p.slug}
              data-project-card
              data-stack={p.stack.join('|')}
              className="h-full"
            >
              <ProjectCard project={p} index={String(i + 1).padStart(2, '0')} />
            </div>
          ))}
        </div>

        <div
          id="projects-empty"
          hidden
          className="rounded-xl border border-dashed border-line-strong bg-surface p-10 text-center"
        >
          <p className="text-[0.95rem] font-medium text-ink">
            这个组合下没有项目。
          </p>
          <p className="mt-2 text-[0.84rem] text-muted">
            换个技术栈试试
            {getAiMode() !== 'off' && (
              <>
                ，或者
                <Link href="/ask" className="ml-1 font-medium text-accent underline underline-offset-4">
                  直接问站内助手
                </Link>
              </>
            )}
            。
          </p>
        </div>
      </Container>
    </>
  );
}
