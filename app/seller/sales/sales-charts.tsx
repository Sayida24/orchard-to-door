"use client";

import { useState } from "react";
import type { WeeklyBucket } from "@/lib/seller-sales";
import { taka } from "@/lib/shop";

function niceMax(values: number[], minCeiling: number) {
  const peak = Math.max(0, ...values);
  if (peak <= 0) return minCeiling;
  if (peak <= minCeiling) return minCeiling;
  const step = Math.pow(10, Math.floor(Math.log10(peak)));
  return Math.ceil((peak * 1.15) / (step / 2)) * (step / 2);
}

type BarChartProps = {
  title: string;
  subtitle: string;
  buckets: WeeklyBucket[];
  getValue: (b: WeeklyBucket) => number;
  formatValue: (v: number) => string;
  getDetail: (b: WeeklyBucket) => string;
  barColor: string;
  hoverColor: string;
  minCeiling: number;
  emptyText: string;
};

function WeeklyBarChart({
  title,
  subtitle,
  buckets,
  getValue,
  formatValue,
  getDetail,
  barColor,
  hoverColor,
  minCeiling,
  emptyText,
}: BarChartProps) {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const values = buckets.map(getValue);
  const maxVal = niceMax(values, minCeiling);
  const hasAnyData = values.some((v) => v > 0);

  const w = 520;
  const h = 210;
  const padL = 48;
  const padR = 12;
  const padT = 18;
  const padB = 34;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const slotW = plotW / buckets.length;
  const barW = Math.min(34, Math.max(12, slotW * 0.56));
  const ticks = [0, 0.25, 0.5, 0.75, 1];

  const activeBucket = activeIdx !== null ? buckets[activeIdx] : null;

  return (
    <section className="rounded-2xl border border-line bg-white p-5 shadow-sm">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-ink">{title}</h2>
          <p className="text-xs text-muted">{subtitle}</p>
        </div>
        {activeBucket ? (
          <div className="text-right text-xs tabular-nums">
            <p className="font-semibold text-ink">{activeBucket.rangeLabel}</p>
            <p className="text-muted">{getDetail(activeBucket)}</p>
          </div>
        ) : (
          <p className="text-xs text-muted">Hover or tap a bar</p>
        )}
      </div>

      <div className="relative">
        <svg
          viewBox={`0 0 ${w} ${h}`}
          className="h-52 w-full overflow-visible"
          role="img"
          aria-label={title}
          onMouseLeave={() => setActiveIdx(null)}
        >
          {ticks.map((t) => {
            const y = padT + plotH * (1 - t);
            const tickVal = maxVal * t;
            return (
              <g key={t}>
                <line x1={padL} y1={y} x2={w - padR} y2={y} stroke="#E9E2D2" strokeWidth="1" />
                <text
                  x={padL - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-[#5B675D] text-[10px] tabular-nums"
                >
                  {formatValue(tickVal)}
                </text>
              </g>
            );
          })}

          {buckets.map((b, i) => {
            const val = values[i];
            const barH = val > 0 ? Math.max(3, (val / maxVal) * plotH) : 0;
            const x = padL + i * slotW + (slotW - barW) / 2;
            const y = padT + plotH - barH;
            const active = activeIdx === i;
            const showLabel = buckets.length <= 8 || i % 2 === 0 || b.isCurrentWeek;

            return (
              <g
                key={b.weekStartMs}
                tabIndex={0}
                className="cursor-pointer outline-none"
                onMouseEnter={() => setActiveIdx(i)}
                onFocus={() => setActiveIdx(i)}
                onClick={() => setActiveIdx(active ? null : i)}
              >
                <rect x={padL + i * slotW} y={padT} width={slotW} height={plotH} fill="transparent" />
                {val > 0 ? (
                  <rect
                    x={x}
                    y={y}
                    width={barW}
                    height={barH}
                    rx={4}
                    fill={active ? hoverColor : barColor}
                    className="transition-colors duration-150"
                  />
                ) : (
                  <rect
                    x={x}
                    y={padT + plotH - 2}
                    width={barW}
                    height={2}
                    rx={1}
                    fill="#E9E2D2"
                  />
                )}
                {val > 0 && (active || buckets.length <= 8) && (
                  <text
                    x={x + barW / 2}
                    y={y - 5}
                    textAnchor="middle"
                    className="fill-[#1B2A1F] text-[10px] font-semibold tabular-nums"
                  >
                    {formatValue(val)}
                  </text>
                )}
                {showLabel && (
                  <text
                    x={padL + i * slotW + slotW / 2}
                    y={h - 10}
                    textAnchor="middle"
                    className={`text-[10px] ${b.isCurrentWeek ? "fill-[#1B2A1F] font-semibold" : "fill-[#5B675D]"}`}
                  >
                    {b.label}
                  </text>
                )}
              </g>
            );
          })}
        </svg>

        {!hasAnyData && (
          <p className="mt-1 text-center text-xs text-muted">{emptyText}</p>
        )}
      </div>
    </section>
  );
}

function WeeklyRatingsChart({ buckets }: { buckets: WeeklyBucket[] }) {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const ratedBuckets = buckets
    .map((b, i) => ({ b, i }))
    .filter(({ b }) => b.ratingAvg !== null);

  const w = 520;
  const h = 210;
  const padL = 40;
  const padR = 16;
  const padT = 18;
  const padB = 34;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const slotW = plotW / buckets.length;
  const yTicks = [1, 2, 3, 4, 5];

  const coords = ratedBuckets.map(({ b, i }) => {
    const x = padL + i * slotW + slotW / 2;
    const y = padT + plotH * (1 - (b.ratingAvg ?? 0) / 5);
    return { x, y, i, b };
  });

  const polylinePoints = coords.map((c) => `${c.x},${c.y}`).join(" ");
  const activeBucket = activeIdx !== null ? buckets[activeIdx] : null;

  return (
    <section className="rounded-2xl border border-line bg-white p-5 shadow-sm">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-ink">Ratings per week</h2>
          <p className="text-xs text-muted">Average customer stars (1–5) by review date</p>
        </div>
        {activeBucket ? (
          <div className="text-right text-xs tabular-nums">
            <p className="font-semibold text-ink">{activeBucket.rangeLabel}</p>
            <p className="text-muted">
              {activeBucket.ratingAvg !== null
                ? `${activeBucket.ratingAvg.toFixed(1)} ★ (${activeBucket.ratingCount} review${activeBucket.ratingCount === 1 ? "" : "s"})`
                : "No reviews this week"}
            </p>
          </div>
        ) : (
          <p className="text-xs text-muted">Hover or tap a week</p>
        )}
      </div>

      <div className="relative">
        <svg
          viewBox={`0 0 ${w} ${h}`}
          className="h-52 w-full overflow-visible"
          role="img"
          aria-label="Average ratings per week"
          onMouseLeave={() => setActiveIdx(null)}
        >
          {[0, ...yTicks].map((v) => {
            const y = padT + plotH * (1 - v / 5);
            return (
              <g key={v}>
                <line x1={padL} y1={y} x2={w - padR} y2={y} stroke="#E9E2D2" strokeWidth="1" />
                <text
                  x={padL - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-[#5B675D] text-[10px] tabular-nums"
                >
                  {v}★
                </text>
              </g>
            );
          })}

          {coords.length >= 2 && (
            <polyline
              fill="none"
              stroke="#E0960F"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={polylinePoints}
            />
          )}

          {buckets.map((b, i) => {
            const cx = padL + i * slotW + slotW / 2;
            const cy = b.ratingAvg !== null ? padT + plotH * (1 - b.ratingAvg / 5) : null;
            const active = activeIdx === i;
            const showLabel = buckets.length <= 8 || i % 2 === 0 || b.isCurrentWeek;

            return (
              <g
                key={b.weekStartMs}
                tabIndex={0}
                className="cursor-pointer outline-none"
                onMouseEnter={() => setActiveIdx(i)}
                onFocus={() => setActiveIdx(i)}
                onClick={() => setActiveIdx(active ? null : i)}
              >
                <rect x={padL + i * slotW} y={padT} width={slotW} height={plotH} fill="transparent" />
                {cy !== null && b.ratingAvg !== null && (
                  <>
                    <circle
                      cx={cx}
                      cy={cy}
                      r={active ? 6.5 : 4.5}
                      fill={active ? "#7A4A00" : "#F4A71D"}
                      stroke="#FFFFFF"
                      strokeWidth="2"
                    />
                    {(active || buckets.length <= 8) && (
                      <text
                        x={cx}
                        y={cy - 9}
                        textAnchor="middle"
                        className="fill-[#1B2A1F] text-[10px] font-semibold tabular-nums"
                      >
                        {b.ratingAvg.toFixed(1)}
                      </text>
                    )}
                  </>
                )}
                {showLabel && (
                  <text
                    x={cx}
                    y={h - 10}
                    textAnchor="middle"
                    className={`text-[10px] ${b.isCurrentWeek ? "fill-[#1B2A1F] font-semibold" : "fill-[#5B675D]"}`}
                  >
                    {b.label}
                  </text>
                )}
              </g>
            );
          })}
        </svg>

        {ratedBuckets.length === 0 && (
          <p className="mt-1 text-center text-xs text-muted">No customer reviews recorded in this period yet.</p>
        )}
      </div>
    </section>
  );
}

export function SalesCharts({ buckets }: { buckets: WeeklyBucket[] }) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <WeeklyBarChart
        title="Kg sold per week"
        subtitle="Delivered mango weight (kg)"
        buckets={buckets}
        getValue={(b) => b.kgSold}
        formatValue={(v) => `${Math.round(v)}`}
        getDetail={(b) => `${b.kgSold} kg across ${b.ordersDelivered} delivered order${b.ordersDelivered === 1 ? "" : "s"}`}
        barColor="#1F4D2B"
        hoverColor="#163A20"
        minCeiling={20}
        emptyText="No delivered orders in this period yet."
      />

      <WeeklyBarChart
        title="Earnings per week"
        subtitle="Delivered order totals (৳)"
        buckets={buckets}
        getValue={(b) => b.earnings}
        formatValue={(v) => (v >= 1000 ? `৳${(v / 1000).toFixed(v % 1000 === 0 ? 0 : 1)}k` : `৳${Math.round(v)}`)}
        getDetail={(b) => `${taka(b.earnings)} from ${b.ordersDelivered} delivered order${b.ordersDelivered === 1 ? "" : "s"}`}
        barColor="#F4A71D"
        hoverColor="#E0960F"
        minCeiling={2000}
        emptyText="Delivered earnings will chart here once orders are completed."
      />

      <WeeklyRatingsChart buckets={buckets} />

      <WeeklyBarChart
        title="Complaints per week"
        subtitle="Customer problem reports submitted"
        buckets={buckets}
        getValue={(b) => b.complaintsTotal}
        formatValue={(v) => `${Math.round(v)}`}
        getDetail={(b) =>
          b.complaintsTotal === 0
            ? "0 complaints"
            : `${b.complaintsTotal} total (${b.complaintsOpen} open · ${b.complaintsApproved} approved · ${b.complaintsRejected} rejected)`
        }
        barColor="#B42318"
        hoverColor="#8E1B12"
        minCeiling={4}
        emptyText="Zero complaints reported in this period."
      />
    </div>
  );
}