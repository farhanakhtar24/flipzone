"use client";
import { moveToCart } from "@/actions/cart.action";
import { removeWishlistItem } from "@/actions/wishlist.action";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useCartDrawer } from "@/context/CartDrawerContext";
import { useActionFeedback } from "@/hooks/use-action-feedback";
import { IWishlistItemWithProduct } from "@/interfaces/actionInterface";
import { originalPriceGetter, priceFormatter } from "@/util/helper";
import { X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React, { useState } from "react";

type WishlistItemCardProps = {
  item: IWishlistItemWithProduct;
};

const WishlistItemCard = ({ item }: WishlistItemCardProps) => {
  const report = useActionFeedback();
  const { setOpen } = useCartDrawer();
  const [pending, setPending] = useState(false);

  const { id, thumbnail, title, price, stock } = item.product;
  const discount = item.product.discountPercentage ?? 0;
  const outOfStock = stock < 1;

  const handleDelete = async () => {
    setPending(true);
    report(await removeWishlistItem({ productId: id }));
    setPending(false);
  };

  const handleMoveToCart = async () => {
    setPending(true);
    if (report(await moveToCart({ productId: id }), { silentSuccess: true })) {
      setOpen(true);
    }
    setPending(false);
  };

  return (
    <Card className="relative flex h-full w-full flex-col overflow-hidden">
      <Link
        href={`/products/${id}`}
        className="relative block aspect-[4/5] w-full bg-secondary"
      >
        <Image
          src={thumbnail}
          alt={title}
          fill
          sizes="(max-width: 1024px) 50vw, 20vw"
          className="object-cover"
        />
      </Link>
      <Button
        variant="outline"
        size="icon"
        onClick={handleDelete}
        disabled={pending}
        aria-label={`Remove ${title} from wishlist`}
        className="absolute right-2 top-2 h-8 w-8 rounded-full"
      >
        <X className="h-4 w-4" />
      </Button>
      <div className="flex flex-1 flex-col gap-2 p-3 sm:p-4">
        <Link
          href={`/products/${id}`}
          className="line-clamp-2 text-sm font-semibold hover:text-primary"
        >
          {title}
        </Link>
        <div className="mt-auto flex flex-wrap items-baseline gap-x-2">
          <span className="text-lg font-bold">{priceFormatter(price)}</span>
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
        <Button
          className="w-full px-2"
          onClick={handleMoveToCart}
          disabled={pending || outOfStock}
        >
          {outOfStock ? "Out of stock" : "Move to cart"}
        </Button>
      </div>
    </Card>
  );
};

export default WishlistItemCard;
