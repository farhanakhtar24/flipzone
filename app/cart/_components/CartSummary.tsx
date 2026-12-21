"use client";

import AddressForm from "@/components/Address/AddressForm";
import AddressSelector from "@/components/Address/AddressSelector";
import FreeShippingProgress from "@/components/Cart/FreeShippingProgress";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { IcartSummary } from "@/interfaces/actionInterface";
import { getCartTotals } from "@/lib/pricing";
import { Address } from "@prisma/client";
import { useState } from "react";
import { CheckoutButton } from "./CartButtons";

type Props = {
  cartData: IcartSummary;
  addresses: Address[];
};

const CartSummary = ({ cartData, addresses }: Props) => {
  const { items } = cartData.cart;
  const { formatted, itemCount, subtotal, shipping, totalDiscount } =
    getCartTotals(items);
  const hasStockProblem = items.some((i) => i.quantity > i.product.stock);

  const [chosenAddressId, setChosenAddressId] = useState<string>();
  const [showForm, setShowForm] = useState(false);
  // Derived rather than stored, so an address added below is picked up at once
  const selectedAddress =
    addresses.find((a) => a.id === chosenAddressId) ??
    addresses.find((a) => a.isDefault) ??
    addresses[0];
  const formOpen = showForm || addresses.length === 0;

  return (
    <Card className="h-fit w-full lg:sticky lg:top-24 lg:w-[380px] lg:shrink-0">
      <CardContent className="flex w-full flex-col p-0">
        <div className="p-6 pb-4">
          <h2 className="mb-4 text-lg font-semibold">Order summary</h2>
          <FreeShippingProgress subtotal={subtotal} />
        </div>
        <dl className="flex flex-col gap-3 px-6 pb-6 text-sm">
          <div className="flex justify-between">
            <dt>
              Price ({itemCount} {itemCount === 1 ? "item" : "items"})
            </dt>
            <dd>{formatted.totalMRP}</dd>
          </div>
          {totalDiscount > 0 && (
            <div className="flex justify-between text-emerald-700 dark:text-emerald-400">
              <dt>You save</dt>
              <dd>−{formatted.totalDiscount}</dd>
            </div>
          )}
          <div className="flex justify-between">
            <dt>Shipping</dt>
            <dd
              className={
                shipping === 0
                  ? "text-emerald-700 dark:text-emerald-400"
                  : undefined
              }
            >
              {formatted.shipping}
            </dd>
          </div>
          <Separator className="my-1" />
          <div className="flex justify-between text-lg font-semibold">
            <dt>Total</dt>
            <dd>{formatted.total}</dd>
          </div>
        </dl>
        <Separator />
        <div className="flex flex-col gap-4 p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Delivery address</h2>
            {addresses.length > 0 && (
              <button
                type="button"
                onClick={() => setShowForm((v) => !v)}
                className="text-sm font-medium text-primary underline-offset-4 hover:underline"
              >
                {showForm ? "Close" : "+ Add new"}
              </button>
            )}
          </div>
          {addresses.length > 0 && (
            <AddressSelector
              addresses={addresses}
              selectedId={selectedAddress?.id}
              onSelect={setChosenAddressId}
            />
          )}
          {formOpen && (
            <AddressForm
              onDone={
                addresses.length > 0 ? () => setShowForm(false) : undefined
              }
            />
          )}
          <CheckoutButton
            addressId={selectedAddress?.id}
            total={formatted.total}
            blockedReason={
              hasStockProblem
                ? "Fix the stock issues in your cart to continue."
                : undefined
            }
          />
        </div>
      </CardContent>
    </Card>
  );
};

export default CartSummary;
