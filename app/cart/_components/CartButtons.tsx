"use client";
import { createCheckoutSession } from "@/actions/checkout.action";
import { Button } from "@/components/ui/button";
import Spinner from "@/components/ui/spinner";
import { useActionFeedback } from "@/hooks/use-action-feedback";
import { Lock, Minus, Plus } from "lucide-react";
import { useState } from "react";

type QuantitySelectorInputsProps = {
  stock: number;
  quantity: number;
  disabled: boolean;
  handleQuantityUpdate: (quantity: number) => void;
};

type CheckoutButtonProps = {
  addressId?: string;
  total: string;
  blockedReason?: string;
};

const CheckoutButton = ({
  addressId,
  total,
  blockedReason,
}: CheckoutButtonProps) => {
  const report = useActionFeedback();
  const [loading, setLoading] = useState(false);
  const hint =
    blockedReason ??
    (addressId ? undefined : "Add a delivery address to continue.");

  const handleCheckout = async () => {
    if (!addressId) return;
    setLoading(true);
    const res = await createCheckoutSession({ addressId });
    if (report(res, { silentSuccess: true }) && res.data) {
      window.location.href = res.data.checkoutUrl;
      return; // keep the spinner until Stripe's page takes over
    }
    setLoading(false);
  };

  return (
    <div className="space-y-2">
      <Button
        disabled={loading || !!hint}
        onClick={handleCheckout}
        className="h-12 w-full text-base"
      >
        {loading ? (
          <span className="h-5 w-5">
            <Spinner className="text-primary-foreground" />
          </span>
        ) : (
          <>
            <Lock className="mr-2 h-4 w-4" />
            Pay {total}
          </>
        )}
      </Button>
      <p className="text-center text-xs text-muted-foreground">
        {hint ?? "You'll pay securely on Stripe."}
      </p>
    </div>
  );
};

const QuantitySelectorInputs = ({
  quantity,
  handleQuantityUpdate,
  stock,
  disabled,
}: QuantitySelectorInputsProps) => (
  <div className="flex items-center rounded-lg border">
    <button
      type="button"
      aria-label="Decrease quantity"
      className="flex h-9 w-9 items-center justify-center rounded-l-lg hover:bg-muted disabled:opacity-40"
      // Removing is the trash button's job, so "−" never deletes by surprise
      disabled={disabled || quantity <= 1}
      onClick={() => handleQuantityUpdate(-1)}
    >
      <Minus className="h-4 w-4" />
    </button>
    <span
      aria-live="polite"
      className="min-w-8 text-center text-sm font-medium"
    >
      <span className="sr-only">Quantity </span>
      {quantity}
    </span>
    <button
      type="button"
      aria-label="Increase quantity"
      className="flex h-9 w-9 items-center justify-center rounded-r-lg hover:bg-muted disabled:opacity-40"
      disabled={disabled || quantity >= stock}
      onClick={() => handleQuantityUpdate(1)}
    >
      <Plus className="h-4 w-4" />
    </button>
  </div>
);

export { CheckoutButton, QuantitySelectorInputs };
