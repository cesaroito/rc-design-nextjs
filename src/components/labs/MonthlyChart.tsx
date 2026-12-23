"use client";

import { useState, type PointerEvent } from "react";
import type { Locale } from "@/lib/i18n/routes";
import { formatReais, MONTH_COUNT, months } from "@/lib/open-data/expenses";

const WIDTH = 300;
const HEIGHT = 120;
const LABEL_GAP = 13;
const PADDING = { top: 10, right: 30, bottom: 20, left: 4 };

export interface MonthlySeries {
  code: string;
  color: string;
  values: number[];
}

interface MonthlyChartProps {
  series: MonthlySeries[];
  month: number | null;
  label: string;
  locale: Locale;
}

const xOf = (month: number) => PADDING.left + (month / (MONTH_COUNT - 1)) * (WIDTH - PADDING.left - PADDING.right);

export function MonthlyChart({ series, month, label, locale }: MonthlyChartProps) {
  const [hovered, setHovered] = useState<number | null>(null);
  const shown = hovered ?? month;
  const largest = Math.max(...series.flatMap(({ values }) => values), 1);
  const yOf = (value: number) => HEIGHT - PADDING.bottom - (Math.max(value, 0) / largest) * (HEIGHT - PADDING.top - PADDING.bottom);
  // Afasta os nomes quando as duas linhas terminam no mesmo ponto.
  const labelHeights = series.map(({ values }) => yOf(values[MONTH_COUNT - 1]));
  if (labelHeights.length === 2 && Math.abs(labelHeights[0] - labelHeights[1]) < LABEL_GAP) {
    const upper = labelHeights[0] <= labelHeights[1] ? 0 : 1;
    labelHeights[upper] = labelHeights[1 - upper] - LABEL_GAP;
  }

  function handleMove(event: PointerEvent<SVGSVGElement>) {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    const position = ((event.clientX - left) / width) * WIDTH;
    const nearest = Math.round(((position - PADDING.left) / (WIDTH - PADDING.left - PADDING.right)) * (MONTH_COUNT - 1));
    setHovered(Math.min(Math.max(nearest, 0), MONTH_COUNT - 1));
  }

  return (
    <figure>
      <figcaption className="mb-1 flex min-h-6 flex-wrap items-baseline justify-between gap-x-3 text-sm text-(--ink-75)">
        <span>{shown === null ? label : months[locale][shown]}</span>
        {shown !== null && (
          <span className="flex gap-3 font-mono text-xs text-(--ink)">
            {series.map(({ code, values }) => <span key={code}>{code} {formatReais(values[shown], locale)}</span>)}
          </span>
        )}
      </figcaption>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={`${label}: ${series.map(({ code }) => code).join(", ")}`} className="w-full touch-pan-y" onPointerMove={handleMove} onPointerLeave={() => setHovered(null)}>
        <line x1={PADDING.left} x2={WIDTH - PADDING.right} y1={HEIGHT - PADDING.bottom} y2={HEIGHT - PADDING.bottom} stroke="var(--line)" />
        {shown !== null && <line x1={xOf(shown)} x2={xOf(shown)} y1={PADDING.top} y2={HEIGHT - PADDING.bottom} stroke="var(--ink-40)" strokeDasharray="2 3" />}
        {[0, 5, 11].map((tick) => (
          <text key={tick} x={xOf(tick)} y={HEIGHT - 5} fontSize="11" fill="var(--ink-75)" textAnchor={tick === 0 ? "start" : "middle"}>{months[locale][tick]}</text>
        ))}
        {series.map(({ code, color, values }, index) => (
          <g key={code}>
            <polyline points={values.map((value, position) => `${xOf(position)},${yOf(value)}`).join(" ")} fill="none" stroke={`var(${color})`} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
            {shown !== null && <circle cx={xOf(shown)} cy={yOf(values[shown])} r="4" fill={`var(${color})`} stroke="var(--surface)" strokeWidth="2" />}
            <text x={WIDTH - PADDING.right + 7} y={labelHeights[index] + 3} fontSize="12" fill="var(--ink)">{code}</text>
          </g>
        ))}
      </svg>
    </figure>
  );
}
