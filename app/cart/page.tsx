import React from "react";
import { getUserAddresses } from "@/actions/address.action";
import { getUserCart } from "@/actions/cart.action";
import EmptyState from "@/components/EmptyState";
import Wrapper from "@/components/Wrapper/Wrapper";
import { ShoppingCart } from "lucide-react";
import CartSummary from "./_components/CartSummary";
import CartItemsSection from "./_components/CartItemsSection";

export const dynamic = "force-dynamic";
export const metadata = { title: "Cart" };

const page = async () => {
  const [{ data: cartData, statusCode, message }, { data: addresses }] =
    await Promise.all([getUserCart(), getUserAddresses()]);

  // 404 only means no cart has been started yet
  if (!cartData && statusCode !== 404) {
    return (
      <Wrapper>
        <div className="py-20 text-center text-destructive dark:text-red-400">
          {message}
        </div>
      </Wrapper>
    );
  }

  return (
    <Wrapper>
      <div className="py-6 md:py-8">
        <h1 className="mb-6 text-2xl font-bold tracking-tight">Your cart</h1>
        {cartData && cartData.cart.items.length > 0 ? (
          <div className="flex w-full flex-col gap-6 lg:flex-row lg:items-start">
            <CartItemsSection cartData={cartData} />
            <CartSummary cartData={cartData} addresses={addresses ?? []} />
          </div>
        ) : (
          <EmptyState
            icon={ShoppingCart}
            title="Your cart is empty"
            description="Not sure where to start? See what's discounted today."
            actionLabel="Browse deals"
            actionHref="/products?discountPercentage=25&sortBy=discountPercentage:desc"
          />
        )}
      </div>
    </Wrapper>
  );
};

export default page;
