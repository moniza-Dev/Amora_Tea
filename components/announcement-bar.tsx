import { SITE } from "@/lib/site";
import { LeafIcon, TruckIcon } from "./icons";

export function AnnouncementBar() {
  return (
    <div className="text-xs">
      {SITE.demo && (
        <div className="bg-gold text-ink">
          <p className="mx-auto max-w-7xl px-4 py-1.5 text-center font-medium">
            Demo store for a portfolio project: no real payments and no real deliveries.
          </p>
        </div>
      )}
      <div className="bg-forest-dark text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2">
          <p className="flex items-center gap-2">
            <LeafIcon width={16} height={16} />
            <span>Flat 10% OFF on your first order, applied automatically</span>
          </p>
          <p className="hidden items-center gap-5 sm:flex">
            <span className="flex items-center gap-2"><TruckIcon width={16} height={16} />Free Shipping Above ${SITE.freeShippingAboveUSD}</span>
            <span className="flex items-center gap-2"><LeafIcon width={16} height={16} />100% Organic Teas</span>
          </p>
        </div>
      </div>
    </div>
  );
}