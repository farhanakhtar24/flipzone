"use client";

import { useEffect, useState } from "react";
import HomePage from "./HomePage";
import { getHomeRails, HomeRails } from "@/actions/product.action";
import {
  getCartAndWishlistIds,
  UserProductStatus,
} from "@/actions/user-status.action";
import { getRecentlyViewedIds } from "@/hooks/use-recently-viewed";
import { Category } from "@prisma/client";

/**
 * Client loader for the home page: reads the guest's recently-viewed ids from
 * localStorage BEFORE calling the rails action, so the "recommended" rail can
 * be personalized on the very first paint after hydration.
 */
const HomePageLoader = ({ categories }: { categories: Category[] }) => {
  const [rails, setRails] = useState<HomeRails | null>(null);
  const [status, setStatus] = useState<UserProductStatus | null>(null);
  const [recommendedIds] = useState<string[]>(() =>
    typeof window === "undefined" ? [] : getRecentlyViewedIds(),
  );

  const [railsError, setRailsError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setRailsError(false);

    getHomeRails(recommendedIds)
      .then((res) => {
        if (cancelled) return;
        if (res.success && res.data) setRails(res.data);
        else setRailsError(true);
      })
      .catch(() => {
        if (!cancelled) setRailsError(true);
      });

    // Signed-out visitors get a 401 here, which just means nothing is saved
    getCartAndWishlistIds()
      .then((res) => {
        if (!cancelled && res.success && res.data) setStatus(res.data);
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, [recommendedIds, attempt]);

  return (
    <HomePage
      categories={categories}
      rails={rails}
      railsError={railsError}
      onRetry={() => setAttempt((n) => n + 1)}
      cartIds={status?.cartIds ?? []}
      wishlistIds={status?.wishlistIds ?? []}
    />
  );
};

export default HomePageLoader;
