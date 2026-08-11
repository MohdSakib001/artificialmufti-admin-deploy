"use client";

import { useState } from "react";
import { seriesColor } from "./palette";

export interface DonutDatum {
  label: string;
  value: number;
  color?: string;
}

interface DonutChartProps {
  data: DonutDatum[];
  size?: number;
  thickness?: number;
  centerLabel?: string;
  valueFormat?: (n: number) => string;
  className?: string;
}

function polar(cx: number, cy: number, r: number, angleDeg: number) {
  const a = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
}

function arc(cx: number, cy: number, r: number, start: number, end: number) {
  const s = polar(cx, cy, r, end);
  const e = polar(cx, cy, r, start);
  const large = end - start <= 180 ? 0 : 1;
  return `M${s.x} ${s.y} A${r} ${r} 0 ${large} 0 ${e.x} ${e.y}`;
}

export default function DonutChart({
  data,
  size = 180,
  thickness = 22,
  centerLabel,
  valueFormat = (n) => n.toLocaleString(),
  className = "",
}: DonutChartProps) {
  const [hover, setHover] = useState<number | null>(null);
  const total = data.reduce((sum, d) => sum + d.value, 0);
  const cx = size / 2;
  const cy = size / 2;
  const r = (size - thickness) / 2;
  const GAP = 2; // degrees of surface gap between segments

  let angle = 0;
  const segments = data.map((d, i) => {
    const frac = total > 0 ? d.value / total : 0;
    const start = angle;
    const end = angle + frac * 360;
    angle = end;
    return { d, i, start, end, frac };
  });

  return (
    <div className={`flex flex-wrap items-center gap-6 ${className}`}>
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} role="img" aria-label="Distribution donut chart">
          {total === 0 ? (
            <circle cx={cx} cy={cy} r={r} fill="none" className="stroke-surface-selected" strokeWidth={thickness} />
          ) : (
            segments.map((seg) => {
              const gap = seg.frac < 0.02 ? 0 : GAP;
              return (
                <path
                  key={seg.d.label}
                  d={arc(cx, cy, r, seg.start + gap / 2, seg.end - gap / 2)}
                  fill="none"
                  stroke={seg.d.color ?? seriesColor(seg.i)}
                  strokeWidth={hover === seg.i ? thickness + 4 : thickness}
                  strokeLinecap="butt"
                  onMouseEnter={() => setHover(seg.i)}
                  onMouseLeave={() => setHover(null)}
                />
              );
            })
          )}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-xl font-semibold text-foreground tabular-nums">
            {hover !== null ? valueFormat(data[hover].value) : valueFormat(total)}
          </span>
          <span className="text-xs text-muted-foreground">{hover !== null ? truncate(data[hover].label, 14) : centerLabel ?? "Total"}</span>
        </div>
      </div>

      <ul className="flex flex-col gap-1.5">
        {data.map((d, i) => {
          const pct = total > 0 ? (d.value / total) * 100 : 0;
          return (
            <li
              key={d.label}
              className={`flex items-center gap-2 text-sm transition-opacity ${hover === null || hover === i ? "opacity-100" : "opacity-50"}`}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
            >
              <span className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ background: d.color ?? seriesColor(i) }} aria-hidden />
              <span className="text-muted-foreground">{d.label}</span>
              <span className="ml-auto font-medium text-foreground tabular-nums">{valueFormat(d.value)}</span>
              <span className="w-12 text-right text-xs text-subtle-foreground tabular-nums">{pct.toFixed(0)}%</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function truncate(s: string, max: number): string {
  return s.length > max ? `${s.slice(0, max - 1)}…` : s;
}
