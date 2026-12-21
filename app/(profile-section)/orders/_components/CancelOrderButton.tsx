"use client";

import { cancelOrder } from "@/actions/order.action";
import { Button } from "@/components/ui/button";
import Spinner from "@/components/ui/spinner";
import { useActionFeedback } from "@/hooks/use-action-feedback";
import { useState } from "react";

type Props = {
  orderId: string;
  status: string;
};

const CANCELLABLE = new Set(["PENDING", "PAID", "PLACED"]);

const CancelOrderButton = ({ orderId, status }: Props) => {
  const report = useActionFeedback();
  const [loading, setLoading] = useState(false);
  const [confirming, setConfirming] = useState(false);

  if (!CANCELLABLE.has(status)) return null;

  const handleCancel = async () => {
    setLoading(true);
    report(await cancelOrder(orderId));
    setLoading(false);
    setConfirming(false);
  };

  if (!confirming) {
    return (
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setConfirming(true)}
        className="text-muted-foreground"
      >
        Cancel order
      </Button>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        variant="outline"
        size="sm"
        disabled={loading}
        onClick={() => setConfirming(false)}
      >
        Keep order
      </Button>
      <Button
        variant="destructive"
        size="sm"
        disabled={loading}
        onClick={handleCancel}
      >
        {loading ? (
          <span className="inline-flex h-4 w-4">
            <Spinner className="text-destructive-foreground" />
          </span>
        ) : status === "PENDING" ? (
          "Yes, cancel"
        ) : (
          "Cancel and refund"
        )}
      </Button>
    </div>
  );
};

export default CancelOrderButton;
