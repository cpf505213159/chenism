import type { Metadata } from 'next';
import Link from 'next/link';
import { Container } from '@/components/ui/Container';
import { PrintButton } from '@/components/resume/PrintButton';
import { ArrowUpRight } from '@/components/ui/Icons';
import { getResume } from '@/data/resume';
import { getFeaturedProjects } from '@/lib/content/repository';
import { site, getSocial, socialHref } from '@/data/site';
import { durationMonths, formatDuration, formatMonth, formatPeriod } from '@/lib/utils/format';

/**
 * 每次请求重新渲染。
 *
 * 之前这里是默认的静态预渲染（build 时把 HTML 烤死，revalidate=false），
 * 结果在 /admin 里改完简历后，文件确实变了、/resume.json 也是新的，
 * 但页面 HTML 一直是构建时那份——因为 revalidatePath() 对非 ISR 的纯静态路由
 * 不会触发重新生成。简历页数据只有几 KB，SSR 成本可以忽略，换来"改完立刻生效"。
 */
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: '简历',
  description: `${site.name} 的结构化简历：工作经历、教育背景、技能与荣誉。可打印为 PDF，或取 /resume.json。`,
  alternates: { canonical: '/resume' },
};

export default function ResumePage() {
  const resume = getResume();
  const github = getSocial('github');
  // 代表项目与首页精选共用同一份数据：改 frontmatter 的 featured 即可，两处同步
  const featuredProjects = getFeaturedProjects(3);
  return (
    <Container className="py-10 sm:py-14">
      <div className="card-surface overflow-hidden rounded-2xl border border-line bg-surface print:rounded-none print:border-0">
        {/* 顶部色带（仅屏幕端） */}
        <div
          aria-hidden
          className="no-print h-[3px] w-full bg-gradient-to-r from-accent via-accent/70 to-ok"
        />

        <div className="p-6 sm:p-10 print:p-0">
          {/* 抬头 */}
          <header className="mb-9 border-b border-line pb-7">
            <div className="flex flex-wrap items-start justify-between gap-6">
              <div>
                <h1 className="text-[clamp(1.9rem,3.6vw,2.45rem)] font-bold tracking-[-0.03em] text-ink">
                  {resume.basics.name}
                </h1>
                <p className="mt-1 text-[0.95rem] font-medium text-accent">
                  {resume.basics.label}
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-x-3.5 gap-y-1.5 font-mono text-[0.75rem] text-muted">
                  <span>{resume.basics.email}</span>
                  <span aria-hidden className="text-line-strong">·</span>
                  <span>{site.location}</span>
                  {github && (
                    <>
                      <span aria-hidden className="text-line-strong">·</span>
                      <a
                        href={socialHref(github)}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="inline-flex items-center gap-1 transition-colors hover:text-accent"
                      >
                        {github.href.replace(/^https?:\/\//, '')}
                        <ArrowUpRight size={11} />
                      </a>
                    </>
                  )}
                </div>
              </div>
              <div className="flex flex-col items-end gap-2 no-print">
                <PrintButton />
                <a
                  href="/resume.json"
                  className="font-mono text-[0.68rem] text-faint transition-colors hover:text-accent"
                >
                  JSON Resume 格式 →
                </a>
              </div>
            </div>
          </header>

          {/* 概述 */}
          <section className="mb-10">
            <p className="max-w-[70ch] rounded-lg border-l-2 border-accent/60 bg-bg/70 py-3 pl-4 pr-4 text-[0.93rem] leading-relaxed text-muted print:border-0 print:bg-transparent print:p-0">
              {resume.basics.summary}
            </p>
          </section>

          <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_250px]">
            <div className="min-w-0">
              {/* 工作经历：时间线 */}
              <section className="mb-12">
                <p className="kicker mb-5 text-accent">工作经历</p>
                <ol className="relative ml-1 border-l border-line-strong pl-6">
                  {resume.work.map((job) => {
                    const months = durationMonths({ start: job.startDate, end: job.endDate });
                    return (
                      <li key={`${job.name}-${job.startDate}`} className="relative pb-8 last:pb-0 print-page">
                        <span
                          aria-hidden
                          className="absolute -left-[28px] top-[7px] h-[9px] w-[9px] rounded-full border-2 border-accent bg-surface ring-4 ring-surface"
                        />
                        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                          <h2 className="text-[1rem] font-semibold text-ink">
                            {job.name}
                            <span className="ml-2 text-[0.85rem] font-normal text-muted">
                              {job.position}
                            </span>
                          </h2>
                          <span className="rounded bg-surface-2 px-2 py-0.5 font-mono text-[0.7rem] text-muted print:bg-transparent print:p-0">
                            {formatPeriod({ start: job.startDate, end: job.endDate })}
                            <span className="ml-2 text-faint">· {formatDuration(months)}</span>
                          </span>
                        </div>

                        <p className="mt-1.5 text-[0.85rem] text-muted">{job.summary}</p>

                        <ul className="mt-3 space-y-2">
                          {job.highlights.map((h) => (
                            <li
                              key={h}
                              className="relative pl-4 text-[0.86rem] leading-relaxed text-ink/90 before:absolute before:left-0 before:top-[0.68em] before:h-[1.5px] before:w-[7px] before:bg-accent/55"
                            >
                              {h}
                            </li>
                          ))}
                        </ul>

                        <p className="mt-3 font-mono text-[0.68rem] text-faint">
                          {job.stack.join(' · ')}
                        </p>
                      </li>
                    );
                  })}
                </ol>
              </section>

              {/* 代表项目：简历只放结论，细节留在项目页 */}
              <section className="mb-12 print-page">
                <p className="kicker mb-5 text-accent">代表项目</p>
                <ul className="space-y-4">
                  {featuredProjects.map((project) => (
                    <li
                      key={project.slug}
                      className="rounded-xl border border-line bg-bg/55 p-4 transition-colors hover:border-accent-border print:rounded-none print:border-0 print:bg-transparent print:p-0"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                        <h2 className="text-[0.95rem] font-semibold text-ink">
                          <Link
                            href={`/projects/${project.slug}`}
                            className="inline-flex items-center gap-1 transition-colors hover:text-accent"
                          >
                            {project.title}
                            <ArrowUpRight size={12} className="no-print text-faint" />
                          </Link>
                        </h2>
                        <span className="font-mono text-[0.7rem] text-faint">
                          {formatPeriod(project.period)}
                        </span>
                      </div>
                      <p className="mt-1.5 text-[0.84rem] leading-relaxed text-muted">
                        {project.summary}
                      </p>
                      {project.metrics[0] && (
                        <p className="mt-2 inline-flex items-center gap-1.5 rounded bg-accent-soft px-2 py-0.5 font-mono text-[0.7rem] font-medium text-accent print:bg-transparent print:p-0 print:text-faint">
                          {project.metrics[0].label}：{project.metrics[0].value}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              </section>

              {/* 教育 */}
              <section className="mb-12 print-page">
                <p className="kicker mb-5 text-accent">教育背景</p>
                {resume.education.map((edu) => (
                  <div key={edu.institution}>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h2 className="text-[0.95rem] font-semibold text-ink">
                        {edu.institution}
                        <span className="ml-2 text-[0.85rem] font-normal text-muted">
                          {edu.studyType} · {edu.area}
                        </span>
                      </h2>
                      <span className="font-mono text-[0.7rem] text-faint">
                        {formatMonth(edu.startDate)} — {formatMonth(edu.endDate)}
                      </span>
                    </div>
                    {edu.score && (
                      <p className="mt-1 text-[0.82rem] text-muted">{edu.score}</p>
                    )}
                    {edu.highlights && (
                      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                        {edu.highlights.map((h) => (
                          <li key={h} className="text-[0.82rem] text-muted">
                            {h}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </section>

              {/* 荣誉 */}
              <section className="print-page">
                <p className="kicker mb-5 text-accent">荣誉</p>
                <ul className="space-y-2.5">
                  {resume.awards.map((a) => (
                    <li
                      key={a.title}
                      className="flex flex-wrap items-baseline justify-between gap-2 rounded-lg border border-line bg-bg/50 px-3.5 py-2.5 print:border-0 print:bg-transparent print:p-0"
                    >
                      <span className="text-[0.86rem] font-medium text-ink">{a.title}</span>
                      <span className="font-mono text-[0.68rem] text-faint">
                        {a.awarder} · {formatMonth(a.date)}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            {/* 侧栏：技能 */}
            <aside>
              <div className="sticky top-24 space-y-6 rounded-xl border border-line bg-bg/55 p-5 print:border-0 print:bg-transparent print:p-0">
                <div>
                  <p className="kicker mb-4 text-accent">技能</p>
                  <div className="space-y-4">
                    {resume.skills.map((g) => (
                      <div key={g.name}>
                        <p className="mb-1.5 text-[0.82rem] font-semibold text-ink">{g.name}</p>
                        <ul className="flex flex-wrap gap-1.5">
                          {g.keywords.map((k) => (
                            <li
                              key={k}
                              className="rounded-md border border-line bg-surface px-1.5 py-[2px] font-mono text-[0.68rem] text-muted print:bg-transparent"
                            >
                              {k}
                            </li>
                          ))}
                        </ul>
                        {g.note && (
                          <p className="mt-1.5 text-[0.76rem] leading-relaxed text-faint">{g.note}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-t border-line pt-4 no-print">
                  <p className="kicker mb-2">说明</p>
                  <p className="text-[0.76rem] leading-relaxed text-faint">
                    这份简历与站点共用同一份数据源（
                    <code className="rounded bg-surface-2 px-1 py-0.5 font-mono text-[0.7rem] text-muted">
                      content/data/resume.json
                    </code>
                    ），页面与 JSON 导出实时同步。
                  </p>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>

      <div className="mt-8 no-print">
        <p className="text-[0.82rem] text-faint">
          更详细的判断过程在
          <Link href="/projects" className="mx-1 font-medium text-accent underline decoration-accent-border underline-offset-4 hover:decoration-accent">
            项目详情
          </Link>
          里，简历只放结论。
        </p>
      </div>
    </Container>
  );
}
