"use client";

import { useCallback } from "react";
import { useRouter } from "nextjs-toploader/app";
import { useToast } from "@/hooks/use-toast";
import { ApiResponse } from "@/interfaces/actionInterface";
import { signInUrl } from "@/lib/callback-url";

/**
 * Reports the outcome of a server action and returns whether it worked.
 * Checks `success` (not `error`, which most failures leave empty) and sends
 * signed-out visitors to sign in, then back to where they were.
 */
export const useActionFeedback = () => {
  const { toast } = useToast();
  const router = useRouter();

  return useCallback(
    (res: ApiResponse<unknown>, options?: { silentSuccess?: boolean }) => {
      if (res.success) {
        if (!options?.silentSuccess) {
          toast({ title: res.message, variant: "success" });
        }
        return true;
      }
      if (res.statusCode === 401) {
        const { pathname, search } = window.location;
        toast({ title: "Sign in to continue" });
        router.push(signInUrl(`${pathname}${search}`));
        return false;
      }
      toast({ title: res.message, variant: "destructive" });
      return false;
    },
    [toast, router],
  );
};
