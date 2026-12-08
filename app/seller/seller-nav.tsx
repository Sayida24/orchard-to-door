"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/components/language-provider";
import { dict } from "@/lib/i18n";

export function SellerNav() {
  const pathname = usePathname();
  const { locale } = useLanguage();
  const t = dict(locale).sellerNav;

  const links = [
    { href: "/seller", label: t.overview },
    { href: "/seller/orchards", label: t.orchards },
    { href: "/seller/batches", label: t.batches },
    { href: "/seller/media", label: t.media },
    { href: "/seller/orders", label: t.orders },
    { href: "/seller/inspection", label: t.inspection },
    { href: "/seller/qr", label: t.qr },
    { href: "/seller/reports", label: t.reports },
    { href: "/seller/sales", label: t.sales },
  ];

  return (
    <div>
      <p className="mb-1.5 text-xs font-semibold uppercase tracking-widest text-lime-800 sm:text-[13px]">{t.roleLabel}</p>
      <nav className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <ul className="flex gap-1 border-b border-stone-200 sm:gap-2">
          {links.map((l) => {
            const active = l.href === "/seller" ? pathname === "/seller" : pathname.startsWith(l.href);
            return (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={active ? "page" : undefined}
                  className={`block whitespace-nowrap border-b-2 px-3 py-3 text-sm font-medium sm:px-4 sm:py-3.5 sm:text-[15px] ${
                    active ? "border-amber-500 text-stone-900" : "border-transparent text-stone-500 hover:text-stone-800"
                  }`}
                >
                  {l.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}