import React from "react";
import { IWishlistSummary } from "@/interfaces/actionInterface";
import WishlistItemCard from "./WishlistItemCard";
import { Heart } from "lucide-react";
import EmptyState from "@/components/EmptyState";
import { PAGE_ROUTES } from "@/routes";

type WishlistItemsProps = {
  wishlist: IWishlistSummary;
};

const WishlistItems = ({ wishlist }: WishlistItemsProps) => {
  const { items } = wishlist;

  if (items.length === 0) {
    return (
      <EmptyState
        icon={Heart}
        title="Your wishlist is empty"
        description="Tap the heart on any product to save it here for later."
        actionLabel="Browse top rated"
        actionHref={PAGE_ROUTES.PRODUCTS}
      />
    );
  }

  return (
    <div className="grid w-full grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
      {items.map((item) => (
        <WishlistItemCard key={item.id} item={item} />
      ))}
    </div>
  );
};

export default WishlistItems;
