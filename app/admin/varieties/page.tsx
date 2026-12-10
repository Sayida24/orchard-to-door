import Link from "next/link";
import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { MONTHS } from "@/lib/form";
import { prisma } from "@/lib/prisma";
import { dateLabel } from "@/lib/shop";
import { ui } from "@/lib/ui";

export default function VarietiesPage() {
  return (
    <main>
      <h1 className="mb-1.5 text-3xl font-bold tracking-tight sm:text-4xl">Varieties</h1>
      <p className="mb-5 text-sm text-stone-600 sm:text-base">
        Sellers add varieties when they list a batch, and customers see them in the Mango Guide. You can correct a
        variety&apos;s name.
      </p>
      <Suspense fallback={<p className="text-stone-500">Loading varieties…</p>}>
        <VarietyList />
      </Suspense>
    </main>
  );
}

const short = (m: number) => MONTHS[m - 1].slice(0, 3);

async function VarietyList() {
  await requireUser(["ADMIN"]);
  const varieties = await prisma.variety.findMany({
    orderBy: { name: "asc" },
    include: { addedBy: { select: { name: true } }, _count: { select: { batches: true } } },
  });

  if (varieties.length === 0) {
    return <p className={`${ui.card} text-stone-600`}>No varieties yet. They appear here when sellers add them.</p>;
  }

  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {varieties.map((v) => (
        <li key={v.id}>
          <Link href={`/admin/varieties/${v.id}`} className={`${ui.card} block h-full hover:border-amber-400`}>
            <div className="flex items-start justify-between gap-2">
              <p className="font-semibold">{v.name}</p>
              {v.seasonStart && v.seasonEnd && (
                <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
                  {short(v.seasonStart)}–{short(v.seasonEnd)}
                </span>
              )}
            </div>
            {v.taste && <p className="mt-1 text-sm text-stone-600">{v.taste}</p>}
            <p className="mt-2 text-xs text-stone-500">
              {v.addedBy ? `Added by ${v.addedBy.name}, ${dateLabel(v.createdAt)}` : "Sample data"} · used in{" "}
              {v._count.batches} batch{v._count.batches === 1 ? "" : "es"}
            </p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
