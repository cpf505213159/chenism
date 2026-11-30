/**
 * 刊物插图式程序化封面：按 slug 确定性生成，风格参考《金融时报》与《经济学人》印刷统计图。
 * 零渐变、零滤镜，纯纸底 + 细刻度线 + 刊物深青与红褐双墨色。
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

const PAD_L = 72;
const PAD_R = 72;
const BASE_Y = 296;
const TOP_Y = 78;

const MOTIF_LABEL = ['分布', '序列', '相关', '构成'];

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

  const W = 640;
  const plotW = W - PAD_L - PAD_R;

  return (
    <svg
      viewBox="0 0 640 360"
      role="img"
      aria-label={`${title} 的刊物统计图形封面`}
      className={className}
      preserveAspectRatio="xMidYMid slice"
      style={{ display: 'block', width: '100%', height: '100%' }}
    >
      {/* 暖新闻纸底色 */}
      <rect width="640" height="360" fill="var(--surface-2)" />

      {/* 顶部细墨线（印刷图表眉线） */}
      <line x1="48" y1="26" x2="592" y2="26" stroke="var(--text)" strokeWidth="1.5" opacity="0.7" />

      {/* 印刷水平参考线 */}
      <g stroke="var(--line-strong)" strokeWidth="0.9" opacity="0.65">
        {[78, 132, 187, 241].map((y) => (
          <line key={y} x1="48" y1={y} x2="592" y2={y} strokeDasharray="2 4" />
        ))}
      </g>

      {/* 1｜柱状图：平直印刷柱，峰值用红褐印泥点题 */}
      {motif === 0 && (
        <g>
          {(() => {
            const bars = Array.from({ length: 11 }).map((_, i) => ({
              i,
              height: 32 + next() * (BASE_Y - TOP_Y - 36),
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
                        fill={isPeak ? 'var(--clay)' : 'var(--accent)'}
                        opacity={isPeak ? 0.92 : 0.28 + (i % 4) * 0.14}
                      />
                      {isPeak && (
                        <line
                          x1={x}
                          y1={y - 6}
                          x2={x + barW}
                          y2={y - 6}
                          stroke="var(--clay)"
                          strokeWidth="2"
                        />
                      )}
                    </g>
                  );
                })}
                <line
                  x1="48"
                  y1={BASE_Y}
                  x2="592"
                  y2={BASE_Y}
                  stroke="var(--text)"
                  strokeWidth="1.1"
                  opacity="0.75"
                />
              </>
            );
          })()}
        </g>
      )}

      {/* 2｜折线图：双序列对比（主线刊物深青 + 基准虚线） */}
      {motif === 1 && (
        <g>
          {(() => {
            const n = 9;
            const step = plotW / (n - 1);
            let level = 0.34;
            const pts = Array.from({ length: n }).map((_, i) => {
              level = Math.min(0.86, Math.max(0.16, level + (next() - 0.38) * 0.32));
              return {
                x: PAD_L + i * step,
                y: BASE_Y - level * (BASE_Y - TOP_Y),
              };
            });
            const basePts = pts.map((p) => ({
              x: p.x,
              y: Math.min(BASE_Y - 10, p.y + 28 + (next() - 0.3) * 24),
            }));
            const peak = pts.reduce((a, b) => (b.y < a.y ? b : a), pts[0]);
            const line = pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
            const baseLine = basePts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
            return (
              <>
                <polyline
                  points={baseLine}
                  fill="none"
                  stroke="var(--faint)"
                  strokeWidth="1.4"
                  strokeDasharray="4 4"
                />
                <line
                  x1={peak.x}
                  y1={peak.y}
                  x2={peak.x}
                  y2={BASE_Y}
                  stroke="var(--clay)"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                  opacity="0.7"
                />
                <polyline
                  points={line}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="2.4"
                  strokeLinejoin="miter"
                  strokeLinecap="square"
                />
                {pts.map((p, i) => {
                  const isPeak = p === peak;
                  return (
                    <circle
                      key={i}
                      cx={p.x}
                      cy={p.y}
                      r={isPeak ? 4.4 : 2.8}
                      fill={isPeak ? 'var(--clay)' : 'var(--surface)'}
                      stroke={isPeak ? 'var(--clay)' : 'var(--accent)'}
                      strokeWidth="1.8"
                    />
                  );
                })}
                <line
                  x1="48"
                  y1={BASE_Y}
                  x2="592"
                  y2={BASE_Y}
                  stroke="var(--text)"
                  strokeWidth="1.1"
                  opacity="0.75"
                />
              </>
            );
          })()}
        </g>
      )}

      {/* 3｜散点 + 回归线：印刷统计学散点图 */}
      {motif === 2 && (
        <g>
          {Array.from({ length: 28 }).map((_, i) => {
            const x = PAD_L + next() * plotW;
            const noise = (next() - 0.5) * 86;
            const trend = BASE_Y - 14 - ((x - PAD_L) / plotW) * (BASE_Y - TOP_Y - 26);
            const isMarked = i % 5 === 0;
            return (
              <circle
                key={i}
                cx={x}
                cy={Math.min(BASE_Y - 8, Math.max(TOP_Y + 6, trend + noise))}
                r={isMarked ? 3.8 : 2.6}
                fill={isMarked ? 'var(--clay)' : 'var(--accent)'}
                opacity={isMarked ? 0.88 : 0.38 + next() * 0.42}
              />
            );
          })}
          <line
            x1={PAD_L}
            y1={BASE_Y - 20}
            x2={W - PAD_R}
            y2={TOP_Y + 26}
            stroke="var(--text)"
            strokeWidth="1.6"
            strokeDasharray="6 4"
            opacity="0.8"
          />
          <line
            x1="48"
            y1={BASE_Y}
            x2="592"
            y2={BASE_Y}
            stroke="var(--text)"
            strokeWidth="1.1"
            opacity="0.75"
          />
        </g>
      )}

      {/* 4｜分层构成条：报纸式 100% 堆叠对比 */}
      {motif === 3 && (
        <g>
          {(() => {
            const rows = [
              { y: 126, parts: [0.4, 0.25, 0.17, 0.11, 0.07] },
              { y: 204, parts: [0.28, 0.31, 0.19, 0.13, 0.09] },
            ];
            const palette = [
              { fill: 'var(--accent)', opacity: 0.92 },
              { fill: 'var(--clay)', opacity: 0.86 },
              { fill: 'var(--accent)', opacity: 0.48 },
              { fill: 'var(--text)', opacity: 0.38 },
              { fill: 'var(--line-strong)', opacity: 0.9 },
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
                            width={Math.max(0, w - 3)}
                            height="40"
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
                    y1={BASE_Y - 8}
                    x2={PAD_L + t * plotW}
                    y2={BASE_Y}
                    stroke="var(--text)"
                    strokeWidth="1"
                    opacity="0.7"
                  />
                ))}
                <line
                  x1="48"
                  y1={BASE_Y}
                  x2="592"
                  y2={BASE_Y}
                  stroke="var(--text)"
                  strokeWidth="1.1"
                  opacity="0.75"
                />
              </>
            );
          })()}
        </g>
      )}

      {/* 图版编号与图类（对齐 48–592，印刷风格无胶囊） */}
      <g style={{ fontFamily: 'var(--font-mono)' }}>
        <text x="48" y="48" fontSize="10.5" fontWeight="600" letterSpacing="1.8" fill="var(--text)">
          {index ? `FIG. ${index}` : 'FIG.'}
        </text>
        <text x="592" y="48" textAnchor="end" fontSize="10.5" letterSpacing="2" fill="var(--faint)">
          {MOTIF_LABEL[motif]}
        </text>
      </g>
    </svg>
  );
}
