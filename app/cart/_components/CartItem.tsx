"use client";
import React, { useState } from "react";
import { saveForLater, updateCartItemQuantity } from "@/actions/cart.action";
import { Button } from "@/components/ui/button";
import { useActionFeedback } from "@/hooks/use-action-feedback";
import { IcartItemWithProduct } from "@/interfaces/actionInterface";
import { originalPriceGetter, priceFormatter } from "@/util/helper";
import { Heart, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { QuantitySelectorInputs } from "./CartButtons";

type Props = {
  item: IcartItemWithProduct;
};

const CartItem = ({ item }: Props) => {
  const report = useActionFeedback();
  const [pending, setPending] = useState(false);
  const { product, quantity, id: cartItemId } = item;
  const { title, thumbnail, price, stock } = product;
  const discount = product.discountPercentage ?? 0;
  const href = `/products/${product.id}`;

  const changeQuantity = async (quantityChange: number) => {
    setPending(true);
    report(await updateCartItemQuantity({ cartItemId, quantityChange }), {
      silentSuccess: true,
    });
    setPending(false);
  };

  const handleSaveForLater = async () => {
    setPending(true);
    report(await saveForLater({ cartItemId }));
    setPending(false);
  };

  return (
    <div className="flex gap-4 p-4 sm:p-6">
      <Link
        href={href}
        className="relative h-24 w-20 shrink-0 overflow-hidden rounded-lg bg-secondary sm:h-32 sm:w-28"
      >
        <Image
          src={thumbnail}
          alt={title}
          fill
          sizes="112px"
          className="object-cover"
        />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-start justify-between gap-3">
          <Link
            href={href}
            className="line-clamp-2 font-semibold hover:text-primary"
          >
            {title}
          </Link>
          <span className="shrink-0 font-bold">
            {priceFormatter(price * quantity)}
          </span>
        </div>
        <div className="flex flex-wrap items-baseline gap-x-2 text-sm">
          <span>{priceFormatter(price)}</span>
          {discount > 0 && (
            <>
              <span className="text-xs text-muted-foreground line-through">
                {priceFormatter(originalPriceGetter(price, discount))}
              </span>
              <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                {Math.round(discount)}% off
              </span>
            </>
          )}
        </div>
        {quantity > stock ? (
          <p className="text-sm font-medium text-destructive dark:text-red-400">
            {stock > 0
              ? `Only ${stock} left. Lower the quantity to check out.`
              : "Out of stock. Save it for later to check out."}
          </p>
        ) : stock <= 5 ? (
          <p className="text-sm font-medium text-amber-700 dark:text-amber-400">
            Only {stock} left
          </p>
        ) : null}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-1">
          <QuantitySelectorInputs
            quantity={quantity}
            stock={stock}
            disabled={pending}
            handleQuantityUpdate={changeQuantity}
          />
          <div className="-mr-2 flex items-center">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleSaveForLater}
              disabled={pending}
              className="px-2 text-muted-foreground"
            >
              <Heart className="mr-1.5 h-4 w-4" />
              Save for later
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Remove ${title}`}
              disabled={pending}
              onClick={() => changeQuantity(-quantity)}
              className="h-9 w-9 text-muted-foreground hover:text-destructive"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartItem;
