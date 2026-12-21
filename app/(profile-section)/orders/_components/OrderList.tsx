import { IOrderSummary } from "@/interfaces/actionInterface";
import React from "react";
import OrderListItem from "./OrderListItem";
import EmptyState from "@/components/EmptyState";
import { ShoppingBag } from "lucide-react";
import { PAGE_ROUTES } from "@/routes";

type Props = {
  orders: IOrderSummary[];
};

const OrderList = ({ orders }: Props) => {
  if (orders.length === 0) {
    return (
      <EmptyState
        icon={ShoppingBag}
        title="No orders yet"
        description="When you place an order, you can track it here."
        actionLabel="Start shopping"
        actionHref={PAGE_ROUTES.PRODUCTS}
      />
    );
  }

  return (
    <div className="flex w-full flex-col gap-5">
      {orders.map((order) => (
        <OrderListItem key={order.orderId} order={order} />
      ))}
    </div>
  );
};

export default OrderList;
