"use client";

import { useLanguage } from "./language-provider";

export function LanguageToggle() {
  const { locale, setLocale } = useLanguage();

  return (
    <div
      role="group"
      aria-label="Language"
      className="inline-flex h-8 shrink-0 items-center rounded-full border border-line bg-white p-0.5 sm:h-9"
    >
      <button
        type="button"
        onClick={() => setLocale("en")}
        aria-pressed={locale === "en"}
        className={`h-7 rounded-full px-2 text-[11px] font-bold transition-colors whitespace-nowrap sm:h-8 sm:px-2.5 sm:text-xs ${
          locale === "en" ? "bg-leaf text-white" : "text-muted hover:text-ink"
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLocale("bn")}
        aria-pressed={locale === "bn"}
        className={`h-7 rounded-full px-2 text-[11px] font-bold transition-colors whitespace-nowrap sm:h-8 sm:px-2.5 sm:text-xs ${
          locale === "bn" ? "bg-leaf text-white" : "text-muted hover:text-ink"
        }`}
      >
        <span className="sm:hidden">বাং</span>
        <span className="hidden sm:inline">বাংলা</span>
      </button>
    </div>
  );
}