import { getOrderById } from "@/actions/order.action";
import Wrapper from "@/components/Wrapper/Wrapper";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { priceFormatter } from "@/util/helper";
import { PURCHASED_STATUSES } from "@/constant/OrderTransitions";
import OrderStatusRefresher from "./OrderStatusRefresher";
import Link from "next/link";
import { CheckCircle2, Clock, XCircle } from "lucide-react";

export const dynamic = "force-dynamic";

type Props = {
  searchParams: { orderId?: string };
};

const CheckoutSuccessPage = async ({ searchParams }: Props) => {
  const orderId = searchParams.orderId;

  if (!orderId) {
    return (
      <Wrapper>
        <Card className="mx-auto max-w-lg p-6 text-center">
          <p className="text-muted-foreground">Missing order reference.</p>
          <Button asChild className="mt-4">
            <Link href="/products">Continue shopping</Link>
          </Button>
        </Card>
      </Wrapper>
    );
  }

  const { data: order } = await getOrderById(orderId);
  // This URL can be opened by hand, so go by the order rather than the address
  const paid = !!order && PURCHASED_STATUSES.includes(order.status);
  const cancelled = order?.status === "CANCELLED";
  const waiting = !!order && !paid && !cancelled;
  const shipping = order
    ? order.total -
      order.items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0)
    : 0;

  return (
    <Wrapper className="py-10">
      {waiting && <OrderStatusRefresher />}
      <Card className="mx-auto max-w-lg">
        <CardHeader className="items-center text-center">
          {paid ? (
            <CheckCircle2 className="h-12 w-12 text-emerald-600" />
          ) : waiting ? (
            <Clock className="h-12 w-12 text-amber-500" />
          ) : (
            <XCircle className="h-12 w-12 text-muted-foreground" />
          )}
          <CardTitle className="text-2xl">
            {paid
              ? "Thank you! Your order is in"
              : waiting
                ? "Confirming your payment"
                : cancelled
                  ? "This order was cancelled"
                  : "Order not found"}
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {order ? (
            <>
              <p className="text-center text-muted-foreground">
                Order{" "}
                <span className="font-medium">#{order.orderId.slice(-8)}</span>
                {waiting &&
                  " will update here as soon as your payment is confirmed."}
              </p>
              <Separator />
              <div className="flex flex-col gap-2">
                {order.items.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span className="line-clamp-1 pr-4">
                      {item.title} × {item.quantity}
                    </span>
                    <span className="shrink-0">
                      {priceFormatter(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                ))}
                {shipping > 0 && (
                  <div className="flex justify-between text-sm">
                    <span>Shipping</span>
                    <span>{priceFormatter(shipping)}</span>
                  </div>
                )}
              </div>
              <Separator />
              <div className="flex justify-between font-semibold">
                <span>{paid ? "Total paid" : "Total"}</span>
                <span>{priceFormatter(order.total)}</span>
              </div>
            </>
          ) : (
            <p className="text-center text-muted-foreground">
              Check your order history for the latest status.
            </p>
          )}
          <div className="mt-2 flex justify-center gap-3">
            <Button asChild variant="outline">
              <Link href="/orders">View orders</Link>
            </Button>
            <Button asChild>
              <Link href="/products">Continue shopping</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </Wrapper>
  );
};

export default CheckoutSuccessPage;
