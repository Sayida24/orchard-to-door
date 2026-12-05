import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import type { Prisma } from "@prisma/client";
import { ReportPhotos } from "@/components/report-photos";
import { SubmitButton } from "@/components/submit-button";
import { requireUser } from "@/lib/auth";
import { dict, fmtNum, type Locale } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
import { parseStoredAi, summaryLine } from "@/lib/inspection";
import { prisma } from "@/lib/prisma";
import { dateLabel, orderNumber, taka, timeLabel } from "@/lib/shop";
import { ui } from "@/lib/ui";
import { completeReport } from "./actions";
import { DecideForm } from "./decide-form";

const TABS: { key: "decide" | "finish" | "done"; where: Prisma.ComplaintWhereInput }[] = [
  { key: "decide", where: { status: "OPEN" } },
  { key: "finish", where: { status: "APPROVED", completedAt: null } },
  { key: "done", where: { OR: [{ status: "REJECTED" }, { status: "APPROVED", completedAt: { not: null } }] } },
];

// FR-21 / FR-25: problem reports on this seller's orders. The seller decides on each one
// (refund, new box or not approved) and then carries it out. The admin sees them all.
export default function SellerReportsPage({ searchParams }: PageProps<"/seller/reports">) {
  return (
    <main>
      <Suspense fallback={<p className="text-stone-500">Loading reports…</p>}>
        <Reports searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

function loadReports(sellerId: string, where: Prisma.ComplaintWhereInput, newestFirst: boolean) {
  return prisma.complaint.findMany({
    where: { ...where, order: { batch: { sellerId } } },
    orderBy: { createdAt: newestFirst ? "desc" : "asc" },
    take: 50,
    include: {
      customer: { select: { name: true, phone: true } },
      order: {
        select: {
          id: true,
          quantityKg: true,
          totalPrice: true,
          address: true,
          landmark: true,
          deliveredAt: true,
          deliveryArea: { select: { name: true } },
          batch: { select: { variety: { select: { name: true } }, orchard: { select: { name: true } } } },
          boxes: { where: { aiCheckedAt: { not: null } }, orderBy: { aiCheckedAt: "desc" }, take: 1, select: { aiDetections: true } },
        },
      },
    },
  });
}
type Report = Awaited<ReturnType<typeof loadReports>>[number];

async function Reports({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [user, locale, sp] = await Promise.all([requireUser(["SELLER"]), getLocale(), searchParams]);
  const t = dict(locale).sellerReports;
  await connection();
  const show = sp.show;
  const tab = TABS.find((x) => x.key === show) ?? TABS[0];
  const mine = { order: { batch: { sellerId: user.id } } };

  const [counts, reports] = await Promise.all([
    Promise.all(TABS.map((x) => prisma.complaint.count({ where: { ...x.where, ...mine } }))),
    loadReports(user.id, tab.where, tab.key === "done"),
  ]);

  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">{t.title}</h1>
      <div className="space-y-5">
        <nav className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1" aria-label="Report steps">
          {TABS.map((x, i) => (
            <Link
              key={x.key}
              href={x.key === "decide" ? "/seller/reports" : `/seller/reports?show=${x.key}`}
              aria-current={x === tab ? "page" : undefined}
              className={`whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-semibold ${
                x === tab ? "bg-stone-900 text-white" : "border border-stone-300 bg-white text-stone-700 hover:bg-stone-50"
              }`}
            >
              {t.tabs[x.key]} ({fmtNum(counts[i], locale)})
            </Link>
          ))}
        </nav>

        {reports.length === 0 ? (
          <p className={`${ui.card} text-stone-600`}>
            {tab.key === "decide" ? t.emptyDecide : tab.key === "finish" ? t.emptyFinish : t.emptyDone}
          </p>
        ) : (
          <ul className="space-y-3">
            {reports.map((r) => (
              <ReportCard key={r.id} r={r} locale={locale} />
            ))}
          </ul>
        )}
      </div>
    </>
  );
}

function ReportCard({ r, locale }: { r: Report; locale: Locale }) {
  const t = dict(locale).sellerReports;
  const o = r.order;
  const ai = parseStoredAi(o.boxes[0]?.aiDetections);
  const refund = r.resolution === "REFUND";

  return (
    <li className={`${ui.card} space-y-3`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-bold text-stone-900">{r.reason ?? (locale === "bn" ? "সমস্যা" : "Problem")}</p>
          <p className="text-sm text-stone-600">
            {locale === "bn" ? "অর্ডার #" : "Order #"}
            {orderNumber(o.id)} · {fmtNum(o.quantityKg, locale)} {locale === "bn" ? "কেজি" : "kg"} {o.batch.variety.name} ·{" "}
            {taka(o.totalPrice, locale)} · {o.batch.orchard.name}
          </p>
        </div>
        <p className="text-xs text-stone-500">
          {locale === "bn" ? "অভিযোগ" : "Reported"} {dateLabel(r.createdAt, locale)}, {timeLabel(r.createdAt, locale)}
        </p>
      </div>

      <p className="rounded-xl bg-stone-50 px-3 py-2 text-stone-800">{r.message}</p>
      <ReportPhotos urls={r.photoUrls} />

      <dl className="grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-xs text-stone-500">{t.customer}</dt>
          <dd className="text-stone-800">
            {r.customer.name} ·{" "}
            <a href={`tel:${r.customer.phone}`} className={ui.link}>
              {r.customer.phone}
            </a>
          </dd>
        </div>
        <div>
          <dt className="text-xs text-stone-500">{t.address}</dt>
          <dd className="text-stone-800">
            {o.address}
            {o.landmark ? ` (${o.landmark})` : ""}, {o.deliveryArea?.name ?? ""}
          </dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="text-xs text-stone-500">{t.aiCheck}</dt>
          <dd className="text-stone-800">
            {ai ? (
              <>
                {summaryLine(ai.summary) || (locale === "bn" ? "কোনো আম পাওয়া যায়নি" : "No mangoes found")} ·{" "}
                <a href={ai.mediaUrl} target="_blank" rel="noopener noreferrer" className={ui.link}>
                  {ai.kind === "video"
                    ? locale === "bn" ? "প্যাকিংয়ের ভিডিও দেখুন" : "watch the packing video"
                    : locale === "bn" ? "প্যাকিংয়ের ছবি দেখুন" : "see the packing photo"}
                </a>
              </>
            ) : (
              t.notChecked
            )}
          </dd>
        </div>
      </dl>

      {r.status === "OPEN" ? (
        <DecideForm id={r.id} />
      ) : r.status === "APPROVED" && !r.completedAt ? (
        <form action={completeReport} className="space-y-2 border-t border-stone-100 pt-3">
          <input type="hidden" name="complaintId" value={r.id} />
          <p className="text-sm font-semibold text-stone-900">
            {locale === "bn"
              ? `আপনি অনুমোদন করেছেন: ${refund ? `${r.customer.name.split(" ")[0]}-কে ${taka(o.totalPrice, locale)} ফেরত` : "নতুন বক্স পাঠানো"}`
              : `You approved: ${refund ? `return ${taka(o.totalPrice)} to ${r.customer.name.split(" ")[0]}` : "send a new box"}`}
            {r.adminNote ? ` · “${r.adminNote}”` : ""}
          </p>
          <SubmitButton pendingText={locale === "bn" ? "সংরক্ষণ হচ্ছে…" : "Saving…"}>
            {refund ? t.moneyReturned : t.newBoxSent}
          </SubmitButton>
        </form>
      ) : (
        <p className="border-t border-stone-100 pt-3 text-sm text-stone-700">
          {r.status === "REJECTED"
            ? `${locale === "bn" ? "অনুমোদিত নয়" : "Not approved"}${r.resolvedAt ? ` ${dateLabel(r.resolvedAt, locale)}` : ""}${r.adminNote ? `: ${r.adminNote}` : ""}`
            : `${refund ? t.moneyReturned : t.newBoxSent}${r.completedAt ? ` ${dateLabel(r.completedAt, locale)}` : ""}${r.adminNote ? ` · ${r.adminNote}` : ""}`}
        </p>
      )}
    </li>
  );
}