import { Truck } from "lucide-react";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/pricing";
import { priceFormatter } from "@/util/helper";

/** Shows how close the cart is to free shipping. */
const FreeShippingProgress = ({ subtotal }: { subtotal: number }) => {
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const percent = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  return (
    <div className="space-y-2">
      <p className="flex items-center gap-2 text-sm">
        <Truck className="h-4 w-4 shrink-0 text-primary" />
        {remaining > 0 ? (
          <span>
            Add <strong>{priceFormatter(remaining)}</strong> more for free
            shipping
          </span>
        ) : (
          <span className="font-medium">You&apos;ve got free shipping</span>
        )}
      </p>
      <div
        role="progressbar"
        aria-label="Progress to free shipping"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(percent)}
        className="h-1.5 overflow-hidden rounded-full bg-secondary"
      >
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-500 motion-reduce:transition-none"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
};

export default FreeShippingProgress;
