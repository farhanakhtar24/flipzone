import React from "react";
import { Card } from "@/components/ui/card";
import { IcartSummary } from "@/interfaces/actionInterface";
import CartItem from "./CartItem";

type Props = {
  cartData: IcartSummary;
};

const CartItemsSection = ({ cartData }: Props) => (
  <Card className="flex h-fit w-full min-w-0 flex-1 flex-col divide-y">
    {cartData.cart.items.map((item) => (
      <CartItem key={item.id} item={item} />
    ))}
  </Card>
);

export default CartItemsSection;
