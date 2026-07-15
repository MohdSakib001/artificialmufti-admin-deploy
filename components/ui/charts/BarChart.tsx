"use client";

import { useState } from "react";
import { CHART_GRID, seriesColor } from "./palette";
import { niceCeil, useChartWidth } from "./useChartWidth";

export interface BarDatum {
  label: string;
  value: number;
  color?: string;
}

interface BarChartProps {
  data: BarDatum[];
  orientation?: "horizontal" | "vertical";
  /** Height (vertical) or row height (horizontal). */
  height?: number;
  rowHeight?: number;
  /** Fallback color when a datum has no `color`. Defaults to the first series hue. */
  color?: string;
  valueFormat?: (n: number) => string;
  className?: string;
}

export default function BarChart({
  data,
  orientation = "horizontal",
  height = 240,
  rowHeight = 34,
  color = seriesColor(0),
  valueFormat = (n) => n.toLocaleString(),
  className = "",
}: BarChartProps) {
  const { ref, width } = useChartWidth();
  const [hover, setHover] = useState<number | null>(null);

  const maxV = niceCeil(Math.max(0, ...data.map((d) => d.value)));
  const barColor = (d: BarDatum, i: number) => d.color ?? color ?? seriesColor(i);

  if (orientation === "horizontal") {
    const LABEL_W = 128;
    const VALUE_W = 64;
    const trackLeft = LABEL_W;
    const trackW = Math.max(0, width - LABEL_W - VALUE_W);
    const totalH = data.length * rowHeight;

    return (
      <div ref={ref} className={`relative w-full ${className}`}>
        <svg width={width} height={totalH} role="img" aria-label="Bar chart">
          {data.map((d, i) => {
            const y = i * rowHeight;
            const barH = Math.min(20, rowHeight - 12);
            const barY = y + (rowHeight - barH) / 2;
            const w = maxV > 0 ? (d.value / maxV) * trackW : 0;
            return (
              <g key={d.label} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
                <rect x={0} y={y} width={width} height={rowHeight} fill="transparent" />
                <text x={LABEL_W - 10} y={y + rowHeight / 2} textAnchor="end" dominantBaseline="middle" className="fill-muted-foreground text-xs">
                  {truncate(d.label, 18)}
                </text>
                <rect x={trackLeft} y={barY} width={trackW} height={barH} rx={4} className="fill-surface-selected" />
                <rect
                  x={trackLeft}
                  y={barY}
                  width={Math.max(w, d.value > 0 ? 3 : 0)}
                  height={barH}
                  rx={4}
                  fill={barColor(d, i)}
                  opacity={hover === null || hover === i ? 1 : 0.55}
                />
                <text x={trackLeft + trackW + 8} y={y + rowHeight / 2} dominantBaseline="middle" className="fill-foreground text-xs font-medium tabular-nums">
                  {valueFormat(d.value)}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    );
  }

  // Vertical
  const PAD = { top: 12, right: 8, bottom: 28, left: 40 };
  const plotW = Math.max(0, width - PAD.left - PAD.right);
  const plotH = Math.max(0, height - PAD.top - PAD.bottom);
  const step = data.length > 0 ? plotW / data.length : 0;
  const barW = Math.min(48, step * 0.6);
  const yFor = (v: number) => PAD.top + plotH - (maxV > 0 ? (v / maxV) * plotH : 0);
  const ticks = Array.from({ length: 5 }, (_, k) => (maxV / 4) * k);

  return (
    <div ref={ref} className={`relative w-full ${className}`}>
      <svg width={width} height={height} role="img" aria-label="Bar chart">
        {ticks.map((t, k) => (
          <g key={k}>
            <line x1={PAD.left} x2={PAD.left + plotW} y1={yFor(t)} y2={yFor(t)} stroke={CHART_GRID} strokeWidth={1} />
            <text x={PAD.left - 8} y={yFor(t)} textAnchor="end" dominantBaseline="middle" className="fill-subtle-foreground text-[10px] tabular-nums">
              {valueFormat(Math.round(t))}
            </text>
          </g>
        ))}
        {data.map((d, i) => {
          const cx = PAD.left + step * i + step / 2;
          const y = yFor(d.value);
          return (
            <g key={d.label} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
              <rect
                x={cx - barW / 2}
                y={y}
                width={barW}
                height={PAD.top + plotH - y}
                rx={4}
                fill={barColor(d, i)}
                opacity={hover === null || hover === i ? 1 : 0.55}
              />
              <text x={cx} y={height - 10} textAnchor="middle" className="fill-subtle-foreground text-[10px]">
                {truncate(d.label, 8)}
              </text>
            </g>
          );
        })}
      </svg>

      {hover !== null && (
        <div className="pointer-events-none absolute left-2 top-1 z-10 rounded-lg border border-border bg-surface px-3 py-2 text-xs shadow-md">
          <p className="font-medium text-foreground">{data[hover].label}</p>
          <p className="text-muted-foreground tabular-nums">{valueFormat(data[hover].value)}</p>
        </div>
      )}
    </div>
  );
}

function truncate(s: string, max: number): string {
  return s.length > max ? `${s.slice(0, max - 1)}…` : s;
}
