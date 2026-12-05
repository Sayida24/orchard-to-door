import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { Stars } from "@/components/stars";
import { requireUser } from "@/lib/auth";
import { expireUnapprovedOrders } from "@/lib/orders";
import { dict, fmtNum } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
import { prisma } from "@/lib/prisma";
import { buildWeeklyBuckets } from "@/lib/seller-sales";
import { DAY_MS, taka } from "@/lib/shop";
import { ui } from "@/lib/ui";
import { SalesCharts } from "./sales-charts";

export const metadata: Metadata = { title: "Sales · Seller · Orchiva" };

const WEEK_OPTIONS = [4, 8, 12] as const;

export default function SellerSalesPage({ searchParams }: PageProps<"/seller/sales">) {
  return (
    <main>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-line" aria-label="Loading sales dashboard" />}>
        <SalesDashboard searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

function salesHref(weeks: number, orchardId: string) {
  const params = new URLSearchParams();
  if (weeks !== 8) params.set("weeks", String(weeks));
  if (orchardId) params.set("orchard", orchardId);
  const qs = params.toString();
  return qs ? `/seller/sales?${qs}` : "/seller/sales";
}

async function SalesDashboard({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [user, locale, sp] = await Promise.all([requireUser(["SELLER"]), getLocale(), searchParams]);
  const t = dict(locale).sales;
  await connection();
  await expireUnapprovedOrders();

  const rawWeeks = Number(sp.weeks);
  const weeks = WEEK_OPTIONS.includes(rawWeeks as 4 | 8 | 12) ? rawWeeks : 8;

  const orchards = await prisma.orchard.findMany({
    where: { sellerId: user.id },
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  const requestedOrchard = typeof sp.orchard === "string" ? sp.orchard : "";
  const selectedOrchard = orchards.some((o) => o.id === requestedOrchard) ? requestedOrchard : "";

  const now = new Date();
  // Fetch slightly before the first bucket start so Monday-aligned Dhaka boundaries never clip edge events.
  const queryStart = new Date(now.getTime() - (weeks + 1) * 7 * DAY_MS);

  const batchScope = {
    sellerId: user.id,
    ...(selectedOrchard ? { orchardId: selectedOrchard } : {}),
  };

  const [orders, reviews, complaints] = await Promise.all([
    prisma.order.findMany({
      where: {
        batch: batchScope,
        status: { not: "CANCELLED" },
        OR: [{ deliveredAt: { gte: queryStart } }, { createdAt: { gte: queryStart } }],
      },
      select: {
        quantityKg: true,
        totalPrice: true,
        status: true,
        createdAt: true,
        deliveredAt: true,
      },
    }),
    prisma.review.findMany({
      where: {
        orchard: { sellerId: user.id, ...(selectedOrchard ? { id: selectedOrchard } : {}) },
        createdAt: { gte: queryStart },
      },
      select: { rating: true, createdAt: true },
    }),
    prisma.complaint.findMany({
      where: {
        order: { batch: batchScope },
        createdAt: { gte: queryStart },
      },
      select: { status: true, createdAt: true },
    }),
  ]);

  const { buckets, totals } = buildWeeklyBuckets({
    now,
    weeks,
    orders,
    reviews,
    complaints,
    locale,
  });

  const weeksSuffix = locale === "bn" ? `${fmtNum(weeks, locale)} সপ্তাহ` : `${weeks}w`;
  const kgUnit = locale === "bn" ? "কেজি" : "kg";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">{t.title}</h1>
        <p className="text-sm text-muted">{t.sub}</p>
      </div>

      {/* Period and orchard filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Time window">
          {WEEK_OPTIONS.map((w) => {
            const active = w === weeks;
            return (
              <Link
                key={w}
                href={salesHref(w, selectedOrchard)}
                aria-current={active ? "page" : undefined}
                className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-ink text-white"
                    : "border border-line bg-white text-muted hover:text-ink"
                }`}
              >
                {t.lastWeeks(w)}
              </Link>
            );
          })}
        </div>

        {orchards.length > 1 && (
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by orchard">
            <Link
              href={salesHref(weeks, "")}
              aria-current={selectedOrchard === "" ? "page" : undefined}
              className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                selectedOrchard === ""
                  ? "bg-leaf text-white"
                  : "border border-line bg-white text-muted hover:text-ink"
              }`}
            >
              {t.allOrchards}
            </Link>
            {orchards.map((o) => {
              const active = selectedOrchard === o.id;
              return (
                <Link
                  key={o.id}
                  href={salesHref(weeks, o.id)}
                  aria-current={active ? "page" : undefined}
                  className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? "bg-leaf text-white"
                      : "border border-line bg-white text-muted hover:text-ink"
                  }`}
                >
                  {o.name}
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* Summary metrics */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className={ui.card}>
          <p className="text-xs font-medium text-muted">
            {t.kgSoldTitle} ({weeksSuffix})
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-ink">
            {fmtNum(totals.totalKgSold, locale)} {kgUnit}
          </p>
          <p className="mt-0.5 text-xs tabular-nums text-muted">
            {totals.inProgressKg > 0
              ? t.activeOrdersNote(totals.inProgressKg, totals.inProgressOrders)
              : t.deliveredOrders(totals.totalDeliveredOrders)}
          </p>
        </div>

        <div className={ui.card}>
          <p className="text-xs font-medium text-muted">
            {t.earningsTitle} ({weeksSuffix})
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-ink">{taka(totals.totalEarnings, locale)}</p>
          <p className="mt-0.5 text-xs tabular-nums text-muted">{t.fromDelivered(totals.totalDeliveredOrders)}</p>
        </div>

        <div className={ui.card}>
          <p className="text-xs font-medium text-muted">
            {t.ratingTitle} ({weeksSuffix})
          </p>
          {totals.overallRating !== null ? (
            <>
              <p className="mt-1 flex items-center gap-2 text-2xl font-bold tabular-nums text-ink">
                {fmtNum(totals.overallRating.toFixed(1), locale)} <Stars rating={totals.overallRating} />
              </p>
              <p className="mt-0.5 text-xs tabular-nums text-muted">{t.reviewsCount(totals.totalReviews)}</p>
            </>
          ) : (
            <>
              <p className="mt-1 text-2xl font-bold text-ink">—</p>
              <p className="mt-0.5 text-xs text-muted">{t.noReviewsYet}</p>
            </>
          )}
        </div>

        <div className={ui.card}>
          <p className="text-xs font-medium text-muted">
            {t.complaintsTitle} ({weeksSuffix})
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-ink">{fmtNum(totals.totalComplaints, locale)}</p>
          <p className="mt-0.5 text-xs tabular-nums text-muted">
            {totals.openComplaints > 0 ? t.stillOpen(totals.openComplaints) : t.noneOpen}
          </p>
        </div>
      </div>

      {/* 4 Weekly Charts */}
      <SalesCharts buckets={buckets} />

      {/* Weekly Breakdown Table */}
      <section className={`${ui.card} overflow-hidden p-0`}>
        <div className="border-b border-line px-5 py-3.5">
          <h2 className="text-base font-bold text-ink">{t.weeklyBreakdown}</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line bg-cream/70 text-xs text-muted">
              <tr>
                <th className="px-5 py-2.5 font-semibold">{t.colWeek}</th>
                <th className="px-4 py-2.5 text-right font-semibold">{t.colOrders}</th>
                <th className="px-4 py-2.5 text-right font-semibold">{t.colKg}</th>
                <th className="px-4 py-2.5 text-right font-semibold">{t.colEarnings}</th>
                <th className="px-4 py-2.5 text-right font-semibold">{t.colRating}</th>
                <th className="px-5 py-2.5 text-right font-semibold">{t.colComplaints}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/70 tabular-nums">
              {[...buckets].reverse().map((b) => (
                <tr key={b.weekStartMs} className="hover:bg-cream/50">
                  <td className="whitespace-nowrap px-5 py-2.5 font-medium text-ink">
                    {b.rangeLabel}
                    {b.isCurrentWeek ? ` ${t.current}` : ""}
                  </td>
                  <td className="px-4 py-2.5 text-right text-ink">{fmtNum(b.ordersDelivered, locale)}</td>
                  <td className="px-4 py-2.5 text-right text-ink">
                    {fmtNum(b.kgSold, locale)} {kgUnit}
                  </td>
                  <td className="px-4 py-2.5 text-right font-semibold text-ink">{taka(b.earnings, locale)}</td>
                  <td className="px-4 py-2.5 text-right text-ink">
                    {b.ratingAvg !== null
                      ? `${fmtNum(b.ratingAvg.toFixed(1), locale)} ★ (${fmtNum(b.ratingCount, locale)})`
                      : "—"}
                  </td>
                  <td className="px-5 py-2.5 text-right text-ink">{fmtNum(b.complaintsTotal, locale)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}