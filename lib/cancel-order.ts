import { db } from "@/db";
import { ApiResponse } from "@/interfaces/actionInterface";
import { getStripe } from "@/lib/stripe";
import { Order, OrderedItem } from "@prisma/client";

type OrderWithItems = Order & { items: OrderedItem[] };

const paymentsUnavailable: ApiResponse<null> = {
  statusCode: 503,
  success: false,
  message: "Payments are unavailable right now. Please try again later.",
};

/**
 * Cancels an order for both customers and admins, keeping money and stock in
 * step: an unpaid Stripe session is closed so it can't be paid afterwards, and
 * a captured payment is refunded before the order is marked cancelled.
 *
 * Callers must have authorized the request and checked the status already.
 */
export const cancelAndRefundOrder = async (
  order: OrderWithItems,
): Promise<ApiResponse<null>> => {
  if (order.status === "PENDING" && order.stripeSessionId) {
    const stripe = getStripe();
    if (!stripe) return paymentsUnavailable;

    const checkout = await stripe.checkout.sessions.retrieve(
      order.stripeSessionId,
    );
    if (checkout.status === "complete") {
      return {
        statusCode: 409,
        success: false,
        message:
          "Your payment is being processed. Please try again in a moment.",
      };
    }
    if (checkout.status === "open") {
      await stripe.checkout.sessions.expire(order.stripeSessionId);
    }
  }

  const refundDue = order.status !== "PENDING" && !!order.stripePaymentIntentId;
  if (refundDue) {
    const stripe = getStripe();
    if (!stripe) return paymentsUnavailable;

    try {
      // The idempotency key makes double clicks and retries refund only once.
      await stripe.refunds.create(
        { payment_intent: order.stripePaymentIntentId! },
        { idempotencyKey: `refund-order-${order.id}` },
      );
    } catch (error) {
      const code = (error as { code?: string }).code;
      if (code !== "charge_already_refunded") throw error;
    }
  }

  const cancelled = await db.$transaction(async (tx) => {
    // Conditional on the status we read, so two simultaneous cancellations
    // can't both put the stock back.
    const { count } = await tx.order.updateMany({
      where: { id: order.id, status: order.status },
      data: { status: "CANCELLED" },
    });
    if (count === 0) return false;

    // Stock was only taken once the order was paid.
    if (order.status !== "PENDING") {
      for (const item of order.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { increment: item.quantity } },
        });
      }
    }
    return true;
  });

  if (!cancelled) {
    if (refundDue) {
      console.error(
        `Order ${order.id} changed status while its refund was issued; check it manually.`,
      );
    }
    return {
      statusCode: 409,
      success: false,
      message: "This order was just updated. Refresh the page and try again.",
    };
  }

  return {
    statusCode: 200,
    success: true,
    message: refundDue
      ? "Order cancelled. Your refund is on its way."
      : "Order cancelled.",
  };
};
