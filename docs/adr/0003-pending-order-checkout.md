# 0003 — PENDING-order-then-webhook checkout flow

**Status:** Accepted
**Date:** Phase 3 (Stripe integration)

## Context

The old `placeOrderFromCart` created an order, decremented stock, and cleared
the cart **before any payment existed** — free shopping with real inventory
damage.

## Decision

1. `createCheckoutSession` validates cart + address, opens a Stripe Checkout
   Session for the cart total including shipping (`lib/pricing.ts`), then
   snapshots the line items (`unitPrice`, `title`, `thumbnail`) into a
   **PENDING** order. The order's id is generated up front so each side can
   reference the other, and the order is never saved without its
   `stripeSessionId`: the column is unique and MongoDB treats missing values
   as duplicates, so one such row would block every other checkout.
2. The `/api/webhooks/stripe` handler is the only writer of fulfillment:
   `checkout.session.completed` (once `payment_status` is not `unpaid`) or
   `async_payment_succeeded` → `PAID` + stock decrement + purchased items
   removed from the cart + Resend email; `session.expired` or
   `async_payment_failed` → `CANCELLED`. Handlers are idempotent — they only
   act on `PENDING` orders, re-checked inside the transaction.
3. Customers and admins cancel through `lib/cancel-order.ts`: an unpaid session
   is expired, a captured payment is refunded, and only then is the order
   marked `CANCELLED` and its stock restored.

## Consequences

- Stock only moves on confirmed money; abandoning checkout costs nothing.
- Order history shows true payment state; users can cancel
  PENDING/PAID/PLACED orders (stock restored when appropriate).
- Historical order rows are immune to later product price/title changes
  (snapshot columns).
- Requires webhook delivery in every environment (documented via
  `stripe listen` in README; without `STRIPE_SECRET_KEY` checkout degrades to
  a clear 503).
