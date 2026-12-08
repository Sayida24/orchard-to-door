import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Role } from "@prisma/client";
import { requireUser } from "@/lib/auth";
import { dict } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
import { ui } from "@/lib/ui";
import { LanguageForm, PasswordForm, ProfileForm } from "./account-forms";

export const metadata: Metadata = { title: "My account · Orchiva" };

async function AccountTitle() {
  const locale = await getLocale();
  return (
    <h1 className="mb-5 font-display text-[32px] font-semibold tracking-tight text-ink">
      {dict(locale).account.title}
    </h1>
  );
}

export default function AccountPage() {
  return (
    <main className="mx-auto w-full max-w-xl px-4 pb-12 pt-6">
      <Suspense fallback={<div className="mb-5 h-10 w-48 animate-pulse rounded-xl bg-line" />}>
        <AccountTitle />
      </Suspense>
      <Suspense fallback={<div className="h-72 animate-pulse rounded-2xl bg-line" aria-label="Loading account" />}>
        <AccountDetails />
      </Suspense>
    </main>
  );
}

async function AccountDetails() {
  const [user, locale] = await Promise.all([requireUser([Role.CUSTOMER, Role.SELLER]), getLocale()]);
  const t = dict(locale).account;
  const roleLabel = user.role === Role.SELLER ? t.sellerAccount : t.customerAccount;
  const backHref = user.role === Role.SELLER ? "/seller" : "/customer";
  const backLabel = user.role === Role.SELLER ? t.backToSeller : t.backToOrchards;

  return (
    <div className="space-y-6">
      <section className={ui.card}>
        <ProfileForm
          initialName={user.name}
          initialPhone={user.phone}
          email={user.email}
          roleLabel={roleLabel}
        />
      </section>

      <section className={ui.card}>
        <PasswordForm />
      </section>

      <section className={ui.card}>
        <LanguageForm />
      </section>

      <p className="text-sm">
        <Link href={backHref} className={ui.link}>
          ← {backLabel}
        </Link>
      </p>
    </div>
  );
}
