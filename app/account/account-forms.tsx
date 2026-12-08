"use client";

import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useActionState, useRef } from "react";
import { useLanguage } from "@/components/language-provider";
import { dict } from "@/lib/i18n";
import { ui } from "@/lib/ui";
import { MIN_PASSWORD } from "@/lib/validation";
import {
  changePassword,
  updateProfile,
  type PasswordState,
  type ProfileState,
} from "./actions";

export function ProfileForm({
  initialName,
  initialPhone,
  email,
  roleLabel,
}: {
  initialName: string;
  initialPhone: string;
  email: string | null;
  roleLabel: string;
}) {
  const { locale } = useLanguage();
  const t = dict(locale).account;
  const router = useRouter();

  const [state, formAction, pending] = useActionState<ProfileState, FormData>(
    async (prev, formData) => {
      const result = await updateProfile(prev, formData);
      if (result?.ok) router.refresh();
      return result;
    },
    undefined,
  );

  const errors = state && !state.ok ? state.errors : undefined;
  const currentName = state?.values?.name ?? initialName;
  const currentPhone = state?.values?.phone ?? initialPhone;

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
        <div>
          <h2 className="text-lg font-semibold text-ink">{t.profileDetails}</h2>
          <p className="text-sm text-muted">
            {roleLabel} · {email ?? t.noEmail}
          </p>
        </div>
      </div>

      <div>
        <label htmlFor="name" className={ui.label}>
          {t.fullName}
        </label>
        <input
          id="name"
          name="name"
          required
          minLength={2}
          maxLength={60}
          autoComplete="name"
          defaultValue={currentName}
          className={ui.input}
        />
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
          defaultValue={currentPhone}
          className={ui.input}
        />
        {errors?.phone && <p className={ui.fieldError}>{errors.phone}</p>}
      </div>

      {state?.ok && (
        <p role="status" className="rounded-xl bg-leaf-soft px-3.5 py-2.5 text-sm font-medium text-leaf">
          {state.message}
        </p>
      )}
      {state && !state.ok && state.message && (
        <p role="alert" className={ui.fieldError}>
          {state.message}
        </p>
      )}

      <button type="submit" disabled={pending} className={ui.button}>
        {pending ? t.saving : t.saveChanges}
      </button>
    </form>
  );
}

export function PasswordForm() {
  const { locale } = useLanguage();
  const t = dict(locale).account;
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);

  const [state, formAction, pending] = useActionState<PasswordState, FormData>(
    async (prev, formData) => {
      const result = await changePassword(prev, formData);
      if (!result?.ok) return result;

      // Keep the current browser signed in after passwordChangedAt invalidates older tokens.
      await signIn("credentials", {
        identifier: result.phone,
        password: String(formData.get("newPassword") ?? ""),
        redirect: false,
      });
      formRef.current?.reset();
      router.refresh();
      return result;
    },
    undefined,
  );

  const errors = state && !state.ok ? state.errors : undefined;

  return (
    <form ref={formRef} action={formAction} className="space-y-4" noValidate>
      <div className="border-b border-line pb-3">
        <h2 className="text-lg font-semibold text-ink">{t.changePassword}</h2>
        <p className="text-sm text-muted">{t.changePasswordSub}</p>
      </div>

      <div>
        <label htmlFor="currentPassword" className={ui.label}>
          {t.currentPassword}
        </label>
        <input
          id="currentPassword"
          name="currentPassword"
          type="password"
          required
          autoComplete="current-password"
          className={ui.input}
        />
        {errors?.currentPassword && <p className={ui.fieldError}>{errors.currentPassword}</p>}
      </div>

      <div>
        <label htmlFor="newPassword" className={ui.label}>
          {t.newPassword}
        </label>
        <input
          id="newPassword"
          name="newPassword"
          type="password"
          required
          minLength={MIN_PASSWORD}
          autoComplete="new-password"
          className={ui.input}
        />
        <p className="mt-1 text-xs text-muted">
          {t.passwordRule}
        </p>
        {errors?.newPassword && <p className={ui.fieldError}>{errors.newPassword}</p>}
      </div>

      <div>
        <label htmlFor="confirmPassword" className={ui.label}>
          {t.confirmNewPassword}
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

      {state?.ok && (
        <p role="status" className="rounded-xl bg-leaf-soft px-3.5 py-2.5 text-sm font-medium text-leaf">
          {state.message}
        </p>
      )}
      {state && !state.ok && state.message && (
        <p role="alert" className={ui.fieldError}>
          {state.message}
        </p>
      )}

      <button type="submit" disabled={pending} className={ui.button}>
        {pending ? t.updating : t.updatePassword}
      </button>
    </form>
  );
}

export function LanguageForm() {
  const { locale, setLocale } = useLanguage();
  const t = dict(locale).account;

  return (
    <div className="space-y-4">
      <div className="border-b border-line pb-3">
        <h2 className="text-lg font-semibold text-ink">{t.language}</h2>
        <p className="text-sm text-muted">{t.languageSub}</p>
      </div>

      <div className="flex flex-wrap gap-3" role="group" aria-label={t.language}>
        <button
          type="button"
          onClick={() => setLocale("en")}
          aria-pressed={locale === "en"}
          className={`inline-flex min-h-11 items-center justify-center rounded-xl px-5 py-2.5 text-sm font-semibold transition ${
            locale === "en"
              ? "bg-leaf text-white"
              : "border border-line bg-white text-ink hover:border-[#CFC7B5] hover:bg-cream"
          }`}
        >
          {t.english}
        </button>
        <button
          type="button"
          onClick={() => setLocale("bn")}
          aria-pressed={locale === "bn"}
          className={`inline-flex min-h-11 items-center justify-center rounded-xl px-5 py-2.5 text-sm font-semibold transition ${
            locale === "bn"
              ? "bg-leaf text-white"
              : "border border-line bg-white text-ink hover:border-[#CFC7B5] hover:bg-cream"
          }`}
        >
          {t.bangla}
        </button>
      </div>
    </div>
  );
}
