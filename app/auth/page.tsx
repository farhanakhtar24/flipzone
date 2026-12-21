import React from "react";
import AuthTabs from "./_components/AuthTabs";
import { auth } from "@/auth";
import { safeCallbackUrl } from "@/lib/callback-url";
import { redirect } from "next/navigation";

export const metadata = { title: "Sign in" };

const AUTH_ERRORS: Record<string, string> = {
  OAuthAccountNotLinked:
    "That email already has an account. Sign in the way you did the first time.",
  AccessDenied: "Sign-in was cancelled.",
};

type Props = {
  searchParams: {
    callbackUrl?: string | string[];
    error?: string | string[];
  };
};

const page = async ({ searchParams }: Props) => {
  const session = await auth();
  const callbackUrl = safeCallbackUrl(searchParams.callbackUrl);

  if (session?.user) {
    redirect(callbackUrl);
  }

  const { error } = searchParams;
  const errorMessage = error
    ? (AUTH_ERRORS[String(error)] ??
      "Sign-in didn't work. Please try again, or use your email instead.")
    : "";

  return <AuthTabs callbackUrl={callbackUrl} errorMessage={errorMessage} />;
};

export default page;
