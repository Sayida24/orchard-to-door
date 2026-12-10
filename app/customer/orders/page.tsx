import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Photo } from "@/components/photo";
import { requireUser } from "@/lib/auth";
import { dict, fmtNum } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
import { expireUnapprovedOrders } from "@/lib/orders";
import { prisma } from "@/lib/prisma";
import { dateLabel, orderNumber, taka } from "@/lib/shop";
import { orderStatusDisplay } from "./status";

export const metadata: Metadata = { title: "My orders · Orchiva" };

async function OrdersHeading() {
  const locale = await getLocale();
  return (
    <h1 className="mb-6 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
      {dict(locale).orders.title}
    </h1>
  );
}

export default function MyOrdersPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 pb-16 pt-8 sm:px-6">
      <Suspense fallback={<div className="mb-6 h-10 w-48 animate-pulse rounded-xl bg-line" />}>
        <OrdersHeading />
      </Suspense>
      <Suspense fallback={<div className="h-56 animate-pulse rounded-3xl bg-line" aria-label="Loading orders" />}>
        <OrderList />
      </Suspense>
    </main>
  );
}

async function OrderList() {
  const [user, locale] = await Promise.all([requireUser(), getLocale()]);
  const t = dict(locale).orders;
  const custT = dict(locale).customer;
  await expireUnapprovedOrders(); // the 24-hour approval rule
  const orders = await prisma.order.findMany({
    where: { customerId: user.id },
    orderBy: { createdAt: "desc" },
    include: {
      batch: { select: { variety: { select: { name: true } }, orchard: { select: { name: true, photoUrls: true } } } },
    },
  });

  if (orders.length === 0) {
    return (
      <div className="space-y-4 rounded-3xl border border-dashed border-[#D6CEBC] bg-white/60 p-10 text-center">
        <p className="font-display text-2xl font-semibold text-ink">{t.emptyTitle}</p>
        <p className="text-base text-muted">{t.emptySub}</p>
        <Link href="/customer" className="inline-flex h-12 items-center rounded-2xl bg-mango px-6 font-bold text-ink hover:bg-mango-dark">
          {t.browseOrchards}
        </Link>
      </div>
    );
  }

  return (
    <ul className="space-y-4">
      {orders.map((o) => {
        const status = orderStatusDisplay(o.status, locale);
        return (
          <li key={o.id}>
            <Link
              href={`/customer/orders/${o.id}`}
              className="flex items-center gap-4 rounded-3xl border border-line bg-white p-4 transition hover:border-[#CFC7B5] hover:shadow-[0_10px_28px_rgba(27,42,31,0.07)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf sm:gap-6 sm:p-6"
            >
              <span className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-line sm:h-24 sm:w-24">
                <Photo src={o.batch.orchard.photoUrls[0] ?? "/images/orchard.png"} alt="" className="h-full w-full object-cover" />
              </span>
              <span className="min-w-0 flex-1 space-y-1">
                <span className="block text-base font-semibold text-ink sm:text-xl">
                  {fmtNum(o.quantityKg, locale)} {locale === "bn" ? "কেজি" : "kg"} {o.batch.variety.name}
                </span>
                <span className="block truncate text-sm text-muted sm:text-base">{o.batch.orchard.name}</span>
                <span className="block text-sm text-muted sm:text-base">
                  #{orderNumber(o.id)} · {dateLabel(o.createdAt, locale)}
                </span>
              </span>
              <span className="shrink-0 text-right">
                <span className={`inline-block rounded-full px-3 py-1 text-xs font-bold sm:px-3.5 sm:py-1.5 sm:text-sm ${status.tone}`}>
                  {status.label}
                </span>
                <span className="mt-2 block font-display text-lg font-bold text-ink sm:text-2xl">
                  {taka(o.totalPrice, locale)}
                </span>
              </span>
              <span className="sr-only">{custT.from}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}