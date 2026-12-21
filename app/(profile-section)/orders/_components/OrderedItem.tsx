"use client";
import { addToCart } from "@/actions/product.action";
import { Button } from "@/components/ui/button";
import { useCartDrawer } from "@/context/CartDrawerContext";
import { useActionFeedback } from "@/hooks/use-action-feedback";
import { IorderedItemWithProduct } from "@/interfaces/actionInterface";
import { priceFormatter } from "@/util/helper";
import Image from "next/image";
import Link from "next/link";
import React, { useState } from "react";

type Props = {
  item: IorderedItemWithProduct;
};

const OrderedItem = ({ item }: Props) => {
  const { quantity, unitPrice, title, thumbnail, productId } = item;
  const { setOpen } = useCartDrawer();
  const report = useActionFeedback();
  const [adding, setAdding] = useState(false);

  const buyAgain = async () => {
    setAdding(true);
    if (report(await addToCart({ productId }), { silentSuccess: true })) {
      setOpen(true);
    }
    setAdding(false);
  };

  return (
    <div className="flex gap-4 rounded-lg border bg-card p-4">
      {thumbnail && (
        <Link
          href={`/products/${productId}`}
          className="relative h-20 w-20 shrink-0 overflow-hidden rounded-md bg-secondary"
        >
          <Image
            src={thumbnail}
            alt={title}
            fill
            sizes="80px"
            className="object-cover"
          />
        </Link>
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <Link
          href={`/products/${productId}`}
          className="line-clamp-2 font-semibold hover:text-primary"
        >
          {title}
        </Link>
        <p className="text-sm text-muted-foreground">
          {quantity} × {priceFormatter(unitPrice)}
        </p>
        <Button
          variant="outline"
          size="sm"
          className="mt-auto w-fit"
          disabled={adding}
          onClick={buyAgain}
        >
          Buy again
        </Button>
      </div>
    </div>
  );
};

export default OrderedItem;
