import { Suspense } from "react";
import { SellerNav } from "./seller-nav";

// Each seller page still checks the role itself via requireUser(["SELLER"]).
export default function SellerLayout({ children }: LayoutProps<"/seller">) {
  return (
    <div className="mx-auto w-full max-w-[1760px] px-4 py-6 sm:px-6 lg:px-12">
      <div className="print:hidden">
        {/* usePathname suspends on dynamic routes like /seller/batches/[id] */}
        <Suspense fallback={<div className="h-[69px] border-b border-stone-200" />}>
          <SellerNav />
        </Suspense>
      </div>
      <div className="pt-6 print:pt-0">{children}</div>
    </div>
  );
}