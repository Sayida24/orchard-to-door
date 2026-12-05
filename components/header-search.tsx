"use client";

import Form from "next/form";
import { usePathname, useSearchParams } from "next/navigation";
import { useLanguage } from "@/components/language-provider";
import { dict } from "@/lib/i18n";

// Search bar next to the logo (laptops and up). Logged-in customers see it on every page;
// visitors only on the orchards pages ("Explore Orchiva"), not on the front page or login.
// Searches go to the orchards page; a chosen variety is kept so a search narrows the list.
export function HeaderSearch({ loggedIn }: { loggedIn: boolean }) {
  const pathname = usePathname();
  const { locale } = useLanguage();
  const t = dict(locale).customer;
  const params = useSearchParams();
  if (!loggedIn && !pathname.startsWith("/customer")) return null;
  const variety = params.get("variety") ?? "";

  return (
    <div className="mx-4 hidden min-w-0 max-w-2xl flex-1 lg:block xl:mx-8">
      <Form
        action="/customer"
        role="search"
        className="flex w-full items-center rounded-full border-2 border-leaf bg-white p-1 focus-within:ring-2 focus-within:ring-leaf/20"
      >
        <label htmlFor="header-search" className="sr-only">
          {t.searchPlaceholder}
        </label>
        <svg aria-hidden="true" className="ml-3 h-5 w-5 shrink-0 text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        <input
          id="header-search"
          name="q"
          type="search"
          defaultValue={params.get("q") ?? ""}
          placeholder={t.searchPlaceholder}
          className="min-w-0 flex-1 bg-transparent px-3 py-2 text-left text-base text-ink placeholder:text-muted focus:outline-none"
        />
        {variety && <input type="hidden" name="variety" value={variety} />}
        <button type="submit" className="shrink-0 rounded-full bg-leaf px-5 py-2 text-sm font-bold text-white hover:bg-leaf-dark">
          {t.searchBtn}
        </button>
      </Form>
    </div>
  );
}
