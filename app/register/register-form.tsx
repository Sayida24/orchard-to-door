"use client";

import { signIn } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState } from "react";
import { useLanguage } from "@/components/language-provider";
import { dict } from "@/lib/i18n";
import { ui } from "@/lib/ui";
import { MIN_PASSWORD } from "@/lib/validation";
import { register, type RegisterState } from "./actions";

export function RegisterForm() {
  const { locale } = useLanguage();
  const t = dict(locale).auth;
  const router = useRouter();

  // Create the account on the server, then log straight in.
  const [state, formAction, pending] = useActionState<RegisterState, FormData>(
    async (prev, formData) => {
      const result = await register(prev, formData);
      if (!result?.ok) return result;
      const login = await signIn("credentials", {
        identifier: result.phone,
        password: String(formData.get("password") ?? ""),
        redirect: false,
      });
      if (!login?.ok) return { message: "Account created. Please log in." };
      router.push("/customer"); // new accounts are always customers
      router.refresh();
      return result;
    },
    undefined,
  );

  const errors = state && !state.ok ? state.errors : undefined;
  const message = state && !state.ok ? state.message : undefined;
  const v = state && !state.ok ? state.values : undefined; // typed values after an error

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <div>
        <label htmlFor="name" className={ui.label}>
          {t.fullName}
        </label>
        <input id="name" name="name" required autoComplete="name" defaultValue={v?.name} className={ui.input} />
        {errors?.name && <p className={ui.fieldError}>{errors.name}</p>}
      </div>
      <div>
        <label htmlFor="phone" className={ui.label}>
          {t.mobileNumber}
        </label>
        <input
          id="phone"
          name="phone"
          type="tel"
          inputMode="tel"
          required
          autoComplete="tel"
          placeholder="01XXXXXXXXX"
          defaultValue={v?.phone}
          className={ui.input}
        />
        {errors?.phone && <p className={ui.fieldError}>{errors.phone}</p>}
      </div>
      <div>
        <label htmlFor="email" className={ui.label}>
<<<<<<< HEAD
          Email
=======
          {t.email}
>>>>>>> b4a6def5e7c612e690f92cd48b526e0bdb5c26df
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          defaultValue={v?.email}
          className={ui.input}
        />
        {errors?.email && <p className={ui.fieldError}>{errors.email}</p>}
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
          minLength={MIN_PASSWORD}
          autoComplete="new-password"
          className={ui.input}
        />
        <p className="mt-1 text-xs text-stone-500">
          {t.passwordRule}
        </p>
        {errors?.password && <p className={ui.fieldError}>{errors.password}</p>}
      </div>
      <div>
        <label htmlFor="confirmPassword" className={ui.label}>
          {t.confirmPassword}
        </label>
        <input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          required
          minLength={MIN_PASSWORD}
          autoComplete="new-password"
          className={ui.input}
        />
        {errors?.confirmPassword && <p className={ui.fieldError}>{errors.confirmPassword}</p>}
      </div>
      {message && (
        <p role="alert" className="text-sm text-stone-700">
          {message}{" "}
          <Link href="/login" className={ui.link}>
            {t.loginBtn}
          </Link>
        </p>
      )}
      <button type="submit" disabled={pending} className={`${ui.button} w-full`}>
        {pending ? t.creatingAccount : t.createAccountBtn}
      </button>
      <p className="text-center text-sm text-stone-600">
        {t.alreadyHaveAccount}{" "}
        <Link href="/login" className={ui.link}>
          {t.loginBtn}
        </Link>
      </p>
    </form>
  );
}
