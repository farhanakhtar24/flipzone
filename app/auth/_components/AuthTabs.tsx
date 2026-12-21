import React from "react";
import SignInTab from "./SignInTab";
import SignUpTab from "./SignUpTab";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import FormError from "@/components/ui/form-error";
import SocialSignIn from "./SocialSignIn";
import { BadgePercent, RotateCcw, ShieldCheck, Truck } from "lucide-react";

const PERKS = [
  { icon: Truck, label: "Free shipping over $50" },
  { icon: RotateCcw, label: "30-day easy returns" },
  { icon: ShieldCheck, label: "Secure Stripe checkout" },
  { icon: BadgePercent, label: "New deals every week" },
];

type Props = { callbackUrl: string; errorMessage: string };

const AuthTabs = ({ callbackUrl, errorMessage }: Props) => {
  return (
    <div className="grid min-h-[calc(100vh-4rem-1px)] w-full grid-cols-1 lg:grid-cols-2">
      {/* Brand panel */}
      <div className="relative hidden flex-col justify-between bg-gradient-to-br from-indigo-600 via-indigo-500 to-violet-600 p-12 text-white lg:flex">
        <p className="text-2xl font-bold tracking-tight">
          Flip<span className="text-white/70">zone</span>
        </p>
        <div>
          <h1 className="text-4xl font-bold leading-tight tracking-tight">
            Everything you love,
            <br />
            one marketplace.
          </h1>
          <p className="mt-4 max-w-md text-white/85">
            Shop 500+ products across electronics, fashion, home and more — with
            honest prices and reviews you can trust.
          </p>
          <ul className="mt-10 space-y-4">
            {PERKS.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-3 text-sm">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15">
                  <Icon className="h-4 w-4" />
                </span>
                {label}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-sm text-white/60">
          Demo storefront — no real orders are fulfilled.
        </p>
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center p-6 md:p-12">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <p className="text-2xl font-bold tracking-tight">
              Flip<span className="text-primary">zone</span>
            </p>
          </div>

          <h2 className="text-2xl font-bold tracking-tight">Welcome</h2>
          <p className="mb-6 mt-1 text-sm text-muted-foreground">
            Sign in or create an account to browse and shop.
          </p>
          {errorMessage && (
            <div className="mb-4">
              <FormError message={errorMessage} />
            </div>
          )}

          <Tabs defaultValue="sign-in" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="sign-in">Sign in</TabsTrigger>
              <TabsTrigger value="sign-up">Sign up</TabsTrigger>
            </TabsList>

            <SignInTab callbackUrl={callbackUrl} />
            <SignUpTab callbackUrl={callbackUrl} />
          </Tabs>

          <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            or continue with
            <span className="h-px flex-1 bg-border" />
          </div>
          <SocialSignIn callbackUrl={callbackUrl} />
        </div>
      </div>
    </div>
  );
};

export default AuthTabs;
