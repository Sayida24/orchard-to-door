import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Role } from "@prisma/client";
import { requireUser } from "@/lib/auth";
import { ui } from "@/lib/ui";
import { PasswordForm, ProfileForm } from "./account-forms";

export const metadata: Metadata = { title: "My account · Orchiva" };

export default function AccountPage() {
  return (
    <main className="mx-auto w-full max-w-xl px-4 pb-12 pt-6">
      <h1 className="mb-5 font-display text-[32px] font-semibold tracking-tight text-ink">
        My account
      </h1>
      <Suspense fallback={<div className="h-72 animate-pulse rounded-2xl bg-line" aria-label="Loading account" />}>
        <AccountDetails />
      </Suspense>
    </main>
  );
}

async function AccountDetails() {
  const user = await requireUser([Role.CUSTOMER, Role.SELLER]);
  const roleLabel = user.role === Role.SELLER ? "Seller account" : "Customer account";
  const backHref = user.role === Role.SELLER ? "/seller" : "/customer";
  const backLabel = user.role === Role.SELLER ? "Back to seller dashboard" : "Back to orchards";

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

      <p className="text-sm">
        <Link href={backHref} className={ui.link}>
          ← {backLabel}
        </Link>
      </p>
    </div>
  );
}