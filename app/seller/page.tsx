import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import type { OrderStatus } from "@prisma/client";
import { Stars } from "@/components/stars";
import { requireUser } from "@/lib/auth";
import { dict, fmtNum } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
import { syncOrchardVideoWarnings } from "@/lib/orchard-videos";
import { expireUnapprovedOrders } from "@/lib/orders";
import { prisma } from "@/lib/prisma";
import { DAY_MS, dateLabel, openBatchWhere, taka, timeLabel } from "@/lib/shop";
import { ui } from "@/lib/ui";

export default function SellerHome() {
  return (
    <main>
      <Suspense fallback={<p className="text-stone-500">Loading your dashboard…</p>}>
        <Overview />
      </Suspense>
    </main>
  );
}

// The seller's to-do list: orders to pack and send, approved refunds or new boxes,
// what's on sale, and the latest notifications.
async function Overview() {
  const [user, locale] = await Promise.all([requireUser(["SELLER"]), getLocale()]);
  const t = dict(locale).seller;
  await connection();
  await expireUnapprovedOrders();
  const videoWarnings = await syncOrchardVideoWarnings(user.id);
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * DAY_MS);
  const mine = { batch: { sellerId: user.id } };

  const [orchards, byStatus, toFinish, onSale, week, ratings, notes] = await Promise.all([
    prisma.orchard.findMany({
      where: { sellerId: user.id },
      orderBy: { name: "asc" },
      select: { id: true, name: true, isActive: true },
    }),
    prisma.order.groupBy({ by: ["status"], where: mine, _count: { _all: true } }),
    prisma.complaint.count({ where: { status: "APPROVED", completedAt: null, order: mine } }),
    prisma.batch.findMany({ where: { sellerId: user.id, ...openBatchWhere(now) }, select: { availableKg: true } }),
    prisma.order.aggregate({
      where: { ...mine, status: "DELIVERED", deliveredAt: { gte: weekAgo } },
      _count: { _all: true },
      _sum: { totalPrice: true },
    }),
    prisma.review.aggregate({ where: { orchard: { sellerId: user.id } }, _avg: { rating: true }, _count: { _all: true } }),
    prisma.notification.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 5 }),
  ]);

  const count = (s: OrderStatus) => byStatus.find((b) => b.status === s)?._count._all ?? 0;
  const kgOnSale = Math.floor(onSale.reduce((n, b) => n + b.availableKg, 0));
  const paused = orchards.filter((o) => !o.isActive);

  const cards = [
    {
      href: "/seller/orders",
      title: t.toApprove,
      value: count("PLACED"),
      note: t.within24h,
      alert: count("PLACED") > 0,
    },
    { href: "/seller/orders?show=approved", title: t.toPack, value: count("APPROVED"), note: t.approvedOrders, alert: false },
    { href: "/seller/orders?show=packed", title: t.toDispatch, value: count("PACKED"), note: t.packedNotSent, alert: false },
    { href: "/seller/orders?show=dispatched", title: t.onTheWay, value: count("DISPATCHED"), note: t.withCustomersSoon, alert: false },
    {
      href: "/seller/orders",
      title: t.refundsAndBoxes,
      value: toFinish,
      note: toFinish ? t.approvedToDo : t.nothingToDo,
      alert: toFinish > 0,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            {t.hi} {user.name.split(" ")[0]}
          </h1>
          <p className="text-sm text-stone-600 sm:text-base">{orchards.map((o) => o.name).join(" · ") || t.noOrchardYet}</p>
        </div>
        <Link href="/seller/sales" className={`${ui.link} inline-block text-sm font-semibold sm:text-base`}>
          {t.viewSalesCharts}
        </Link>
      </div>

      {orchards.length === 0 && (
        <div className={`${ui.card} space-y-3`}>
          <p className="font-semibold">{t.welcomeTitle}</p>
          <p className="text-sm text-stone-600">{t.welcomeSub}</p>
          <Link href="/seller/orchards/new" className={ui.button}>
            {t.createOrchard}
          </Link>
        </div>
      )}
      {paused.map((o) => (
        <p key={o.id} role="status" className="rounded-2xl border border-stone-400 bg-stone-100 px-4 py-3 text-sm font-semibold text-stone-800">
          {locale === "bn"
            ? `একজন অ্যাডমিন ${o.name} সাময়িকভাবে বন্ধ রেখেছেন। পুনরায় চালু না হওয়া পর্যন্ত ক্রেতারা অর্ডার করতে পারবেন না, তবে চলমান অর্ডারগুলো এগিয়ে যাবে।`
            : `An admin paused ${o.name}. Customers can't order from it until it's resumed. Orders already placed carry on.`}
        </p>
      ))}
      {videoWarnings.map((w) => (
        <div
          key={w.orchardId}
          role="status"
          className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950"
        >
          <span>
            {locale === "bn" ? (
              <>
                <strong>{w.orchardName}</strong>-এ {fmtNum(w.count, locale)}টি ভিডিও আছে এবং সবচেয়ে পুরনোটি ১ মাসের বেশি পুরনো। সুযোগ পেলে পুরনো ভিডিও মুছে ফেলুন।
              </>
            ) : (
              <>
                <strong>{w.orchardName}</strong> has {w.count} videos and the oldest is over 1 month old. Please remove old
                videos when you can (you can still upload new ones).
              </>
            )}
          </span>
          <Link href={`/seller/media?orchard=${w.orchardId}`} className="font-semibold underline underline-offset-2">
            {locale === "bn" ? "ভিডিও পরিচালনা →" : "Manage videos →"}
          </Link>
        </div>
      ))}

      <ul className="grid grid-cols-2 gap-4 lg:grid-cols-5 lg:gap-5">
        {cards.map((c) => (
          <li key={c.title}>
            <Link
              href={c.href}
              className={`${ui.card} block h-full p-6 hover:border-amber-400 sm:p-7 ${c.alert ? "border-red-300 bg-red-50" : ""}`}
            >
              <p className="text-sm font-medium text-stone-600 sm:text-base">{c.title}</p>
              <p className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">{fmtNum(c.value, locale)}</p>
              <p className={`mt-1.5 text-xs sm:text-sm ${c.alert ? "font-semibold text-red-800" : "text-stone-500"}`}>{c.note}</p>
            </Link>
          </li>
        ))}
      </ul>

      <div className="grid gap-4 sm:grid-cols-3 lg:gap-5">
        <Link href="/seller/batches" className="rounded-2xl border border-stone-200 bg-stone-50 p-6 hover:border-amber-400 sm:p-7">
          <p className="text-sm font-medium text-stone-600">{t.onSaleNow}</p>
          <p className="mt-2 text-2xl font-bold text-stone-900 sm:text-3xl">
            {fmtNum(kgOnSale, locale)} {locale === "bn" ? "কেজি" : "kg"}
          </p>
          <p className="mt-1 text-sm text-stone-500">
            {locale === "bn"
              ? `${fmtNum(onSale.length, locale)} ${t.batches}`
              : `in ${onSale.length} batch${onSale.length === 1 ? "" : "es"}`}
          </p>
        </Link>
        <div className="rounded-2xl border border-stone-200 bg-stone-50 p-6 sm:p-7">
          <p className="text-sm font-medium text-stone-600">{t.deliveredLast7}</p>
          <p className="mt-2 text-2xl font-bold text-stone-900 sm:text-3xl">{taka(week._sum.totalPrice ?? 0, locale)}</p>
          <p className="mt-1 text-sm text-stone-500">
            {locale === "bn"
              ? `${fmtNum(week._count._all, locale)} ${week._count._all === 1 ? t.orderCod : t.ordersCod}`
              : `${week._count._all} order${week._count._all === 1 ? "" : "s"}, cash on delivery`}
          </p>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-stone-50 p-6 sm:p-7">
          <p className="text-sm font-medium text-stone-600">{t.customerRating}</p>
          {ratings._avg.rating !== null ? (
            <>
              <p className="mt-2 flex items-center gap-2.5 text-2xl font-bold text-stone-900 sm:text-3xl">
                {fmtNum(ratings._avg.rating.toFixed(1), locale)} <Stars rating={ratings._avg.rating} size="h-5 w-5" />
              </p>
              <p className="mt-1 text-sm text-stone-500">
                {locale === "bn"
                  ? `${fmtNum(ratings._count._all, locale)}টি রিভিউ`
                  : `${ratings._count._all} review${ratings._count._all === 1 ? "" : "s"}`}
              </p>
            </>
          ) : (
            <p className="mt-2 text-base text-stone-600">{t.noReviewsYet}</p>
          )}
        </div>
      </div>

      <section aria-labelledby="latest" className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 id="latest" className="text-lg font-bold sm:text-xl">
            {t.latestNotifications}
          </h2>
          <Link href="/notifications" className={`${ui.link} text-sm sm:text-base`}>
            {t.seeAll}
          </Link>
        </div>
        {notes.length === 0 ? (
          <p className="text-base text-stone-600">{t.noNotesYet}</p>
        ) : (
          <ul className="divide-y divide-stone-100 rounded-2xl border border-stone-200 bg-white shadow-sm">
            {notes.map((n) => (
              <li key={n.id} className="px-5 py-4 sm:px-6">
                <p className={`text-sm sm:text-base ${n.isRead ? "text-stone-700" : "font-semibold text-stone-900"}`}>{n.message}</p>
                <p className="mt-1 text-xs text-stone-500 sm:text-sm">
                  {dateLabel(n.createdAt, locale)}, {timeLabel(n.createdAt, locale)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}