"use client";

import { useLanguage } from "./language-provider";

export function LanguageToggle() {
  const { locale, setLocale } = useLanguage();

  return (
    <div
      role="group"
      aria-label="Language"
      className="inline-flex h-11 shrink-0 items-center rounded-full border border-line bg-white p-1"
    >
      <button
        type="button"
        onClick={() => setLocale("en")}
        aria-pressed={locale === "en"}
        className={`h-9 rounded-full px-2.5 text-xs font-bold transition-colors whitespace-nowrap ${
          locale === "en" ? "bg-leaf text-white" : "text-muted hover:text-ink"
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLocale("bn")}
        aria-pressed={locale === "bn"}
        className={`h-9 rounded-full px-2.5 text-xs font-bold transition-colors whitespace-nowrap ${
          locale === "bn" ? "bg-leaf text-white" : "text-muted hover:text-ink"
        }`}
      >
        বাংলা
      </button>
    </div>
  );
}
