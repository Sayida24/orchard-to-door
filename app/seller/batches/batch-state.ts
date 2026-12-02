import type { BatchStatus } from "@prisma/client";
import { dict, type Locale } from "@/lib/i18n";

type BatchLike = { status: BatchStatus; availableKg: number; closesAt: Date | null; orchard: { isActive: boolean } };

/** What a seller's batch looks like to customers right now. Only "ended" batches can't be changed. */
export function batchState(b: BatchLike, now: Date, locale: Locale = "en") {
  const s = dict(locale).sellerBatches.states;
  if (b.status === "CLOSED" || (b.closesAt !== null && b.closesAt <= now)) {
    return { key: "ended", label: s.ended, tone: "bg-stone-200 text-stone-700" } as const;
  }
  if (b.status === "SOLD_OUT" || b.availableKg <= 0) {
    return { key: "soldout", label: s.soldout, tone: "bg-amber-100 text-amber-900" } as const;
  }
  if (!b.orchard.isActive) return { key: "paused", label: s.paused, tone: "bg-stone-800 text-white" } as const;
  return { key: "onsale", label: s.onsale, tone: "bg-green-100 text-green-900" } as const;
}