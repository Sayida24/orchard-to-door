"use client";

import { useLanguage } from "./language-provider";

export function LanguageToggle() {
  const { locale, setLocale } = useLanguage();
  const isEn = locale === "en";

  return (
    <button
      type="button"
      onClick={() => setLocale(isEn ? "bn" : "en")}
      aria-label={isEn ? "Switch language to Bangla" : "Switch language to English"}
      title={isEn ? "Switch to বাংলা" : "Switch to English"}
      className="inline-flex h-9 shrink-0 items-center justify-center gap-1 rounded-full border border-line bg-white px-2.5 text-xs font-bold text-ink transition-colors hover:border-[#CFC7B5] hover:bg-cream whitespace-nowrap sm:h-10 sm:px-3"
    >
      <svg
        aria-hidden="true"
        className="h-3.5 w-3.5 text-leaf sm:h-4 sm:w-4"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="10" />
        <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
        <path d="M2 12h20" />
      </svg>
      <span>{isEn ? "বাংলা" : "EN"}</span>
    </button>
  );
}
