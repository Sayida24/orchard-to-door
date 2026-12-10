import { Suspense } from "react";
import { AdminNav } from "./admin-nav";

// Each admin page still checks the role itself via requireUser(["ADMIN"]).
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-10">
      <p className="mb-1.5 text-xs font-semibold uppercase tracking-widest text-amber-700 sm:text-[13px]">Admin</p>
      {/* usePathname suspends on dynamic routes like /admin/orchards/[id] */}
      <Suspense fallback={<div className="h-[49px] border-b border-stone-200" />}>
        <AdminNav />
      </Suspense>
      <div className="pt-6">{children}</div>
    </div>
  );
}
