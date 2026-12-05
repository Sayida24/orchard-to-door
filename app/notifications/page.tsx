import type { Metadata } from "next";
import { Suspense } from "react";
import { SubmitButton } from "@/components/submit-button";
import { requireUser } from "@/lib/auth";
import { dict, fmtNum } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
import { prisma } from "@/lib/prisma";
import { dateLabel, timeLabel } from "@/lib/shop";
import { ui } from "@/lib/ui";
import { markAllRead, openNotification } from "./actions";

export const metadata: Metadata = { title: "Notifications · Orchiva" };

async function NotificationsTitle() {
  const locale = await getLocale();
  return (
    <h1 className="mb-5 font-display text-[32px] font-semibold tracking-tight text-ink">
      {dict(locale).nav.notifications}
    </h1>
  );
}

// FR-12 / FR-18: on-site notifications for every role (new orders, status changes,
// problem-report decisions, reviews).
export default function NotificationsPage() {
  return (
    <main className="mx-auto w-full max-w-xl px-4 pb-12 pt-6">
      <Suspense fallback={<div className="mb-5 h-10 w-48 animate-pulse rounded-xl bg-line" />}>
        <NotificationsTitle />
      </Suspense>
      <Suspense fallback={<div className="h-48 animate-pulse rounded-3xl bg-line" aria-label="Loading notifications" />}>
        <NotificationList />
      </Suspense>
    </main>
  );
}

async function NotificationList() {
  const [user, locale] = await Promise.all([requireUser(), getLocale()]);
  const t = dict(locale).nav;
  const notes = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  const unread = notes.filter((n) => !n.isRead).length;

  if (notes.length === 0) {
    return <p className={`${ui.card} text-stone-600`}>{t.noNotifications}</p>;
  }

  return (
    <div className="space-y-3">
      {unread > 0 && (
        <form action={markAllRead} className="flex items-center justify-between gap-3">
          <p className="text-sm text-muted">
            {fmtNum(unread, locale)} {t.unread}
          </p>
          <SubmitButton pendingText={t.saving} className={ui.buttonSecondary}>
            {t.markAllRead}
          </SubmitButton>
        </form>
      )}
      <ul className="space-y-2">
        {notes.map((n) => (
          <li key={n.id}>
            <form action={openNotification}>
              <input type="hidden" name="id" value={n.id} />
              <button
                type="submit"
                className={`flex w-full items-start gap-3 rounded-[20px] border p-4 text-left hover:border-[#CFC7B5] ${
                  n.isRead ? "border-line bg-white" : "border-[#F2D9A6] bg-mango-soft"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${n.isRead ? "bg-transparent" : "bg-[#C77700]"}`}
                />
                <span className="min-w-0 flex-1">
                  <span className={`block ${n.isRead ? "text-ink/80" : "font-semibold text-ink"}`}>
                    {n.message}
                    {!n.isRead && <span className="sr-only"> (unread)</span>}
                  </span>
                  <span className="block text-xs text-muted">
                    {dateLabel(n.createdAt, locale)}, {timeLabel(n.createdAt, locale)}
                  </span>
                </span>
              </button>
            </form>
          </li>
        ))}
      </ul>
    </div>
  );
}
