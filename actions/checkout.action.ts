"use server";

import { db } from "@/db";
import { ApiResponse } from "@/interfaces/actionInterface";
import {
  requireUser,
  serverErrorResponse,
  unauthorizedResponse,
} from "@/lib/auth-guard";
import { getCartTotals } from "@/lib/pricing";
import { getStripe, toStripeAmount } from "@/lib/stripe";
import { AddressIdSchema } from "@/schemas/address";
import { randomBytes } from "crypto";

export type CheckoutResult = { checkoutUrl: string };

/**
 * Creates a PENDING order from the user's cart along with a Stripe
 * Checkout Session. Stock is decremented and the cart cleared only when
 * the Stripe webhook confirms payment (`checkout.session.completed`).
 */
export const createCheckoutSession = async (
  values: unknown,
): Promise<ApiResponse<CheckoutResult>> => {
  const session = await requireUser();
  if (!session) return unauthorizedResponse();

  const stripe = getStripe();
  if (!stripe) {
    return {
      statusCode: 503,
      success: false,
      message: "Payments are not configured. Please try again later.",
    };
  }

  const validated = AddressIdSchema.safeParse(values);
  if (!validated.success) {
    return { statusCode: 400, success: false, message: "Invalid address." };
  }

  const userId = session.user.id;

  try {
    const address = await db.address.findFirst({
      where: { id: validated.data.addressId, userId },
    });
    if (!address) {
      return {
        statusCode: 404,
        success: false,
        message: "Address not found. Add a delivery address first.",
      };
    }

    const cart = await db.cart.findUnique({
      where: { userId },
      include: { items: { include: { product: true } } },
    });

    if (!cart || cart.items.length === 0) {
      return {
        statusCode: 400,
        success: false,
        message: "Your cart is empty.",
      };
    }

    for (const item of cart.items) {
      if (item.quantity > item.product.stock) {
        return {
          statusCode: 400,
          success: false,
          message: `${item.product.title} has only ${item.product.stock} left in stock. Update your cart.`,
        };
      }
    }

    // Same rules the cart page and drawer display, so the customer is charged
    // exactly what they were shown.
    const { shipping, total } = getCartTotals(cart.items);

    // The order is written with its Stripe session id already set: that column
    // is unique and MongoDB treats a missing value as a duplicate, so an order
    // saved without one would block everybody else's checkout. Both sides need
    // each other's id, hence generating the order's ObjectId here.
    const orderId = randomBytes(12).toString("hex");
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

    const checkoutSession = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: session.user.email ?? undefined,
      client_reference_id: orderId,
      metadata: { orderId, userId },
      payment_intent_data: { metadata: { orderId } },
      line_items: cart.items.map((item) => ({
        quantity: item.quantity,
        price_data: {
          currency: "usd",
          unit_amount: toStripeAmount(item.product.price),
          product_data: {
            name: item.product.title,
            images: item.product.thumbnail ? [item.product.thumbnail] : [],
          },
        },
      })),
      success_url: `${appUrl}/checkout/success?orderId=${orderId}`,
      cancel_url: `${appUrl}/cart`,
      shipping_options: [
        {
          shipping_rate_data: {
            type: "fixed_amount",
            fixed_amount: { amount: toStripeAmount(shipping), currency: "usd" },
            display_name:
              shipping === 0 ? "Free shipping" : "Standard shipping",
          },
        },
      ],
      expires_at: Math.floor(Date.now() / 1000) + 60 * 30, // 30 min minimum
    });

    if (!checkoutSession.url) {
      return {
        statusCode: 500,
        success: false,
        message: "Failed to create a payment session.",
      };
    }

    // The payment link is only handed out once the order exists, so a failure
    // here leaves an unreachable session that expires by itself.
    await db.order.create({
      data: {
        id: orderId,
        userId,
        total,
        status: "PENDING",
        stripeSessionId: checkoutSession.id,
        shippingName: address.fullName,
        shippingLine1: address.line1,
        shippingLine2: address.line2,
        shippingCity: address.city,
        shippingState: address.state,
        shippingPostalCode: address.postalCode,
        shippingCountry: address.country,
        shippingPhone: address.phone,
        items: {
          create: cart.items.map((item) => ({
            quantity: item.quantity,
            unitPrice: item.product.price,
            title: item.product.title,
            thumbnail: item.product.thumbnail,
            product: { connect: { id: item.productId } },
          })),
        },
      },
    });

    return {
      statusCode: 200,
      success: true,
      message: "Redirecting to payment.",
      data: { checkoutUrl: checkoutSession.url },
    };
  } catch (error) {
    console.error("Error creating checkout session:", error);
    return serverErrorResponse("Failed to start checkout. Please try again.");
  }
};
