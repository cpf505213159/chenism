/**
 * 程序化封面：按 slug 稳定生成，不依赖任何图片资源。
 * 好处是没有 8MB 首屏图、没有版权问题、配色自动跟随主题变量；代价是不能展示真实截图。
 * 需要真实截图时，在 front matter 里补 cover 字段即可覆盖这一层。
 *
 * 设计约束：图形一律水平轴对齐，不做整体旋转——柱状图斜着看就是 bug，不是风格。
 */

function hash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/** 确定性伪随机：同一 slug 每次渲染结果一致 */
function rng(seed: number) {
  let state = seed % 233280;
  return () => {
    state = (state * 9301 + 49297) % 233280;
    return state / 233280;
  };
}

const PAD_L = 74;
const PAD_R = 74;
const BASE_Y = 294;
const TOP_Y = 76;

const MOTIF_LABEL = ['DISTRIBUTION', 'TIME SERIES', 'CORRELATION', 'COMPOSITION'];

export function CoverArt({
  seed,
  title,
  index,
  className,
}: {
  seed: string;
  title: string;
  index?: string;
  className?: string;
}) {
  const h = hash(seed);
  const motif = h % 4;
  const next = rng(h);
  const gradId = `cover-grad-${h.toString(36)}`;
  const bgId = `cover-bg-${h.toString(36)}`;

  const W = 640;
  const plotW = W - PAD_L - PAD_R;

  return (
    <svg
      viewBox="0 0 640 360"
      role="img"
      aria-label={`${title} 的抽象数据图形封面`}
      className={className}
      preserveAspectRatio="xMidYMid slice"
      style={{ display: 'block', width: '100%', height: '100%' }}
    >
      <defs>
        <linearGradient id={bgId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f8fbff" />
          <stop offset="55%" stopColor="#eef4fb" />
          <stop offset="100%" stopColor="#eaf3f2" />
        </linearGradient>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.24" />
          <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.01" />
        </linearGradient>
      </defs>

      <rect width="640" height="360" fill={`url(#${bgId})`} />

      {/* 极淡的坐标系网格 */}
      <g stroke="var(--line)" strokeWidth="1" opacity="0.85">
        {[76, 130, 185, 240, 294].map((y) => (
          <line key={y} x1="48" y1={y} x2="592" y2={y} strokeDasharray={y === BASE_Y ? undefined : '3 4'} />
        ))}
      </g>

      {/* 1｜柱状图：所有柱子共享同一基线，峰值柱用松石绿高亮 */}
      {motif === 0 && (
        <g>
          {(() => {
            const bars = Array.from({ length: 11 }).map((_, i) => ({
              i,
              height: 34 + next() * (BASE_Y - TOP_Y - 38),
            }));
            const maxIdx = bars.reduce((best, cur) => (cur.height > bars[best].height ? cur.i : best), 0);
            const barW = plotW / 11 - 9;
            return (
              <>
                {bars.map(({ i, height }) => {
                  const isPeak = i === maxIdx;
                  const x = PAD_L + i * (barW + 9);
                  const y = BASE_Y - height;
                  return (
                    <g key={i}>
                      <rect
                        x={x}
                        y={y}
                        width={barW}
                        height={height}
                        rx="4"
                        fill={isPeak ? 'var(--ok)' : 'var(--accent)'}
                        opacity={isPeak ? 0.92 : 0.22 + (i % 4) * 0.14}
                      />
                      {isPeak && (
                        <circle cx={x + barW / 2} cy={y - 11} r="3.5" fill="var(--ok)" />
                      )}
                    </g>
                  );
                })}
                <line
                  x1={PAD_L - 10}
                  y1={BASE_Y}
                  x2={W - PAD_R + 10}
                  y2={BASE_Y}
                  stroke="var(--line-strong)"
                  strokeWidth="1.2"
                />
              </>
            );
          })()}
        </g>
      )}

      {/* 2｜折线 + 渐变面积：趋势与峰值标记 */}
      {motif === 1 && (
        <g>
          {(() => {
            const n = 9;
            const step = plotW / (n - 1);
            let level = 0.36;
            const pts = Array.from({ length: n }).map((_, i) => {
              level = Math.min(0.88, Math.max(0.16, level + (next() - 0.38) * 0.32));
              return {
                x: PAD_L + i * step,
                y: BASE_Y - level * (BASE_Y - TOP_Y),
              };
            });
            const peak = pts.reduce((a, b) => (b.y < a.y ? b : a), pts[0]);
            const line = pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
            const area = `M ${pts[0].x} ${BASE_Y} L ${line.replace(/ /g, ' L ')} L ${pts[pts.length - 1].x} ${BASE_Y} Z`;
            return (
              <>
                <path d={area} fill={`url(#${gradId})`} />
                <line
                  x1={peak.x}
                  y1={peak.y}
                  x2={peak.x}
                  y2={BASE_Y}
                  stroke="var(--ok)"
                  strokeWidth="1.2"
                  strokeDasharray="4 4"
                  opacity="0.65"
                />
                <polyline
                  points={line}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="2.6"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
                {pts.map((p, i) => {
                  const isPeak = p === peak;
                  return (
                    <g key={i}>
                      {isPeak && (
                        <circle cx={p.x} cy={p.y} r="9" fill="var(--ok)" opacity="0.18" />
                      )}
                      <circle
                        cx={p.x}
                        cy={p.y}
                        r={isPeak ? 4.5 : 3.2}
                        fill={isPeak ? 'var(--ok)' : '#ffffff'}
                        stroke={isPeak ? 'var(--ok)' : 'var(--accent)'}
                        strokeWidth="2"
                      />
                    </g>
                  );
                })}
                <line
                  x1={PAD_L - 10}
                  y1={BASE_Y}
                  x2={W - PAD_R + 10}
                  y2={BASE_Y}
                  stroke="var(--line-strong)"
                  strokeWidth="1.2"
                />
              </>
            );
          })()}
        </g>
      )}

      {/* 3｜散点 + 置信带 + 拟合线：相关性分析 */}
      {motif === 2 && (
        <g>
          <polygon
            points={`${PAD_L},${BASE_Y - 42} ${W - PAD_R},${TOP_Y - 2} ${W - PAD_R},${TOP_Y + 56} ${PAD_L},${BASE_Y + 2}`}
            fill="var(--accent)"
            opacity="0.06"
          />
          {Array.from({ length: 28 }).map((_, i) => {
            const x = PAD_L + next() * plotW;
            const noise = (next() - 0.5) * 86;
            const trend = BASE_Y - 14 - ((x - PAD_L) / plotW) * (BASE_Y - TOP_Y - 26);
            const isCluster = i % 4 === 0;
            return (
              <circle
                key={i}
                cx={x}
                cy={Math.min(BASE_Y - 8, Math.max(TOP_Y + 6, trend + noise))}
                r={isCluster ? 4.2 : 2.8}
                fill={isCluster ? 'var(--ok)' : 'var(--accent)'}
                opacity={isCluster ? 0.85 : 0.34 + next() * 0.44}
              />
            );
          })}
          <line
            x1={PAD_L}
            y1={BASE_Y - 20}
            x2={W - PAD_R}
            y2={TOP_Y + 26}
            stroke="var(--accent)"
            strokeWidth="2"
            strokeDasharray="6 5"
            opacity="0.85"
          />
          <line
            x1={PAD_L - 10}
            y1={BASE_Y}
            x2={W - PAD_R + 10}
            y2={BASE_Y}
            stroke="var(--line-strong)"
            strokeWidth="1.2"
          />
        </g>
      )}

      {/* 4｜分层构成条：双行堆叠拆解 */}
      {motif === 3 && (
        <g>
          {(() => {
            const rows = [
              { y: 124, parts: [0.4, 0.25, 0.17, 0.11, 0.07] },
              { y: 204, parts: [0.28, 0.31, 0.19, 0.13, 0.09] },
            ];
            const palette = [
              { fill: 'var(--accent)', opacity: 0.9 },
              { fill: 'var(--ok)', opacity: 0.85 },
              { fill: 'var(--accent)', opacity: 0.52 },
              { fill: 'var(--ok)', opacity: 0.42 },
              { fill: 'var(--line-strong)', opacity: 0.85 },
            ];
            return (
              <>
                {rows.map((row, rIdx) => {
                  let x = PAD_L;
                  return (
                    <g key={rIdx}>
                      {row.parts.map((v, i) => {
                        const w = v * plotW;
                        const rect = (
                          <rect
                            key={i}
                            x={x}
                            y={row.y}
                            width={Math.max(0, w - 4)}
                            height="44"
                            rx="5"
                            fill={palette[i].fill}
                            opacity={palette[i].opacity}
                          />
                        );
                        x += w;
                        return rect;
                      })}
                    </g>
                  );
                })}
                {[0, 0.25, 0.5, 0.75, 1].map((t) => (
                  <line
                    key={t}
                    x1={PAD_L + t * plotW}
                    y1={BASE_Y - 12}
                    x2={PAD_L + t * plotW}
                    y2={BASE_Y}
                    stroke="var(--line-strong)"
                    strokeWidth="1.2"
                  />
                ))}
                <line
                  x1={PAD_L}
                  y1={BASE_Y}
                  x2={PAD_L + plotW}
                  y2={BASE_Y}
                  stroke="var(--line-strong)"
                  strokeWidth="1.2"
                />
              </>
            );
          })()}
        </g>
      )}

      {/* 图录编号与图形类型标签（与网格 48–592 对齐，避免 16:10 容器裁边） */}
      <g style={{ fontFamily: 'var(--font-mono)' }}>
        <rect x="48" y="24" width="84" height="22" rx="11" fill="#ffffff" stroke="var(--line)" />
        <text x="90" y="38.5" textAnchor="middle" fontSize="10" fontWeight="600" letterSpacing="1.6" fill="var(--accent)">
          {index ? `CASE ${index}` : 'CASE'}
        </text>
        <text x="592" y="38.5" textAnchor="end" fontSize="9.5" letterSpacing="1.8" fill="var(--faint)">
          {MOTIF_LABEL[motif]}
        </text>
      </g>
    </svg>
  );
}
