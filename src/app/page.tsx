import Link from 'next/link';
import { getAiMode } from '@/lib/ai/guard';
import { Container, Section } from '@/components/ui/Container';
import { ProjectCard } from '@/components/project/ProjectCard';
import { ArrowRight, ArrowUpRight, GithubIcon, DownloadIcon } from '@/components/ui/Icons';
import { CopyEmailButton } from '@/components/ui/CopyEmailButton';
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
      {/* Hero：刊物扉页风格，纯纸面 + 衬线大字 + 右侧细线规格栏 */}
      <section className="border-b border-line">
        <Container className="pb-16 pt-14 sm:pb-24 sm:pt-20">
          <div className="grid gap-12 lg:grid-cols-[1.5fr_1fr] lg:items-end">
            <div>
              <p className="mb-7 inline-flex items-center gap-2 font-mono text-[0.72rem] tracking-[0.04em] text-muted">
                <span aria-hidden className="inline-block h-[6px] w-[6px] rounded-full bg-ok" />
                {site.available}
              </p>

              <h1 className="display text-ink">
                {site.name}
                <span className="mt-3 block font-sans text-[0.38em] font-normal tracking-[0.02em] text-accent">
                  {site.role}
                </span>
              </h1>

              <p className="mt-7 max-w-[34ch] text-[1.0625rem] leading-[1.82] text-muted sm:max-w-[38ch]">
                {site.tagline}
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-3.5">
                <Link href="/projects" className="btn-primary px-5 py-2.5 text-[0.875rem]">
                  看 {total} 个项目
                  <ArrowRight size={15} />
                </Link>
                <a href="/resume.pdf" className="btn-secondary px-4 py-2.5 text-[0.875rem]">
                  <DownloadIcon size={15} />
                  下载简历 PDF
                </a>
                {/* GitHub 等社交入口从后台配置读，不再写死地址 */}
                {github && (
                  <a
                    href={socialHref(github)}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-1.5 px-1.5 py-2 text-[0.86rem] text-muted underline decoration-line-strong underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
                  >
                    <GithubIcon size={14} />
                    {github.label}
                    <ArrowUpRight size={12} />
                  </a>
                )}
              </div>
            </div>

            {/* 右侧规格栏：刊物边栏式细线排布，内容可在 /admin 基本信息中直接编辑 */}
            <dl className="grid grid-cols-2 gap-x-6 gap-y-5 border-t border-line-strong pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
              {(site.specs && site.specs.length > 0
                ? site.specs
                : [
                    { label: '所在地', value: site.location },
                    { label: '工作经验', value: '3 年+ 全职 · 客服体验 → 电商增长' },
                    { label: '关注方向', value: '用户增长、商品经营与大促复盘' },
                    { label: '分析习惯', value: '结论必须能说清口径与统计方法' },
                  ]
              ).map(({ label, value }) => (
                <div key={label}>
                  <dt className="kicker mb-1.5">{label}</dt>
                  <dd className="text-[0.86rem] leading-relaxed text-ink">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Container>
      </section>

      {/* 三条核心结果：报纸式三栏数据带，竖线分隔、直接印在暖纸面上 */}
      {proofs.length > 0 && (
        <section className="border-b border-line bg-surface-2/60">
          <Container className="py-10 sm:py-12">
            <div className="grid divide-y divide-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              {proofs.map((p, idx) => (
                <Link
                  key={`${p.project.slug}-${p.label}`}
                  href={`/projects/${p.project.slug}`}
                  className={cn(
                    'group block py-5 first:pt-0 last:pb-0 sm:py-0',
                    idx === 0 && 'sm:pr-7',
                    idx === 1 && 'sm:px-7',
                    idx === 2 && 'sm:pl-7',
                  )}
                >
                  <div className="flex flex-wrap items-baseline gap-2.5">
                    <span
                      className={cn(
                        'font-semibold tracking-tight text-ink transition-colors group-hover:text-accent',
                        p.value.length > 9 ? 'text-[1.22rem]' : 'text-[1.6rem]',
                        // 中文在等宽字体里字面更大，含 CJK 时用衬线体更有刊物感
                        /[\u4e00-\u9fa5]/.test(p.value) ? 'font-editorial' : 'font-mono',
                      )}
                    >
                      {p.value}
                    </span>
                    {p.baseline && p.baseline.length <= 10 && (
                      <span className="font-mono text-[0.76rem] text-faint line-through">
                        {p.baseline}
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-[0.84rem] text-muted">{p.label}</p>
                  <p className="mt-2 inline-flex items-center gap-1 font-mono text-[0.68rem] text-faint transition-colors group-hover:text-accent">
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
        label="01 / 精选案例"
        title="三个把指标写进结果的项目"
        description="每个详情页都按同一套骨架写：背景与约束 → 我的角色 → 关键决策与取舍 → 结果 → 复盘。指标都标了口径与统计方法，SQL 与 Python 代码在卡片上直接可达。"
        action={
          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 text-[0.85rem] text-muted underline decoration-line-strong underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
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

      {/* 经历摘要：无卡片，报纸细线目录行 */}
      <Section
        label="02 / 履历"
        title="工作经历"
        action={
          <Link
            href="/resume"
            className="inline-flex items-center gap-1.5 text-[0.85rem] text-muted underline decoration-line-strong underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
          >
            完整简历
            <ArrowRight size={14} />
          </Link>
        }
      >
        <ol className="divide-y divide-line border-b border-line">
          {resume.work.map((job) => (
            <li
              key={`${job.name}-${job.startDate}`}
              className="grid gap-2 py-6 first:pt-1 sm:grid-cols-[155px_1fr] sm:gap-8"
            >
              <div className="font-mono text-[0.74rem] text-faint sm:pt-1">
                <div>{formatPeriod({ start: job.startDate, end: job.endDate })}</div>
                {job.location && <div className="mt-1 text-[0.68rem]">{job.location}</div>}
              </div>
              <div>
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <h3 className="font-editorial text-[1.08rem] font-semibold text-ink">
                    {job.name}
                  </h3>
                  <span className="text-[0.85rem] text-accent">{job.position}</span>
                </div>
                <p className="mt-2 max-w-[64ch] text-[0.88rem] leading-[1.78] text-muted">
                  {job.highlights[0]}
                </p>
                {job.stack.length > 0 && (
                  <p className="mt-2.5 font-mono text-[0.7rem] text-faint">
                    {job.stack.join(' · ')}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ol>
      </Section>

      {/* 技能：四栏印刷索引，无卡片包裹 */}
      <Section label="03 / 工具与方法" title="日常在用的东西">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {resume.skills.map((group) => (
            <div key={group.name} className="border-t border-line-strong pt-4">
              <p className="font-editorial mb-3 text-[0.98rem] font-semibold text-ink">
                {group.name}
              </p>
              <ul className="flex flex-wrap gap-1.5">
                {group.keywords.map((k) => (
                  <li
                    key={k}
                    className="rounded-[2px] border border-line bg-surface px-2 py-[2px] font-mono text-[0.7rem] text-muted"
                  >
                    {k}
                  </li>
                ))}
              </ul>
              {group.note && (
                <p className="mt-3 text-[0.8rem] leading-relaxed text-faint">{group.note}</p>
              )}
            </div>
          ))}
        </div>
      </Section>

      {/* 联系：刊物尾声，双线收束，无大卡片与渐变 */}
      <Section>
        <div className="editorial-rule flex flex-col items-start justify-between gap-8 sm:flex-row sm:items-end">
          <div>
            <p className="kicker mb-3 text-accent">04 / 联系</p>
            <h2 className="font-editorial max-w-[18ch] text-[clamp(1.65rem,3.2vw,2.35rem)] font-semibold leading-[1.2] tracking-[-0.02em] text-ink">
              有合适的岗位或想聊数据，直接发邮件。
            </h2>
            <p className="mt-3.5 text-[0.9rem] text-muted">{site.available}</p>
          </div>
          <div className="flex flex-col gap-2.5 sm:items-end">
            <CopyEmailButton email={site.email} className="btn-primary px-5 py-2.5 text-[0.875rem]" />
            <a
              href={`mailto:${site.email}`}
              className="font-mono text-[0.72rem] text-faint transition-colors hover:text-accent"
            >
              用邮件客户端打开 →
            </a>
            <a
              href="/resume.json"
              className="font-mono text-[0.72rem] text-faint transition-colors hover:text-accent"
            >
              或取机器可读简历 /resume.json →
            </a>
          </div>
        </div>
      </Section>

      {/* 彩蛋：默认不可见，Shift + D 打开 */}
      <DataSnapshot stats={stats} />

      {/* AI 入口：一行文字链，不是聊天框；AI_MODE=off 时整块不渲染 */}
      {getAiMode() !== 'off' && (
        <div className="border-t border-line">
          <Container className="py-5">
            <p className="text-[0.82rem] text-faint">
              没找到想看的内容？
              <Link
                href="/ask"
                className="ml-1.5 text-accent underline decoration-accent-border underline-offset-4 transition-colors hover:text-accent-hover hover:decoration-accent"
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
