import { cookies } from "next/headers";
import { LANG_COOKIE, normalizeLocale, type Locale } from "@/lib/i18n";

/** Reads the user's preferred language from the cookie (call inside <Suspense>). */
export async function getLocale(): Promise<Locale> {
  const store = await cookies();
  return normalizeLocale(store.get(LANG_COOKIE)?.value);
}
