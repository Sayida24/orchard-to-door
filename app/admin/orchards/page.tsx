import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { Photo } from "@/components/photo";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NO_QUALITY_DATA, orchardQuality } from "@/lib/quality";
import { ui } from "@/lib/ui";

export default function OrchardsPage() {
  return (
    <main>
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Orchards</h1>
      <p className="mb-5 text-sm text-stone-600 sm:text-base">
        Sellers create their own orchards after you give them an account (Users → Add seller). You can pause an orchard
        or fix its details.
      </p>
      <Suspense fallback={<p className="text-stone-500">Loading orchards…</p>}>
        <OrchardList />
      </Suspense>
    </main>
  );
}

async function OrchardList() {
  await requireUser(["ADMIN"]);
  await connection();
  const [orchards, quality] = await Promise.all([
    prisma.orchard.findMany({
      orderBy: { name: "asc" },
      include: { seller: { select: { name: true } }, _count: { select: { batches: true } } },
    }),
    orchardQuality(new Date()),
  ]);

  if (orchards.length === 0) {
    return (
      <p className={`${ui.card} text-stone-600`}>
        No orchards yet. They appear here when sellers create them.
      </p>
    );
  }

  // Orchards that need attention first, then the rest by name.
  const rows = orchards
    .map((o) => ({ ...o, q: quality.get(o.id) ?? NO_QUALITY_DATA }))
    .sort((a, b) => Number(b.q.flagged) - Number(a.q.flagged));

  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {rows.map((o) => (
        <li key={o.id}>
          <Link
            href={`/admin/orchards/${o.id}`}
            className={`${ui.card} block h-full space-y-1.5 overflow-hidden hover:border-amber-400 ${o.q.flagged ? "border-red-300" : ""}`}
          >
            <div className="-mx-5 -mt-5 mb-4 aspect-[4/3] overflow-hidden bg-stone-200">
              {o.photoUrls[0] ? (
                <Photo src={o.photoUrls[0]} alt="" className="h-full w-full object-cover" />
              ) : (
                <p className="flex h-full items-center justify-center text-sm text-stone-600">No photo</p>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-lg font-semibold">{o.name}</p>
              {!o.isActive && <span className="rounded-full bg-stone-800 px-2 py-0.5 text-xs font-bold text-white">Paused</span>}
              {o.q.flagged && (
                <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-bold text-red-800">Needs attention</span>
              )}
            </div>
            <p className="text-sm text-stone-600">{o.location}</p>
            <p className="text-sm text-stone-500">
              Seller: {o.seller.name} · {o._count.batches} batch{o._count.batches === 1 ? "" : "es"}
            </p>
            <p className="pt-1 text-sm text-stone-800">
              {o.q.rating !== null ? `★ ${o.q.rating.toFixed(1)} (${o.q.reviews})` : "No reviews yet"}
              {" · "}
              {o.q.open + o.q.approved + o.q.rejected === 0
                ? "no problem reports"
                : `Reports: ${o.q.open} open, ${o.q.approved} approved, ${o.q.rejected} not approved`}
            </p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
