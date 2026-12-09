"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, TrendingUp } from "lucide-react";
import { revenueSeries } from "@/data/admin";
import { formatCurrency } from "@/lib/utils";

type Range = keyof typeof revenueSeries;

const padding = { top: 20, right: 12, bottom: 28, left: 12 };

export function SalesChart() {
  const [range, setRange] = useState<Range>("30d");
  const [hover, setHover] = useState<number | null>(null);
  const data = revenueSeries[range];
  const width = 720;
  const height = 230;
  const max = Math.max(...data.map((point) => point.value));
  const min = Math.min(...data.map((point) => point.value)) * 0.7;

  const points = useMemo(
    () =>
      data.map((point, index) => {
        const x = padding.left + (index / (data.length - 1)) * (width - padding.left - padding.right);
        const y =
          padding.top + (1 - (point.value - min) / (max - min || 1)) * (height - padding.top - padding.bottom);
        return { x, y, ...point };
      }),
    [data, max, min],
  );

  const path = points
    .map((point, index) => (index === 0 ? `M ${point.x} ${point.y}` : `L ${point.x} ${point.y}`))
    .join(" ");
  const area = `${path} L ${points[points.length - 1].x} ${height - padding.bottom} L ${points[0].x} ${height - padding.bottom} Z`;
  const total = data.reduce((sum, point) => sum + point.value, 0);
  const previous = total * 0.82;
  const change = Math.round(((total - previous) / previous) * 100);

  return (
    <div className="border border-ink/10 bg-ivory">
      <div className="flex flex-col gap-3 border-b border-ink/10 px-5 py-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-[0.5rem] uppercase tracking-[0.16em] text-mist">Revenue</p>
          <div className="mt-1 flex items-end gap-3">
            <p className="font-serif text-[2rem] leading-none text-ink">{formatCurrency(total)}</p>
            <span className="mb-0.5 flex items-center gap-0.5 text-[0.6rem] text-[#4f6b4d]">
              <TrendingUp className="h-3 w-3" /> +{change}%
            </span>
          </div>
          <p className="mt-1 text-[0.58rem] font-light text-mist">Compared with the previous period</p>
        </div>
        <div className="flex border border-ink/12">
          {(["7d", "30d", "12m"] as Range[]).map((item) => (
            <button
              key={item}
              onClick={() => setRange(item)}
              className={`px-3 py-1.5 text-[0.52rem] uppercase tracking-[0.1em] transition ${
                range === item ? "bg-ink text-ivory" : "text-stone hover:bg-cream"
              }`}
            >
              {item === "7d" ? "7 days" : item === "30d" ? "30 days" : "12 months"}
            </button>
          ))}
        </div>
      </div>

      <div className="px-3 pt-2">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full" role="img" aria-label="Revenue over time">
          <defs>
            <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#b18142" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#b18142" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0.25, 0.5, 0.75, 1].map((fraction) => (
            <line
              key={fraction}
              x1={padding.left}
              x2={width - padding.right}
              y1={padding.top + (height - padding.top - padding.bottom) * fraction}
              y2={padding.top + (height - padding.top - padding.bottom) * fraction}
              stroke="rgba(36,33,28,0.07)"
              strokeDasharray="3 5"
            />
          ))}
          <path d={area} fill="url(#salesFill)" />
          <path d={path} fill="none" stroke="#b18142" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          {points.map((point, index) => (
            <g key={point.label}>
              <rect
                x={point.x - (width / data.length) / 2}
                y={0}
                width={width / data.length}
                height={height}
                fill="transparent"
                onMouseEnter={() => setHover(index)}
                onMouseLeave={() => setHover(null)}
              />
              <circle
                cx={point.x}
                cy={point.y}
                r={hover === index ? 4.5 : 2.4}
                fill={hover === index ? "#855c24" : "#fbf7ee"}
                stroke="#b18142"
                strokeWidth="1.5"
                className="transition-all"
              />
              <text x={point.x} y={height - 8} textAnchor="middle" className="fill-[#9d968b] text-[9px]">
                {point.label}
              </text>
              {hover === index && (
                <g>
                  <rect x={point.x - 42} y={Math.max(2, point.y - 38)} width="84" height="28" fill="#1d2c25" rx="1" />
                  <text x={point.x} y={Math.max(2, point.y - 38) + 12} textAnchor="middle" className="fill-[#d9b878] text-[8px] uppercase">
                    {point.label}
                  </text>
                  <text x={point.x} y={Math.max(2, point.y - 38) + 22} textAnchor="middle" className="fill-white text-[9px]">
                    {formatCurrency(point.value)}
                  </text>
                </g>
              )}
            </g>
          ))}
        </svg>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 px-5 py-3">
        <p className="flex items-center gap-2 text-[0.58rem] font-light text-mist">
          <span className="h-1.5 w-1.5 rounded-full bg-gold" /> Paid orders only
        </p>
        <Link href="/admin/payments" className="flex items-center gap-1 text-[0.55rem] uppercase tracking-[0.12em] text-gold-deep">
          View report <ArrowUpRight className="h-3 w-3" />
        </Link>
      </div>
    </div>
  );
}
