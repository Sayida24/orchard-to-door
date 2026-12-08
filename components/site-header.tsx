import Link from "next/link";
import { Suspense } from "react";
import { getCurrentUser } from "@/lib/auth";
import { dict } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
import { prisma } from "@/lib/prisma";
import { HeaderSearch } from "./header-search";
import { LanguageToggle } from "./language-toggle";
import { ProfileMenu } from "./profile-menu";

const pill =
  "inline-flex h-9 items-center rounded-full border border-line bg-white px-2.5 text-xs font-semibold text-ink hover:border-[#CFC7B5] hover:bg-cream whitespace-nowrap sm:h-10 sm:px-4 sm:text-sm";

// The logo renders instantly; the user menu reads the session, so it streams in.
export function SiteHeader() {
  return (
    <header className="relative z-20 w-full border-b border-line/70 bg-cream/95 backdrop-blur print:hidden">
      <div className="mx-auto flex h-[64px] w-full max-w-[1760px] items-center justify-between gap-2 px-3 sm:h-[68px] sm:gap-3 sm:px-6 lg:px-12">
        <Link href="/" className="shrink-0 whitespace-nowrap font-display text-[21px] font-bold tracking-tight text-leaf sm:text-[26px]">
          Orchiva
        </Link>
        <Suspense fallback={null}>
          <CustomerSearch />
        </Suspense>
        <nav aria-label="Account" className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <Suspense fallback={<div className="h-9 w-28 sm:h-10 sm:w-32" />}>
            <UserMenu />
          </Suspense>
        </nav>
      </div>
    </header>
  );
}

// Customers and visitors get the search bar next to the logo (on laptops and up; on phones
// it stays on the orchards page, where there is room). Sellers and admins don't.
async function CustomerSearch() {
  const user = await getCurrentUser();
  if (user && user.role !== "CUSTOMER") return null;
  return <HeaderSearch loggedIn={Boolean(user)} />;
}

// FR-12 / FR-18: unread notifications for any logged-in user.
async function NotificationBell({ userId, label }: { userId: string; label: string }) {
  const unread = await prisma.notification.count({ where: { userId, isRead: false } });
  return (
    <Link
      href="/notifications"
      aria-label={unread ? `${label}, ${unread}` : label}
      className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line bg-white text-ink hover:border-[#CFC7B5] hover:bg-cream sm:h-10 sm:w-10"
    >
      <svg aria-hidden="true" className="h-4 w-4 sm:h-5 sm:w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
        <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
      </svg>
      {unread > 0 && (
        <span className="absolute -right-1 -top-1 min-w-[18px] rounded-full bg-[#B42318] px-1 text-center text-[11px] font-bold leading-[18px] text-white">
          {unread > 9 ? "9+" : unread}
        </span>
      )}
    </Link>
  );
}

async function UserMenu() {
  const [user, locale] = await Promise.all([getCurrentUser(), getLocale()]);
  const t = dict(locale).nav;

  if (!user) {
    return (
      <>
        <LanguageToggle />
        <Link href="/login" className={pill}>
          {t.login}
        </Link>
        <Link href="/register" className="inline-flex h-9 items-center rounded-full bg-mango px-3 text-xs font-bold text-ink hover:bg-mango-dark whitespace-nowrap sm:h-10 sm:px-4 sm:text-sm">
          {t.signup}
        </Link>
      </>
    );
  }

  return (
    <>
      {user.role !== "CUSTOMER" && <LanguageToggle />}
      {user.role === "ADMIN" && (
        <Link href="/admin" className={pill}>
          {t.admin}
        </Link>
      )}
      {user.role === "SELLER" && (
        <Link href="/seller" className={pill}>
          {t.seller}
        </Link>
      )}
      {user.role === "CUSTOMER" && (
        <>
          {/* On phones the logo already leads customers to the orchards */}
          <Link href="/customer" className={`${pill} hidden sm:inline-flex`}>
            {t.orchards}
          </Link>
          <Link href="/customer/orders" className={pill}>
            {t.myOrders}
          </Link>
        </>
      )}
      <NotificationBell userId={user.id} label={t.notifications} />
      {/* Only on wide screens, to leave room for the search bar */}
      <span className="hidden whitespace-nowrap text-sm text-muted xl:inline">
        {t.hi}, {user.name.split(" ")[0]}
      </span>
      <ProfileMenu
        name={user.name}
        canViewProfile={user.role === "SELLER" || user.role === "CUSTOMER"}
      />
    </>
  );
}
