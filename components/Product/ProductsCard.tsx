"use client";
import React from "react";
import { Card, CardContent } from "../ui/card";
import Image from "next/image";
import {
  AddToCartButton,
  GoToCartButton,
  WishListButton,
} from "./ProductCardButtons";
import Link from "next/link";
import { originalPriceGetter, priceFormatter } from "@/util/helper";
import { Star } from "lucide-react";
import { Badge } from "../ui/badge";
import { Product } from "@prisma/client";

type Props = {
  product: Product;
  isInCart?: boolean;
  isWishlisted?: boolean;
};

const ProductsCard = ({
  product,
  isInCart = false,
  isWishlisted = false,
}: Props) => {
  const {
    thumbnail,
    title,
    price,
    rating,
    discountPercentage,
    stock,
    brand,
    id,
  } = product;

  const formattedPrice = priceFormatter(price);
  const originalPrice = originalPriceGetter(price, discountPercentage || 0);
  const outOfStock = !stock || stock < 1;
  const lowStock = !outOfStock && stock <= 5;

  return (
    <Card className="group relative flex h-full w-full flex-col overflow-hidden transition-all hover:-translate-y-0.5 hover:shadow-lg hover:ring-1 hover:ring-primary/25">
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-secondary">
        <Link
          href={`/products/${id}`}
          aria-label={title}
          className="absolute inset-0"
        >
          <Image
            src={thumbnail}
            alt={title}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </Link>
        {discountPercentage ? (
          <Badge className="absolute left-3 top-3 border-0 bg-primary font-semibold text-primary-foreground">
            -{Math.round(discountPercentage)}%
          </Badge>
        ) : null}
        <div className="absolute right-3 top-3 h-9 w-9">
          <WishListButton isWishlisted={isWishlisted} productId={id} />
        </div>
      </div>

      <CardContent className="flex flex-1 flex-col gap-1.5 p-3 pb-2 sm:p-4 sm:pb-2">
        {brand && (
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {brand}
          </p>
        )}
        <Link href={`/products/${id}`}>
          <h3 className="line-clamp-2 min-h-[2.5rem] text-sm font-semibold leading-snug hover:text-primary">
            {title}
          </h3>
        </Link>
        <div className="flex items-center gap-1 text-sm">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          <span className="font-medium">{(rating ?? 0).toFixed(1)}</span>
        </div>
        <div className="mt-auto flex flex-wrap items-baseline gap-x-2 pt-1">
          <span className="text-lg font-bold tracking-tight">
            {formattedPrice}
          </span>
          {discountPercentage ? (
            <span className="text-xs text-muted-foreground line-through">
              {priceFormatter(originalPrice)}
            </span>
          ) : null}
        </div>
        {lowStock && (
          <p className="text-xs font-medium text-amber-700 dark:text-amber-400">
            Only {stock} left
          </p>
        )}
      </CardContent>

      <div className="p-3 pt-1 sm:p-4 sm:pt-1">
        {outOfStock ? (
          <p className="py-2 text-center text-sm font-medium text-destructive dark:text-red-400">
            Out of stock
          </p>
        ) : isInCart ? (
          <GoToCartButton />
        ) : (
          <AddToCartButton productId={id} />
        )}
      </div>
    </Card>
  );
};

export default ProductsCard;
