"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

const INTERVAL_MS = 3000;
const MAX_TRIES = 10;

/** Re-checks a just-paid order until Stripe's webhook has confirmed it. */
const OrderStatusRefresher = () => {
  const router = useRouter();

  useEffect(() => {
    let tries = 0;
    const timer = setInterval(() => {
      router.refresh();
      if (++tries >= MAX_TRIES) clearInterval(timer);
    }, INTERVAL_MS);
    return () => clearInterval(timer);
  }, [router]);

  return null;
};

export default OrderStatusRefresher;
