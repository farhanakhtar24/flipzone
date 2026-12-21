import { db } from "@/db";
import { sendOrderConfirmationEmail } from "@/lib/email";
import { getStripe } from "@/lib/stripe";
import { NextResponse } from "next/server";
import type Stripe from "stripe";

/**
 * Stripe webhook receiver. Must read the raw body for signature
 * verification — Next.js App Router gives us the raw stream via
 * `request.text()` as long as we don't parse JSON first.
 */
export const POST = async (request: Request) => {
  const stripe = getStripe();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!stripe || !webhookSecret) {
    return NextResponse.json(
      { error: "Stripe is not configured." },
      { status: 503 },
    );
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing signature." }, { status: 400 });
  }

  const payload = await request.text();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(payload, signature, webhookSecret);
  } catch (error) {
    console.error("Stripe webhook signature verification failed:", error);
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed":
      case "checkout.session.async_payment_succeeded": {
        const checkoutSession = event.data.object as Stripe.Checkout.Session;
        await handleCheckoutCompleted(checkoutSession);
        break;
      }
      case "checkout.session.expired":
      case "checkout.session.async_payment_failed": {
        const checkoutSession = event.data.object as Stripe.Checkout.Session;
        await handleCheckoutExpired(checkoutSession);
        break;
      }
      default:
        break;
    }
  } catch (error) {
    console.error(`Error handling Stripe event ${event.type}:`, error);
    return NextResponse.json(
      { error: "Webhook handler failed." },
      { status: 500 },
    );
  }

  return NextResponse.json({ received: true });
};

const handleCheckoutCompleted = async (
  checkoutSession: Stripe.Checkout.Session,
) => {
  const orderId = checkoutSession.metadata?.orderId;
  if (!orderId) return;

  // Bank-style payment methods complete checkout before the money arrives;
  // Stripe follows up with async_payment_succeeded or async_payment_failed.
  if (checkoutSession.payment_status === "unpaid") return;

  // Idempotency: only act on PENDING orders so retries are no-ops.
  const order = await db.order.findFirst({
    where: { id: orderId, status: "PENDING" },
    include: { items: true, user: { select: { email: true } } },
  });
  if (!order) return;

  const paymentIntentId =
    typeof checkoutSession.payment_intent === "string"
      ? checkoutSession.payment_intent
      : checkoutSession.payment_intent?.id;

  const fulfilled = await db.$transaction(async (tx) => {
    // Re-check PENDING inside the transaction: Stripe can deliver the same
    // event twice at once, and only one delivery may take the stock.
    const { count } = await tx.order.updateMany({
      where: { id: order.id, status: "PENDING" },
      data: {
        status: "PAID",
        stripePaymentIntentId: paymentIntentId,
      },
    });
    if (count === 0) return false;

    for (const item of order.items) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.quantity } },
      });
    }

    const cart = await tx.cart.findUnique({ where: { userId: order.userId } });
    if (cart) {
      // Remove only what was bought; anything added to the cart while the
      // customer was paying stays there.
      for (const item of order.items) {
        const where = { cartId: cart.id, productId: item.productId };
        await tx.cartItem.deleteMany({
          where: { ...where, quantity: { lte: item.quantity } },
        });
        await tx.cartItem.updateMany({
          where: { ...where, quantity: { gt: item.quantity } },
          data: { quantity: { decrement: item.quantity } },
        });
      }
      const remaining = await tx.cartItem.count({ where: { cartId: cart.id } });
      if (remaining === 0) await tx.cart.delete({ where: { id: cart.id } });
    }
    return true;
  });

  if (fulfilled && order.user.email) {
    await sendOrderConfirmationEmail({
      to: order.user.email,
      orderId: order.id,
      total: order.total,
      items: order.items.map((item) => ({
        title: item.title,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
      })),
    });
  }
};

const handleCheckoutExpired = async (
  checkoutSession: Stripe.Checkout.Session,
) => {
  const orderId = checkoutSession.metadata?.orderId;
  if (!orderId) return;

  // Abandoned checkout — cancel the pending order so it doesn't clutter
  // the user's history. Paid orders are never touched here.
  await db.order.updateMany({
    where: { id: orderId, status: "PENDING" },
    data: { status: "CANCELLED" },
  });
};
