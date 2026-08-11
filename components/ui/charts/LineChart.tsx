"use client";

import { useId, useState } from "react";
import { CHART_AXIS, CHART_GRID } from "./palette";
import { niceCeil, useChartWidth } from "./useChartWidth";

export interface LineChartSeries {
  name: string;
  color: string;
  /** Aligned to `labels` by index. `null` renders a gap. */
  values: (number | null)[];
}

interface LineChartProps {
  labels: string[];
  series: LineChartSeries[];
  height?: number;
  /** Fill the area under each line (AreaChart). */
  area?: boolean;
  valueFormat?: (n: number) => string;
  yTicks?: number;
  className?: string;
}

const PAD = { top: 12, right: 16, bottom: 26, left: 44 };

export default function LineChart({
  labels,
  series,
  height = 240,
  area = false,
  valueFormat = (n) => n.toLocaleString(),
  yTicks = 4,
  className = "",
}: LineChartProps) {
  const { ref, width } = useChartWidth();
  const gradientId = useId();
  const [hover, setHover] = useState<number | null>(null);

  const n = labels.length;
  const plotW = Math.max(0, width - PAD.left - PAD.right);
  const plotH = Math.max(0, height - PAD.top - PAD.bottom);

  const rawMax = Math.max(0, ...series.flatMap((s) => s.values.map((v) => (v == null ? 0 : v))));
  const maxY = niceCeil(rawMax);

  const xFor = (i: number) => (n <= 1 ? PAD.left + plotW / 2 : PAD.left + (i / (n - 1)) * plotW);
  const yFor = (v: number) => PAD.top + plotH - (v / maxY) * plotH;

  const linePath = (values: (number | null)[]) => {
    let d = "";
    let pen = false;
    values.forEach((v, i) => {
      if (v == null) {
        pen = false;
        return;
      }
      d += `${pen ? "L" : "M"}${xFor(i).toFixed(2)},${yFor(v).toFixed(2)} `;
      pen = true;
    });
    return d.trim();
  };

  const areaPath = (values: (number | null)[]) => {
    const pts = values.map((v, i) => ({ v, i })).filter((p): p is { v: number; i: number } => p.v != null);
    if (pts.length < 2) return "";
    const base = PAD.top + plotH;
    const top = pts.map((p, k) => `${k === 0 ? "M" : "L"}${xFor(p.i).toFixed(2)},${yFor(p.v).toFixed(2)}`).join(" ");
    return `${top} L${xFor(pts[pts.length - 1].i).toFixed(2)},${base} L${xFor(pts[0].i).toFixed(2)},${base} Z`;
  };

  const gridValues = Array.from({ length: yTicks + 1 }, (_, k) => (maxY / yTicks) * k);
  const labelEvery = Math.max(1, Math.ceil(n / 7));

  const nearestIndex = (clientX: number, target: SVGSVGElement) => {
    const rect = target.getBoundingClientRect();
    const x = clientX - rect.left;
    if (n <= 1) return 0;
    const i = Math.round(((x - PAD.left) / plotW) * (n - 1));
    return Math.min(n - 1, Math.max(0, i));
  };

  const showLegend = series.length > 1;

  return (
    <div className={className}>
      {showLegend && (
        <div className="mb-3 flex flex-wrap gap-x-4 gap-y-1">
          {series.map((s) => (
            <span key={s.name} className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className="h-2 w-2 rounded-full" style={{ background: s.color }} aria-hidden />
              {s.name}
            </span>
          ))}
        </div>
      )}

      <div ref={ref} className="relative w-full">
        <svg
          width={width}
          height={height}
          role="img"
          aria-label={series.map((s) => s.name).join(", ")}
          onMouseMove={(e) => setHover(nearestIndex(e.clientX, e.currentTarget))}
          onMouseLeave={() => setHover(null)}
        >
          {area && (
            <defs>
              {series.map((s, si) => (
                <linearGradient key={si} id={`${gradientId}-${si}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={s.color} stopOpacity={0.22} />
                  <stop offset="100%" stopColor={s.color} stopOpacity={0.02} />
                </linearGradient>
              ))}
            </defs>
          )}

          {/* Gridlines + y labels */}
          {gridValues.map((gv, k) => (
            <g key={k}>
              <line x1={PAD.left} x2={PAD.left + plotW} y1={yFor(gv)} y2={yFor(gv)} stroke={CHART_GRID} strokeWidth={1} />
              <text x={PAD.left - 8} y={yFor(gv)} textAnchor="end" dominantBaseline="middle" className="fill-subtle-foreground text-[10px] tabular-nums">
                {valueFormat(Math.round(gv))}
              </text>
            </g>
          ))}

          {/* x labels */}
          {labels.map((lab, i) =>
            i % labelEvery === 0 || i === n - 1 ? (
              <text
                key={i}
                x={xFor(i)}
                y={height - 8}
                textAnchor={i === 0 ? "start" : i === n - 1 ? "end" : "middle"}
                className="fill-subtle-foreground text-[10px]"
              >
                {lab}
              </text>
            ) : null
          )}

          {/* Areas */}
          {area &&
            series.map((s, si) => <path key={`a-${si}`} d={areaPath(s.values)} fill={`url(#${gradientId}-${si})`} stroke="none" />)}

          {/* Lines */}
          {series.map((s, si) => (
            <path key={`l-${si}`} d={linePath(s.values)} fill="none" stroke={s.color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
          ))}

          {/* Hover crosshair + markers */}
          {hover !== null && (
            <>
              <line x1={xFor(hover)} x2={xFor(hover)} y1={PAD.top} y2={PAD.top + plotH} stroke={CHART_AXIS} strokeWidth={1} strokeDasharray="3 3" />
              {series.map((s, si) => {
                const v = s.values[hover];
                if (v == null) return null;
                return <circle key={si} cx={xFor(hover)} cy={yFor(v)} r={4} fill="var(--surface)" stroke={s.color} strokeWidth={2} />;
              })}
            </>
          )}
        </svg>

        {hover !== null && (
          <div
            className="pointer-events-none absolute z-10 min-w-[7rem] -translate-x-1/2 rounded-lg border border-border bg-surface px-3 py-2 text-xs shadow-md"
            style={{ left: Math.min(Math.max(xFor(hover), 60), width - 60), top: 4 }}
          >
            <p className="mb-1 font-medium text-foreground">{labels[hover]}</p>
            {series.map((s) => (
              <p key={s.name} className="flex items-center justify-between gap-3 text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full" style={{ background: s.color }} aria-hidden />
                  {s.name}
                </span>
                <span className="font-medium text-foreground tabular-nums">
                  {s.values[hover] == null ? "—" : valueFormat(s.values[hover] as number)}
                </span>
              </p>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
