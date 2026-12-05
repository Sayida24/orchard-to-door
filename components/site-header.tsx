import Link from "next/link";
import { Suspense } from "react";
import { getCurrentUser } from "@/lib/auth";
import { dict } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
import { prisma } from "@/lib/prisma";
<<<<<<< HEAD
import { HeaderSearch } from "./header-search";
=======
import { LanguageToggle } from "./language-toggle";
>>>>>>> b4a6def5e7c612e690f92cd48b526e0bdb5c26df
import { SignOutButton } from "./sign-out-button";

const pill =
  "inline-flex h-11 items-center rounded-full border border-line bg-white px-3.5 text-sm font-semibold text-ink hover:border-[#CFC7B5] hover:bg-cream whitespace-nowrap sm:px-4";

// The logo renders instantly; the user menu reads the session, so it streams in.
export function SiteHeader() {
  return (
    <header className="relative z-20 w-full border-b border-line/70 bg-cream/95 backdrop-blur print:hidden">
<<<<<<< HEAD
      <div className="mx-auto flex h-[68px] w-full max-w-[1760px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-12">
        <Link href="/" className="shrink-0 font-display text-[26px] font-bold tracking-tight text-leaf">
          Orchiva
        </Link>
        <Suspense fallback={null}>
          <CustomerSearch />
        </Suspense>
        <nav aria-label="Account" className="flex shrink-0 items-center gap-2">
=======
      <div className="mx-auto flex h-[68px] w-full max-w-5xl items-center justify-between gap-2 px-4 sm:gap-3">
        <Link href="/" className="font-display text-[24px] font-bold tracking-tight text-leaf whitespace-nowrap sm:text-[26px]">
          Orchiva
        </Link>
        <nav aria-label="Account" className="flex items-center gap-1.5 sm:gap-2">
          <LanguageToggle />
>>>>>>> b4a6def5e7c612e690f92cd48b526e0bdb5c26df
          <Suspense fallback={<div className="h-11 w-24" />}>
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
      className="relative inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line bg-white text-ink hover:border-[#CFC7B5] hover:bg-cream"
    >
      <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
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
        <Link href="/login" className={pill}>
          {t.login}
        </Link>
        <Link href="/register" className="inline-flex h-11 items-center rounded-full bg-mango px-3.5 text-sm font-bold text-ink hover:bg-mango-dark whitespace-nowrap sm:px-4">
          {t.signup}
        </Link>
      </>
    );
  }

  return (
    <>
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
<<<<<<< HEAD
      <NotificationBell userId={user.id} />
      <span className="hidden text-sm text-muted xl:inline">Hi, {user.name.split(" ")[0]}</span>
=======
      {(user.role === "SELLER" || user.role === "CUSTOMER") && (
        <Link href="/account" className={pill}>
          {t.myAccount}
        </Link>
      )}
      <NotificationBell userId={user.id} label={t.notifications} />
      <span className="hidden text-sm text-muted md:inline whitespace-nowrap">
        {t.hi}, {user.name.split(" ")[0]}
      </span>
>>>>>>> b4a6def5e7c612e690f92cd48b526e0bdb5c26df
      <SignOutButton />
    </>
  );
}
