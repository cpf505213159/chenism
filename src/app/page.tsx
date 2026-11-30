import Link from 'next/link';
import { getAiMode } from '@/lib/ai/guard';
import { Container, Section } from '@/components/ui/Container';
import { ProjectCard } from '@/components/project/ProjectCard';
import { ArrowRight, ArrowUpRight, GithubIcon, DownloadIcon, MailIcon } from '@/components/ui/Icons';
import { getFeaturedProjects, getProofMetrics, getAllProjects } from '@/lib/content/repository';
import { getSiteStats } from '@/lib/site-stats';
import { DataSnapshot } from '@/components/egg/DataSnapshot';
import { getResume } from '@/data/resume';
import { site, getSocial, socialHref } from '@/data/site';
import { cn, formatPeriod } from '@/lib/utils/format';

/**
 * 每次请求重新渲染。
 * 首页同样展示简历摘要与项目卡片，后台改完必须立刻反映——
 * 纯静态预渲染下 revalidatePath() 不会触发重新生成（同 /resume）。
 */
export const dynamic = 'force-dynamic';

export default function HomePage() {
  const resume = getResume();
  const github = getSocial('github');
  const stats = getSiteStats();
  const featured = getFeaturedProjects(3);
  const proofs = getProofMetrics(3);
  const total = getAllProjects().length;

  return (
    <>
      {/* Hero：5 秒内讲清我是谁、做过什么、去哪里看源码 */}
      <section className="bg-hero-canvas border-b border-line">
        <Container className="pb-16 pt-14 sm:pb-24 sm:pt-20">
          <div className="grid gap-10 lg:grid-cols-[1.45fr_1fr] lg:items-center">
            <div>
              <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-ok-border bg-ok-soft px-3 py-1 font-mono text-[0.68rem] font-medium tracking-[0.06em] text-ok">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ok opacity-45" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-ok" />
                </span>
                {site.available}
              </p>

              <h1 className="display text-ink">
                {site.name}
                <span className="mt-3 block text-[0.42em] font-medium tracking-[-0.015em] text-accent">
                  {site.role}
                </span>
              </h1>

              <p className="mt-6 max-w-[34ch] text-[1.0625rem] leading-[1.75] text-muted sm:max-w-[38ch]">
                {site.tagline}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/projects"
                  className="btn-primary px-4.5 py-2.5 text-[0.875rem]"
                >
                  看 {total} 个项目
                  <ArrowRight size={15} />
                </Link>
                <a
                  href="/resume.pdf"
                  className="btn-secondary px-4 py-2.5 text-[0.875rem]"
                >
                  <DownloadIcon size={15} />
                  下载简历 PDF
                </a>
                {/* GitHub 等社交入口从后台配置读，不再写死地址 */}
                {github && (
                  <a
                    href={socialHref(github)}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-2 text-[0.875rem] font-medium text-muted transition-colors hover:bg-surface-2 hover:text-ink"
                  >
                    <GithubIcon size={15} />
                    {github.label}
                    <ArrowUpRight size={13} />
                  </a>
                )}
              </div>
            </div>

            {/* 右侧规格卡：像分析师的执行档案卡，克制清晰 */}
            <div className="card-surface overflow-hidden rounded-xl border border-line bg-surface">
              <div className="flex items-center justify-between border-b border-line bg-bg/70 px-5 py-3">
                <span className="kicker">PROFILE SPEC</span>
                <span className="font-mono text-[0.68rem] text-accent">
                  {total} PROJECTS · {stats.metrics} METRICS
                </span>
              </div>
              <dl className="grid grid-cols-2 gap-x-5 gap-y-5 p-5 sm:p-6">
                {[
                  ['目前', site.location],
                  ['经验', '3 年+ 全职 · 电商全链路'],
                  ['擅长', '用户增长、商品经营与大促复盘'],
                  ['偏好', '结论必须能说清口径'],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt className="kicker mb-1.5 text-faint">{k}</dt>
                    <dd className="text-[0.86rem] font-medium leading-relaxed text-ink">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </Container>
      </section>

      {/* 三条硬指标：独立指标卡片，直接给数字与基线对比 */}
      {proofs.length > 0 && (
        <section className="border-b border-line bg-bg">
          <Container className="py-10 sm:py-12">
            <div className="grid gap-4 sm:grid-cols-3">
              {proofs.map((p) => (
                <Link
                  key={`${p.project.slug}-${p.label}`}
                  href={`/projects/${p.project.slug}`}
                  className="card-hover group relative flex flex-col justify-between overflow-hidden rounded-xl border border-line bg-surface p-5"
                >
                  <span
                    aria-hidden
                    className={cn(
                      'absolute inset-x-0 top-0 h-[2.5px]',
                      p.direction === 'down' ? 'bg-ok/75' : 'bg-accent/75',
                    )}
                  />
                  <div>
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span
                        className={cn(
                          'font-bold tracking-tight text-ink',
                          p.value.length > 9 ? 'text-[1.18rem]' : 'text-[1.48rem]',
                          // 中文在等宽字体里字面更大，含 CJK 时改用正文字体
                          /[\u4e00-\u9fa5]/.test(p.value) ? 'font-sans' : 'font-mono',
                        )}
                      >
                        {p.value}
                      </span>
                      {p.baseline && p.baseline.length <= 10 && (
                        <span className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-[0.72rem] text-faint line-through">
                          {p.baseline}
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-[0.84rem] font-medium text-muted">{p.label}</p>
                  </div>
                  <p className="mt-4 inline-flex items-center gap-1 font-mono text-[0.68rem] text-faint transition-colors group-hover:text-accent">
                    <span>{p.project.title}</span>
                    <ArrowUpRight size={11} />
                  </p>
                </Link>
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* 精选项目 */}
      <Section
        label="01 — 精选项目"
        title="三个把指标写进结果的项目"
        description="每个详情页都按同一套骨架写：背景与约束 → 我的角色 → 关键决策与取舍 → 结果 → 复盘。指标都标了口径与统计方法，SQL 与 Python 代码在卡片上直接可达。"
        action={
          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 rounded-md border border-line bg-surface px-3 py-1.5 text-[0.82rem] font-medium text-muted transition-colors hover:border-accent-border hover:bg-accent-soft hover:text-accent"
          >
            全部 {total} 个项目
            <ArrowRight size={14} />
          </Link>
        }
      >
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((p, i) => (
            <ProjectCard
              key={p.slug}
              project={p}
              index={String(i + 1).padStart(2, '0')}
              featured
            />
          ))}
        </div>
      </Section>

      {/* 经历摘要 */}
      <Section
        className="border-t border-line bg-surface/55"
        label="02 — 经历"
        title="工作经历"
        action={
          <Link
            href="/resume"
            className="inline-flex items-center gap-1.5 rounded-md border border-line bg-surface px-3 py-1.5 text-[0.82rem] font-medium text-muted transition-colors hover:border-accent-border hover:bg-accent-soft hover:text-accent"
          >
            完整简历
            <ArrowRight size={14} />
          </Link>
        }
      >
        <ol className="space-y-4">
          {resume.work.map((job, idx) => (
            <li
              key={`${job.name}-${job.startDate}`}
              className="card-surface grid gap-3 rounded-xl border border-line bg-surface p-5 sm:grid-cols-[155px_1fr] sm:gap-6 sm:p-6"
            >
              <div className="flex flex-col gap-1.5">
                <span className="inline-flex w-fit items-center rounded-md bg-surface-2 px-2 py-0.5 font-mono text-[0.72rem] font-medium text-muted">
                  {formatPeriod({ start: job.startDate, end: job.endDate })}
                </span>
                {job.location && (
                  <span className="font-mono text-[0.68rem] text-faint">
                    {job.location}{idx === 0 && !job.endDate ? ' · 在职' : ''}
                  </span>
                )}
              </div>
              <div>
                <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                  <h3 className="text-[1rem] font-semibold text-ink">{job.name}</h3>
                  <span className="text-[0.84rem] font-medium text-accent">{job.position}</span>
                </div>
                <p className="mt-2 text-[0.875rem] leading-relaxed text-muted">
                  {job.highlights[0]}
                </p>
                {job.stack.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {job.stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-md bg-bg px-2 py-0.5 font-mono text-[0.68rem] text-faint"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </li>
          ))}
        </ol>
      </Section>

      {/* 技能 */}
      <Section className="border-t border-line" label="03 — 工具与方法" title="日常在用的东西">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {resume.skills.map((group) => (
            <div
              key={group.name}
              className="card-surface flex flex-col rounded-xl border border-line bg-surface p-5"
            >
              <p className="mb-3 text-[0.88rem] font-semibold text-ink">{group.name}</p>
              <ul className="flex flex-wrap gap-1.5">
                {group.keywords.map((k) => (
                  <li
                    key={k}
                    className="rounded-md border border-line bg-bg px-2 py-0.5 font-mono text-[0.7rem] text-muted"
                  >
                    {k}
                  </li>
                ))}
              </ul>
              {group.note && (
                <p className="mt-auto pt-3.5 text-[0.78rem] leading-relaxed text-faint">
                  {group.note}
                </p>
              )}
            </div>
          ))}
        </div>
      </Section>

      {/* 联系 */}
      <Section className="border-t border-line">
        <div className="card-surface bg-subtle-glow relative overflow-hidden rounded-2xl border border-line bg-surface p-7 sm:p-10">
          <span
            aria-hidden
            className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-accent via-accent/70 to-ok"
          />
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="kicker mb-3 text-accent">04 — 联系</p>
              <h2 className="display max-w-[17ch] text-[clamp(1.65rem,3.2vw,2.35rem)] text-ink">
                有合适的岗位或想聊技术，直接发邮件。
              </h2>
              <p className="mt-3.5 text-[0.9rem] text-muted">{site.available}</p>
            </div>
            <div className="flex flex-col gap-2.5 sm:items-end">
              <a
                href={`mailto:${site.email}`}
                className="btn-primary px-5 py-2.5 text-[0.875rem]"
              >
                <MailIcon size={15} />
                {site.email}
              </a>
              <a
                href="/resume.json"
                className="font-mono text-[0.72rem] text-faint transition-colors hover:text-accent"
              >
                或取机器可读简历 /resume.json →
              </a>
            </div>
          </div>
        </div>
      </Section>

      {/* 彩蛋：默认不可见，Shift + D 打开 */}
      <DataSnapshot stats={stats} />

      {/* AI 入口：一行文字链，不是聊天框；AI_MODE=off 时整块不渲染 */}
      {getAiMode() !== 'off' && (
        <div className="border-t border-line bg-surface/60">
          <Container className="py-5">
            <p className="text-[0.82rem] text-faint">
              没找到想看的内容？
              <Link
                href="/ask"
                className="ml-1.5 font-medium text-accent underline decoration-accent-border underline-offset-4 transition-colors hover:text-accent-hover hover:decoration-accent"
              >
                问问站内助手 —— 它只回答这个站里写了什么
              </Link>
            </p>
          </Container>
        </div>
      )}
    </>
  );
}
