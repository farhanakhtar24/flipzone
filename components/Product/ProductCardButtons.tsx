"use client";
import React, { useEffect, useState } from "react";
import { Button } from "../ui/button";
import Spinner from "../ui/spinner";
import { addToCart } from "@/actions/product.action";
import { useRouter } from "nextjs-toploader/app";
import { wishlistItem } from "@/actions/wishlist.action";
import { FiHeart } from "react-icons/fi";
import { PAGE_ROUTES } from "@/routes";
import { useCartDrawer } from "@/context/CartDrawerContext";
import { useActionFeedback } from "@/hooks/use-action-feedback";

type BuyNowButtonProps = {
  productId: string;
  isInCart: boolean;
};

type WishlistingProps = {
  productId: string;
  isWishlisted: boolean;
};

const BuyNowButton = ({ productId, isInCart }: BuyNowButtonProps) => {
  const router = useRouter();
  const report = useActionFeedback();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    // Already in the cart: go straight there instead of adding a second one
    if (
      isInCart ||
      report(await addToCart({ productId }), { silentSuccess: true })
    ) {
      router.push(PAGE_ROUTES.CART);
    }
    setLoading(false);
  };

  return (
    <Button
      className="w-full"
      size="lg"
      disabled={loading}
      onClick={handleSubmit}
    >
      {loading ? (
        <span className="h-5 w-5">
          <Spinner className="text-primary-foreground" />
        </span>
      ) : (
        "Buy now"
      )}
    </Button>
  );
};

const AddToCartButton = ({ productId }: { productId: string }) => {
  const { setOpen } = useCartDrawer();
  const report = useActionFeedback();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    // The drawer is the confirmation; a toast would cover its checkout button
    if (report(await addToCart({ productId }), { silentSuccess: true })) {
      setOpen(true);
    }
    setLoading(false);
  };

  return (
    <Button
      variant="outline"
      size="lg"
      className="w-full px-2"
      disabled={loading}
      onClick={handleSubmit}
    >
      {loading ? (
        <span className="h-5 w-5">
          <Spinner className="text-foreground" />
        </span>
      ) : (
        "Add to cart"
      )}
    </Button>
  );
};

const GoToCartButton = () => {
  const { setOpen } = useCartDrawer();
  return (
    <Button
      variant="secondary"
      size="lg"
      className="w-full px-2"
      onClick={() => setOpen(true)}
    >
      View in cart
    </Button>
  );
};

const WishListButton = ({ productId, isWishlisted }: WishlistingProps) => {
  const report = useActionFeedback();
  const [saved, setSaved] = useState(isWishlisted);
  const [pending, setPending] = useState(false);

  useEffect(() => setSaved(isWishlisted), [isWishlisted]);

  const handleSubmit = async () => {
    const next = !saved;
    // Fill the heart right away, and put it back if saving fails
    setSaved(next);
    setPending(true);
    const ok = report(await wishlistItem({ productId, wishListedItem: next }), {
      silentSuccess: true,
    });
    if (!ok) setSaved(!next);
    setPending(false);
  };

  return (
    <button
      type="button"
      aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
      aria-pressed={saved}
      disabled={pending}
      className="h-full w-full cursor-pointer rounded-full border bg-background p-2 transition-all hover:bg-muted active:scale-75"
      onClick={handleSubmit}
    >
      <FiHeart
        className={`h-full w-full transition-colors ${saved ? "fill-red-500 text-red-500" : "text-muted-foreground"}`}
      />
    </button>
  );
};

export { BuyNowButton, AddToCartButton, GoToCartButton, WishListButton };
