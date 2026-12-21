import type { OrderStatus } from "@prisma/client";

/** Which statuses an admin may move an order to from its current one. */
export const ADMIN_ORDER_TRANSITIONS: Partial<
  Record<OrderStatus, OrderStatus[]>
> = {
  PAID: ["SHIPPED", "CANCELLED"],
  PLACED: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED"],
};

export const CANCELLABLE_STATUSES: OrderStatus[] = [
  "PENDING",
  "PAID",
  "PLACED",
];

/** Statuses that mean the customer really bought the items. */
export const PURCHASED_STATUSES: OrderStatus[] = [
  "PLACED",
  "PAID",
  "SHIPPED",
  "DELIVERED",
];
