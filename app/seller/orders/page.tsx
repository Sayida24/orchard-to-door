import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import type { OrderStatus } from "@prisma/client";
import { Stars } from "@/components/stars";
import { SubmitButton } from "@/components/submit-button";
import { requireUser } from "@/lib/auth";
import { dict, fmtNum, type Locale } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
import { prisma } from "@/lib/prisma";
import { CONFIRM_FALLBACK_DAYS, DAY_MS, dateLabel, orderNumber, taka, timeLabel } from "@/lib/shop";
import { ui } from "@/lib/ui";
import { approvalHoursLeft, expireUnapprovedOrders } from "@/lib/orders";
import { approveOrder, dispatchOrder, markDelivered, packOrder } from "./actions";
import { CancelOrder } from "./cancel-order";

const TAB_KEYS: { key: "new" | "approved" | "packed" | "dispatched" | "delivered" | "cancelled"; status: OrderStatus }[] = [
  { key: "new", status: "PLACED" },
  { key: "approved", status: "APPROVED" },
  { key: "packed", status: "PACKED" },
  { key: "dispatched", status: "DISPATCHED" },
  { key: "delivered", status: "DELIVERED" },
  { key: "cancelled", status: "CANCELLED" },
];

// FR-12 / FR-19: the seller's orders, step by step. Only this seller's orders are shown,
// with the customer's contact details needed to deliver them.
export default function SellerOrdersPage({ searchParams }: PageProps<"/seller/orders">) {
  return (
    <main>
      <Suspense fallback={<p className="text-stone-500">Loading orders…</p>}>
        <Orders searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

function loadOrders(sellerId: string, status: OrderStatus) {
  return prisma.order.findMany({
    where: { batch: { sellerId }, status },
    // Work queues show the oldest first; history shows the newest first.
    orderBy: { createdAt: status === "PLACED" || status === "APPROVED" || status === "PACKED" ? "asc" : "desc" },
    take: 100,
    include: {
      customer: { select: { name: true, phone: true } },
      deliveryArea: { select: { name: true } },
      batch: { select: { variety: { select: { name: true } }, orchard: { select: { name: true } } } },
      review: { select: { rating: true, comment: true } },
      // Reports the seller still has to decide on or finish.
      complaints: { where: { OR: [{ status: "OPEN" }, { status: "APPROVED", completedAt: null }] }, select: { id: true } },
      boxes: { where: { aiCheckedAt: { not: null } }, orderBy: { aiCheckedAt: "desc" }, take: 1, select: { qrCode: true } },
    },
  });
}
type Row = Awaited<ReturnType<typeof loadOrders>>[number];

async function Orders({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [user, locale, sp] = await Promise.all([requireUser(["SELLER"]), getLocale(), searchParams]);
  const t = dict(locale).sellerOrders;
  await connection();
  await expireUnapprovedOrders(); // the 24-hour rule, checked whenever orders are looked at
  const show = sp.show;
  const tab = TAB_KEYS.find((x) => x.key === show) ?? TAB_KEYS[0];
  const now = new Date();
  const mine = { batch: { sellerId: user.id } };

  const [counts, reportsToDo, orders] = await Promise.all([
    prisma.order.groupBy({ by: ["status"], where: mine, _count: { _all: true } }),
    prisma.complaint.count({ where: { OR: [{ status: "OPEN" }, { status: "APPROVED", completedAt: null }], order: mine } }),
    loadOrders(user.id, tab.status),
  ]);
  const countOf = (s: OrderStatus) => counts.find((c) => c.status === s)?._count._all ?? 0;

  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">{t.title}</h1>
      <div className="space-y-5">
        {reportsToDo > 0 && (
          <Link
            href="/seller/reports"
            className="flex items-center justify-between gap-3 rounded-2xl border-2 border-red-300 bg-red-50 p-4 font-bold text-red-900 hover:bg-red-100"
          >
            <span>
              {locale === "bn"
                ? `${fmtNum(reportsToDo, locale)}টি অভিযোগের সিদ্ধান্ত বা নিষ্পত্তি বাকি আছে`
                : `${reportsToDo} problem report${reportsToDo === 1 ? "" : "s"} to decide or finish`}
            </span>
            <span aria-hidden="true">→</span>
          </Link>
        )}

        <nav className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1" aria-label="Order steps">
          {TAB_KEYS.map((x) => (
            <Link
              key={x.key}
              href={x.key === "new" ? "/seller/orders" : `/seller/orders?show=${x.key}`}
              aria-current={x === tab ? "page" : undefined}
              className={`whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-semibold ${
                x === tab ? "bg-stone-900 text-white" : "border border-stone-300 bg-white text-stone-700 hover:bg-stone-50"
              }`}
            >
              {t.tabs[x.key]} ({fmtNum(countOf(x.status), locale)})
            </Link>
          ))}
        </nav>

        {orders.length === 0 ? (
          <p className={`${ui.card} text-stone-600`}>{t.noOrdersHere}</p>
        ) : (
          <ul className="space-y-3">
            {orders.map((o) => (
              <OrderCard key={o.id} o={o} now={now} locale={locale} />
            ))}
          </ul>
        )}
      </div>
    </>
  );
}

function OrderCard({ o, now, locale }: { o: Row; now: Date; locale: Locale }) {
  const t = dict(locale).sellerOrders;
  const kgUnit = locale === "bn" ? "কেজি" : "kg";
  return (
    <li className={`${ui.card} space-y-3`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-bold text-stone-900">
            #{orderNumber(o.id)} · {fmtNum(o.quantityKg, locale)} {kgUnit} {o.batch.variety.name}
            {o.isGiftBox && (
              <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-900">
                {locale === "bn" ? "গিফট বক্স" : "Gift box"}
              </span>
            )}
          </p>
          <p className="text-sm text-stone-600">
            {locale === "bn" ? "অর্ডার" : "Placed"} {dateLabel(o.createdAt, locale)}, {timeLabel(o.createdAt, locale)} · {o.batch.orchard.name}
          </p>
        </div>
        <div className="text-right">
          <p className="font-bold text-stone-900">{taka(o.totalPrice, locale)}</p>
          <p className="text-xs text-stone-500">{t.cod}</p>
        </div>
      </div>

      <dl className="grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-xs text-stone-500">{t.customer}</dt>
          <dd className="text-stone-800">
            {o.customer.name} ·{" "}
            <a href={`tel:${o.customer.phone}`} className={ui.link}>
              {o.customer.phone}
            </a>
          </dd>
        </div>
        <div>
          <dt className="text-xs text-stone-500">{t.deliverTo}</dt>
          <dd className="text-stone-800">
            {o.address}
            {o.landmark ? ` (${o.landmark})` : ""}, {o.deliveryArea?.name ?? ""}, {locale === "bn" ? "ঢাকা" : "Dhaka"}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-stone-500">{t.deliverOn}</dt>
          <dd className="text-stone-800">{o.deliverySlot ?? t.anyTime}</dd>
        </div>
        <div>
          <dt className="text-xs text-stone-500">{t.bill}</dt>
          <dd className="text-stone-800">
            {fmtNum(o.quantityKg, locale)} {kgUnit} × {taka(o.pricePerKg, locale)}
            {o.isGiftBox
              ? ` + ${locale === "bn" ? "গিফট বক্স" : "gift box"} ${taka(o.giftFee, locale)}`
              : ""}{" "}
            + {locale === "bn" ? "ডেলিভারি" : "delivery"} {taka(o.deliveryFee, locale)}
          </dd>
        </div>
      </dl>

      {o.complaints.length > 0 && (
        <p className="rounded-xl bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-900">
          {locale === "bn" ? "ক্রেতা একটি সমস্যার অভিযোগ করেছেন।" : "The customer reported a problem."}{" "}
          <Link href="/seller/reports" className="underline underline-offset-2 hover:no-underline">
            {locale === "bn" ? "অভিযোগ দেখুন" : "Open reports"}
          </Link>
        </p>
      )}

      <OrderActions o={o} now={now} locale={locale} />
    </li>
  );
}

function OrderActions({ o, now, locale }: { o: Row; now: Date; locale: Locale }) {
  const t = dict(locale).sellerOrders;
  const hidden = <input type="hidden" name="orderId" value={o.id} />;
  const first = o.customer.name.split(" ")[0];
  const savingText = locale === "bn" ? "সংরক্ষণ হচ্ছে…" : "Saving…";

  switch (o.status) {
    case "PLACED": {
      const left = approvalHoursLeft(o.createdAt, now);
      return (
        <div className="space-y-2 border-t border-stone-100 pt-3">
          <p className={`text-sm font-semibold ${left <= 6 ? "text-red-800" : "text-amber-900"}`}>
            {locale === "bn"
              ? `${fmtNum(left, locale)} ঘণ্টার মধ্যে অনুমোদন করুন, নাহলে অর্ডারটি স্বয়ংক্রিয়ভাবে বাতিল হবে। ততক্ষণ ${fmtNum(o.quantityKg, locale)} কেজি আম এই ক্রেতার জন্য সংরক্ষিত আছে।`
              : `Approve within ${left} hour${left === 1 ? "" : "s"}, or it's cancelled automatically. The ${o.quantityKg} kg are held for this customer until then.`}
          </p>
          <div className="flex flex-wrap items-start gap-2">
            <form action={approveOrder}>
              {hidden}
              <SubmitButton pendingText={locale === "bn" ? "অনুমোদন হচ্ছে…" : "Approving…"}>{t.approve}</SubmitButton>
            </form>
            <CancelOrder
              orderId={o.id}
              label={t.decline}
              question={locale === "bn" ? "কেন বাতিল করছেন?" : "Why are you declining?"}
              confirm={locale === "bn" ? "অর্ডারটি বাতিল করুন" : "Decline this order"}
            />
          </div>
        </div>
      );
    }
    case "APPROVED":
      return (
        <div className="space-y-1 border-t border-stone-100 pt-3">
          <div className="flex flex-wrap items-start gap-2">
            <Link href={`/seller/inspection/${o.id}`} className={ui.buttonSecondary}>
              {t.aiCheck}
            </Link>
            {o.boxes[0]?.qrCode && (
              <Link href={`/seller/qr/${o.id}`} className={ui.buttonSecondary}>
                {t.qrLabel}
              </Link>
            )}
            <form action={packOrder}>
              {hidden}
              <SubmitButton pendingText={savingText}>{t.markPacked}</SubmitButton>
            </form>
            <CancelOrder orderId={o.id} />
          </div>
          {o.approvedAt && (
            <p className="text-xs text-stone-500">
              {locale === "bn" ? "অনুমোদিত" : "Approved"} {dateLabel(o.approvedAt, locale)}, {timeLabel(o.approvedAt, locale)}
            </p>
          )}
        </div>
      );
    case "PACKED":
      return (
        <div className="space-y-1 border-t border-stone-100 pt-3">
          <div className="flex flex-wrap items-start gap-2">
            <form action={dispatchOrder}>
              {hidden}
              <SubmitButton pendingText={savingText}>{t.markDispatched}</SubmitButton>
            </form>
            {o.boxes[0]?.qrCode && (
              <Link href={`/seller/qr/${o.id}`} className={ui.buttonSecondary}>
                {t.qrLabel}
              </Link>
            )}
          </div>
          {o.packedAt && (
            <p className="text-xs text-stone-500">
              {locale === "bn" ? "প্যাক সম্পন্ন" : "Packed"} {dateLabel(o.packedAt, locale)}, {timeLabel(o.packedAt, locale)}
            </p>
          )}
        </div>
      );
    case "DISPATCHED": {
      const overdue = o.dispatchedAt !== null && now.getTime() - o.dispatchedAt.getTime() >= CONFIRM_FALLBACK_DAYS * DAY_MS;
      return (
        <div className="space-y-2 border-t border-stone-100 pt-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-stone-700">
              {o.dispatchedAt
                ? `${locale === "bn" ? "পাঠানো হয়েছে" : "Sent"} ${dateLabel(o.dispatchedAt, locale)}, ${timeLabel(o.dispatchedAt, locale)}. `
                : ""}
              {locale === "bn"
                ? `${first} আম পাওয়ার বিষয়টি নিশ্চিত করার অপেক্ষায়।`
                : `Waiting for ${first} to confirm they got it.`}
            </p>
            {o.boxes[0]?.qrCode && (
              <Link href={`/seller/qr/${o.id}`} className={ui.buttonSecondary}>
                {t.qrLabel}
              </Link>
            )}
          </div>
          {overdue && (
            <form action={markDelivered} className="space-y-2">
              {hidden}
              <p className="text-xs text-stone-500">
                {locale === "bn"
                  ? `${fmtNum(CONFIRM_FALLBACK_DAYS, locale)} দিন পরও নিশ্চিতকরণ পাওয়া যায়নি। ডেলিভারি ও টাকা বুঝে পেয়ে থাকলে ডেলিভারি সম্পন্ন হিসেবে চিহ্নিত করুন।`
                  : `No confirmation after ${CONFIRM_FALLBACK_DAYS} days. If you delivered it and took the cash, mark it delivered.`}
              </p>
              <SubmitButton pendingText={savingText} className={ui.buttonSecondary}>
                {t.markDelivered}
              </SubmitButton>
            </form>
          )}
        </div>
      );
    }
    case "DELIVERED":
      return (
        <div className="flex flex-wrap items-center gap-2 border-t border-stone-100 pt-3 text-sm text-stone-700">
          <span>
            {locale === "bn" ? "ডেলিভারি সম্পন্ন" : "Delivered"}
            {o.deliveredAt ? ` ${dateLabel(o.deliveredAt, locale)}` : ""}
          </span>
          {o.review ? (
            <>
              <Stars rating={o.review.rating} />
              {o.review.comment && <span className="text-stone-600">&ldquo;{o.review.comment}&rdquo;</span>}
            </>
          ) : (
            <span className="text-stone-500">· {locale === "bn" ? "এখনও রিভিউ নেই" : "no review yet"}</span>
          )}
        </div>
      );
    case "CANCELLED":
      return (
        <p className="border-t border-stone-100 pt-3 text-sm text-stone-600">
          {locale === "bn" ? "বাতিল" : "Cancelled"}
          {o.cancelledAt ? ` ${dateLabel(o.cancelledAt, locale)}` : ""}
          {o.cancelReason ? `: ${o.cancelReason}` : ""}
        </p>
      );
  }
}