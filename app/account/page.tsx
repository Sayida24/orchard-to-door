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
    <h1 className="mb-6 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
      {dict(locale).account.title}
    </h1>
  );
}

export default function AccountPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 pb-16 pt-8 sm:px-6">
      <Suspense fallback={<div className="mb-6 h-10 w-48 animate-pulse rounded-xl bg-line" />}>
        <AccountTitle />
      </Suspense>
      <Suspense fallback={<div className="h-80 animate-pulse rounded-2xl bg-line" aria-label="Loading account" />}>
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
    <div className="space-y-7">
      <section className={`${ui.card} sm:p-7`}>
        <ProfileForm
          initialName={user.name}
          initialPhone={user.phone}
          email={user.email}
          roleLabel={roleLabel}
        />
      </section>

      <section className={`${ui.card} sm:p-7`}>
        <PasswordForm />
      </section>

      <section className={`${ui.card} sm:p-7`}>
        <LanguageForm />
      </section>

      <p className="text-base">
        <Link href={backHref} className={ui.link}>
          ← {backLabel}
        </Link>
      </p>
    </div>
  );
}