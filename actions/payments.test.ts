import { beforeEach, describe, expect, it, vi } from "vitest";

const { stripe, db } = vi.hoisted(() => {
  const stripe = {
    refunds: { create: vi.fn() },
    checkout: {
      sessions: { retrieve: vi.fn(), expire: vi.fn(), create: vi.fn() },
    },
    webhooks: { constructEvent: vi.fn() },
  };
  const db = {
    order: {
      findFirst: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      updateMany: vi.fn(),
    },
    product: { update: vi.fn() },
    address: { findFirst: vi.fn() },
    cart: { findUnique: vi.fn(), delete: vi.fn() },
    cartItem: { deleteMany: vi.fn(), updateMany: vi.fn(), count: vi.fn() },
    orderedItem: { findFirst: vi.fn() },
    review: {
      findFirst: vi.fn(),
      findUnique: vi.fn(),
      findMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    $transaction: vi.fn(),
  };
  return { stripe, db };
});

vi.mock("@/auth", () => ({
  auth: vi.fn(async () => ({
    user: { id: "user-1", email: "u@example.com", role: "ADMIN" },
  })),
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/email", () => ({ sendOrderConfirmationEmail: vi.fn() }));
vi.mock("@/lib/stripe", () => ({
  getStripe: () => stripe,
  toStripeAmount: (n: number) => Math.round(n * 100),
}));
vi.mock("@/db", () => ({ db }));

import { sendOrderConfirmationEmail } from "@/lib/email";
import { POST } from "@/app/api/webhooks/stripe/route";
import { updateOrderStatus } from "./admin.action";
import { createCheckoutSession } from "./checkout.action";
import { cancelOrder } from "./order.action";
import { addReview, editReview } from "./reviews.action";

const items = [{ productId: "p1", quantity: 2, unitPrice: 20, title: "Mug" }];
const paidOrder = {
  id: "order-1",
  userId: "user-1",
  status: "PAID",
  stripePaymentIntentId: "pi_1",
  stripeSessionId: "cs_1",
  total: 45,
  items,
};

beforeEach(() => {
  vi.resetAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  db.$transaction.mockImplementation((fn: (tx: unknown) => unknown) => fn(db));
  db.order.updateMany.mockResolvedValue({ count: 1 });
});

// resetAllMocks clears the session too, so restore it for every test
beforeEach(async () => {
  const { auth } = await import("@/auth");
  vi.mocked(auth).mockResolvedValue({
    user: { id: "user-1", email: "u@example.com", role: "ADMIN" },
  } as never);
});

describe("cancelling an order", () => {
  it("refunds a paid order and restores stock", async () => {
    db.order.findFirst.mockResolvedValue(paidOrder);
    const res = await cancelOrder("order-1");

    expect(res.success).toBe(true);
    expect(stripe.refunds.create).toHaveBeenCalledWith(
      { payment_intent: "pi_1" },
      { idempotencyKey: "refund-order-order-1" },
    );
    expect(db.product.update).toHaveBeenCalledTimes(1);
  });

  it("leaves the order alone when the refund fails", async () => {
    db.order.findFirst.mockResolvedValue(paidOrder);
    stripe.refunds.create.mockRejectedValue(new Error("stripe down"));

    expect((await cancelOrder("order-1")).success).toBe(false);
    expect(db.order.updateMany).not.toHaveBeenCalled();
  });

  it("does not restore stock twice when cancelled concurrently", async () => {
    db.order.findFirst.mockResolvedValue(paidOrder);
    db.order.updateMany.mockResolvedValue({ count: 0 });

    expect((await cancelOrder("order-1")).statusCode).toBe(409);
    expect(db.product.update).not.toHaveBeenCalled();
  });

  it("closes the payment page of an unpaid order", async () => {
    db.order.findFirst.mockResolvedValue({ ...paidOrder, status: "PENDING" });
    stripe.checkout.sessions.retrieve.mockResolvedValue({ status: "open" });

    expect((await cancelOrder("order-1")).success).toBe(true);
    expect(stripe.checkout.sessions.expire).toHaveBeenCalledWith("cs_1");
    expect(stripe.refunds.create).not.toHaveBeenCalled();
    expect(db.product.update).not.toHaveBeenCalled();
  });

  it("refunds when an admin cancels, too", async () => {
    db.order.findUnique.mockResolvedValue(paidOrder);
    expect((await updateOrderStatus("order-1", "CANCELLED")).success).toBe(
      true,
    );
    expect(stripe.refunds.create).toHaveBeenCalledTimes(1);
  });

  it("rejects admin moves that skip steps", async () => {
    db.order.findUnique.mockResolvedValue({ ...paidOrder, status: "PENDING" });
    expect((await updateOrderStatus("order-1", "DELIVERED")).statusCode).toBe(
      400,
    );
  });
});

describe("Stripe webhook", () => {
  const deliver = (session: object) => {
    stripe.webhooks.constructEvent.mockReturnValue({
      type: "checkout.session.completed",
      data: {
        object: {
          metadata: { orderId: "order-1" },
          payment_intent: "pi_1",
          payment_status: "paid",
          ...session,
        },
      },
    });
    return POST(
      new Request("http://localhost/api/webhooks/stripe", {
        method: "POST",
        headers: { "stripe-signature": "sig" },
        body: "{}",
      }),
    );
  };

  beforeEach(() => {
    vi.stubEnv("STRIPE_WEBHOOK_SECRET", "whsec_test");
    db.order.findFirst.mockResolvedValue({
      ...paidOrder,
      status: "PENDING",
      user: { email: "u@example.com" },
    });
    db.cart.findUnique.mockResolvedValue({ id: "cart-1" });
  });

  it("fulfils once and keeps items added during payment", async () => {
    db.cartItem.count.mockResolvedValue(1);
    expect((await deliver({})).status).toBe(200);
    expect(db.product.update).toHaveBeenCalledTimes(1);
    expect(db.cart.delete).not.toHaveBeenCalled();
    expect(sendOrderConfirmationEmail).toHaveBeenCalledTimes(1);
  });

  it("does nothing for a duplicate delivery", async () => {
    db.order.updateMany.mockResolvedValue({ count: 0 });
    await deliver({});
    expect(db.product.update).not.toHaveBeenCalled();
    expect(sendOrderConfirmationEmail).not.toHaveBeenCalled();
  });

  it("waits for the money on delayed payment methods", async () => {
    await deliver({ payment_status: "unpaid" });
    expect(db.order.updateMany).not.toHaveBeenCalled();
  });
});

describe("createCheckoutSession", () => {
  beforeEach(() => {
    db.address.findFirst.mockResolvedValue({ id: "a1", fullName: "U" });
    db.cart.findUnique.mockResolvedValue({
      items: [
        {
          productId: "p1",
          quantity: 1,
          product: { title: "Mug", price: 20, stock: 5, thumbnail: "" },
        },
      ],
    });
    db.order.create.mockResolvedValue({ id: "order-1" });
  });

  it("charges the shipping shown in the cart", async () => {
    stripe.checkout.sessions.create.mockResolvedValue({
      id: "cs_1",
      url: "https://checkout.stripe.test",
    });
    expect((await createCheckoutSession({ addressId: "a1" })).success).toBe(
      true,
    );
    expect(db.order.create.mock.calls[0][0].data.total).toBe(25);
    const [args] = stripe.checkout.sessions.create.mock.calls[0];
    expect(args.shipping_options[0].shipping_rate_data.fixed_amount).toEqual({
      amount: 500,
      currency: "usd",
    });
  });

  it("writes the order with its Stripe session, never without", async () => {
    stripe.checkout.sessions.create.mockResolvedValue({
      id: "cs_1",
      url: "https://checkout.stripe.test",
    });
    await createCheckoutSession({ addressId: "a1" });

    const { data } = db.order.create.mock.calls[0][0];
    const [args] = stripe.checkout.sessions.create.mock.calls[0];
    expect(data.stripeSessionId).toBe("cs_1");
    expect(data.id).toMatch(/^[0-9a-f]{24}$/);
    expect(args.metadata.orderId).toBe(data.id);
  });

  it("leaves no order behind when Stripe fails", async () => {
    stripe.checkout.sessions.create.mockRejectedValue(new Error("down"));
    expect((await createCheckoutSession({ addressId: "a1" })).success).toBe(
      false,
    );
    expect(db.order.create).not.toHaveBeenCalled();
  });
});

describe("reviews", () => {
  const review = { rating: 5, comment: "Great", productId: "p1" };

  it("requires a paid purchase", async () => {
    db.orderedItem.findFirst.mockResolvedValue(null);
    expect((await addReview(review)).statusCode).toBe(403);
    expect(db.review.create).not.toHaveBeenCalled();
  });

  it("allows one review per product", async () => {
    db.orderedItem.findFirst.mockResolvedValue({ id: "oi" });
    db.review.findFirst.mockResolvedValue({ id: "r1" });
    expect((await addReview(review)).statusCode).toBe(409);
  });

  it("re-rates the reviewed product, not the one the client names", async () => {
    db.review.findUnique.mockResolvedValue({
      id: "r1",
      reviewerId: "user-1",
      productId: "real",
    });
    db.review.findMany.mockResolvedValue([{ rating: 4 }]);
    await editReview({ ...review, productId: "other", reviewId: "r1" });
    expect(db.product.update).toHaveBeenCalledWith({
      where: { id: "real" },
      data: { rating: 4 },
    });
  });
});

describe("server action surface", () => {
  it("never exposes raw user lookups as endpoints", async () => {
    const actions = await import("./user.action");
    expect(Object.keys(actions)).toEqual(["updateUser"]);
  });
});
