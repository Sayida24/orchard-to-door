import { dict, type Locale } from "@/lib/i18n";
import { DAY_MS, dhakaDayStart } from "@/lib/shop";

export type WeeklyBucket = {
  weekStartMs: number;
  label: string;
  rangeLabel: string;
  isCurrentWeek: boolean;
  ordersDelivered: number;
  kgSold: number;
  earnings: number;
  ratingAvg: number | null;
  ratingCount: number;
  complaintsTotal: number;
  complaintsOpen: number;
  complaintsApproved: number;
  complaintsRejected: number;
};

const WEEK_MS = 7 * DAY_MS;

function shortDhakaDate(d: Date, locale: Locale = "en") {
  return d.toLocaleDateString(locale === "bn" ? "bn-BD" : "en-GB", {
    timeZone: "Asia/Dhaka",
    day: "numeric",
    month: "short",
  });
}

/** Monday 00:00 in Asia/Dhaka for the week containing `d`. */
export function dhakaWeekStart(d: Date): Date {
  const dayStart = dhakaDayStart(d);
  // Shift +6h so UTC day-of-week equals Dhaka day-of-week.
  const shifted = new Date(dayStart.getTime() + 6 * 60 * 60 * 1000);
  const daysSinceMonday = (shifted.getUTCDay() + 6) % 7;
  return new Date(dayStart.getTime() - daysSinceMonday * DAY_MS);
}

export function buildWeeklyBuckets({
  now,
  weeks,
  orders,
  reviews,
  complaints,
  locale = "en",
}: {
  now: Date;
  weeks: number;
  orders: { quantityKg: number; totalPrice: number; status: string; createdAt: Date; deliveredAt: Date | null }[];
  reviews: { rating: number; createdAt: Date }[];
  complaints: { status: string; createdAt: Date }[];
  locale?: Locale;
}) {
  const currentWeekStart = dhakaWeekStart(now).getTime();
  const firstWeekStart = currentWeekStart - (weeks - 1) * WEEK_MS;
  const thisWeekText = dict(locale).sales.thisWeek;

  const buckets: WeeklyBucket[] = [];
  const byStart = new Map<number, WeeklyBucket>();

  for (let i = 0; i < weeks; i++) {
    const startMs = firstWeekStart + i * WEEK_MS;
    const startDate = new Date(startMs);
    const endDate = new Date(startMs + WEEK_MS - 1);
    const isCurrentWeek = i === weeks - 1;
    const bucket: WeeklyBucket = {
      weekStartMs: startMs,
      label: isCurrentWeek ? thisWeekText : shortDhakaDate(startDate, locale),
      rangeLabel: `${shortDhakaDate(startDate, locale)} – ${shortDhakaDate(endDate, locale)}`,
      isCurrentWeek,
      ordersDelivered: 0,
      kgSold: 0,
      earnings: 0,
      ratingAvg: null,
      ratingCount: 0,
      complaintsTotal: 0,
      complaintsOpen: 0,
      complaintsApproved: 0,
      complaintsRejected: 0,
    };
    buckets.push(bucket);
    byStart.set(startMs, bucket);
  }

  const ratingSums = new Map<number, number>();
  let inProgressKg = 0;
  let inProgressOrders = 0;

  for (const o of orders) {
    if (o.status === "CANCELLED") continue;
    if (o.status !== "DELIVERED") {
      inProgressKg += o.quantityKg;
      inProgressOrders += 1;
      continue;
    }
    const when = o.deliveredAt ?? o.createdAt;
    const startMs = dhakaWeekStart(when).getTime();
    const bucket = byStart.get(startMs);
    if (!bucket) continue;
    bucket.ordersDelivered += 1;
    bucket.kgSold += o.quantityKg;
    bucket.earnings += o.totalPrice;
  }

  for (const r of reviews) {
    const startMs = dhakaWeekStart(r.createdAt).getTime();
    const bucket = byStart.get(startMs);
    if (!bucket) continue;
    bucket.ratingCount += 1;
    ratingSums.set(startMs, (ratingSums.get(startMs) ?? 0) + r.rating);
  }

  for (const bucket of buckets) {
    if (bucket.ratingCount > 0) {
      const sum = ratingSums.get(bucket.weekStartMs) ?? 0;
      bucket.ratingAvg = Number((sum / bucket.ratingCount).toFixed(2));
    }
  }

  for (const c of complaints) {
    const startMs = dhakaWeekStart(c.createdAt).getTime();
    const bucket = byStart.get(startMs);
    if (!bucket) continue;
    bucket.complaintsTotal += 1;
    if (c.status === "OPEN") bucket.complaintsOpen += 1;
    else if (c.status === "APPROVED") bucket.complaintsApproved += 1;
    else if (c.status === "REJECTED") bucket.complaintsRejected += 1;
  }

  const totalKgSold = buckets.reduce((s, b) => s + b.kgSold, 0);
  const totalEarnings = buckets.reduce((s, b) => s + b.earnings, 0);
  const totalDeliveredOrders = buckets.reduce((s, b) => s + b.ordersDelivered, 0);
  const totalReviews = buckets.reduce((s, b) => s + b.ratingCount, 0);
  const totalRatingSum = Array.from(ratingSums.values()).reduce((s, v) => s + v, 0);
  const overallRating = totalReviews > 0 ? totalRatingSum / totalReviews : null;
  const totalComplaints = buckets.reduce((s, b) => s + b.complaintsTotal, 0);
  const openComplaints = buckets.reduce((s, b) => s + b.complaintsOpen, 0);

  return {
    firstWeekDate: new Date(firstWeekStart),
    buckets,
    totals: {
      totalKgSold,
      totalEarnings,
      totalDeliveredOrders,
      inProgressKg,
      inProgressOrders,
      overallRating,
      totalReviews,
      totalComplaints,
      openComplaints,
    },
  };
}