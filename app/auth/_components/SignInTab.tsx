"use client";
import React, { useState } from "react";
import { loginWithCreds } from "@/actions/auth.action";
import { TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useForm } from "react-hook-form";
import { LoginSchema } from "@/schemas/auth";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import Spinner from "@/components/ui/spinner";
import FormError from "@/components/ui/form-error";

const DEMO_CREDENTIALS = {
  email: "demo@flipzone.dev",
  password: "DemoPass123",
};

const SignInTab = ({ callbackUrl }: { callbackUrl: string }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>("");

  const form = useForm<z.infer<typeof LoginSchema>>({
    resolver: zodResolver(LoginSchema),
    defaultValues: { email: "", password: "" },
  });

  const handleSignIn = async (values: z.infer<typeof LoginSchema>) => {
    setLoading(true);
    setError("");
    const res = await loginWithCreds(values, callbackUrl);
    if (res?.error) setError(res.error);
    setLoading(false);
  };

  return (
    <TabsContent value="sign-in" className="mt-6">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSignIn)} className="space-y-5">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    placeholder="you@example.com"
                    type="email"
                    autoComplete="email"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Password</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    type="password"
                    autoComplete="current-password"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormError message={error} />
          <Button className="w-full" disabled={loading} type="submit">
            {loading ? (
              <span className="h-5 w-5">
                <Spinner className="text-primary-foreground" />
              </span>
            ) : (
              "Sign in"
            )}
          </Button>
          <Button
            type="button"
            variant="secondary"
            className="w-full"
            disabled={loading}
            onClick={() => handleSignIn(DEMO_CREDENTIALS)}
          >
            Just looking? Use the demo account
          </Button>
        </form>
      </Form>
    </TabsContent>
  );
};

export default SignInTab;
