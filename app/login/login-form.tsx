"use client";

import { signIn, getSession } from "next-auth/react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useLanguage } from "@/components/language-provider";
import { dict } from "@/lib/i18n";
import { ui } from "@/lib/ui";

// Only allow same-site paths.
function safeCallback(raw: string | null) {
  return raw && raw.startsWith("/") && !raw.startsWith("//")
    ? raw
    : "/";
}

export function LoginForm() {
  const { locale } = useLanguage();
  const t = dict(locale).auth;

  const router = useRouter();
  const callbackUrl = safeCallback(
    useSearchParams().get("callbackUrl")
  );

  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setError(null);

    const fd = new FormData(e.currentTarget);

    const res = await signIn("credentials", {
      identifier: String(fd.get("identifier") ?? ""),
      password: String(fd.get("password") ?? ""),
      redirect: false,
    });

    if (!res?.ok) {
      setPending(false);
      setError(t.loginError);
      return;
    }

    // Get the logged-in user's role.
    const session = await getSession();
    const role = session?.user?.role;

    // Choose the correct dashboard.
    const roleDestination =
      role === "ADMIN"
        ? "/admin"
        : role === "SELLER"
          ? "/seller"
          : "/customer";

    // Respect an existing protected-page callback.
    const destination =
      callbackUrl !== "/" ? callbackUrl : roleDestination;

    router.push(destination);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label htmlFor="identifier" className={ui.label}>
          {t.phoneOrEmail}
        </label>
        <input
          id="identifier"
          name="identifier"
          required
          autoComplete="username"
          placeholder={t.phoneOrEmailPlaceholder}
          className={ui.input}
        />
      </div>

      <div>
        <label htmlFor="password" className={ui.label}>
          {t.password}
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className={ui.input}
        />
      </div>

      {error && (
        <p role="alert" className={ui.fieldError}>
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className={`${ui.button} w-full`}
      >
        {pending ? t.loggingIn : t.loginBtn}
      </button>

      <div className="text-center">
        <Link
          href="/forgot-password"
          className="inline-flex min-h-11 items-center px-2 text-sm font-medium text-stone-600 underline-offset-4 transition-colors hover:text-amber-700 hover:underline"
        >
          {t.forgotPassword}
        </Link>
      </div>

      {/* Divider, then sign-up as a quieter secondary action */}
      <div className="flex items-center gap-3 text-xs font-medium uppercase tracking-wider text-stone-400" aria-hidden="true">
        <span className="h-px flex-1 bg-stone-200" />
        {t.newToOrchiva}
        <span className="h-px flex-1 bg-stone-200" />
      </div>

      <Link href="/register" className={`${ui.buttonSecondary} w-full`}>
        {t.createAccountBtn}
      </Link>
    </form>
  );
}
