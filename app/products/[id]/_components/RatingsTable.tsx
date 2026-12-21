"use client";
import React, { useState } from "react";
import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { IproductWithCartStatus } from "@/interfaces/actionInterface";
import CustomRateReviewBox from "./CustomRateReviewBox";
import ReviewItem from "./ReviewItem";

type Props = {
  product: IproductWithCartStatus;
};

const PAGE_SIZE = 3;

const RatingsTable = ({ product }: Props) => {
  const { id, isOrdered, hasReviewed } = product;
  const reviews = product.reviews ?? [];
  const rating = product.rating ?? 0;
  const [visible, setVisible] = useState(PAGE_SIZE);

  const breakdown = [5, 4, 3, 2, 1].map((stars) => ({
    stars,
    count: reviews.filter((r) => Math.round(r.rating) === stars).length,
  }));

  return (
    <div className="flex w-full flex-col divide-y rounded-xl border">
      <div className="flex flex-col gap-6 p-5 sm:flex-row sm:items-center sm:gap-10">
        <div className="text-center">
          <p className="flex items-center justify-center gap-1.5 text-4xl font-bold">
            {rating.toFixed(1)}
            <Star className="h-7 w-7 fill-amber-400 text-amber-400" />
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
          </p>
        </div>
        {reviews.length > 0 && (
          <ul className="w-full max-w-sm space-y-1.5">
            {breakdown.map(({ stars, count }) => (
              <li
                key={stars}
                className="flex items-center gap-3 text-sm"
                aria-label={`${stars} stars: ${count}`}
              >
                <span className="w-8 shrink-0">{stars} ★</span>
                <span className="h-2 flex-1 overflow-hidden rounded-full bg-secondary">
                  <span
                    className="block h-full rounded-full bg-amber-400"
                    style={{ width: `${(count / reviews.length) * 100}%` }}
                  />
                </span>
                <span className="w-6 text-right text-muted-foreground">
                  {count}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
      {isOrdered && !hasReviewed && <CustomRateReviewBox productId={id} />}
      {reviews.length === 0 && (
        <p className="p-5 text-sm text-muted-foreground">
          No reviews yet.
          {!isOrdered && " Buy this product to write the first one."}
        </p>
      )}
      {reviews.slice(0, visible).map((review) => (
        <ReviewItem key={review.id} review={review} productId={id} />
      ))}
      {visible < reviews.length && (
        <div className="p-3 text-center">
          <Button
            variant="ghost"
            onClick={() => setVisible((v) => v + PAGE_SIZE * 2)}
          >
            Show more reviews ({reviews.length - visible})
          </Button>
        </div>
      )}
    </div>
  );
};

export default RatingsTable;
