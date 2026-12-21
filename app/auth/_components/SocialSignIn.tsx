"use client";
import { login } from "@/actions/auth.action";
import { Button } from "@/components/ui/button";
import Spinner from "@/components/ui/spinner";
import React, { useState } from "react";
import { FaGithub } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";

const PROVIDERS = [
  { id: "google", label: "Google", icon: FcGoogle },
  { id: "github", label: "GitHub", icon: FaGithub },
] as const;

const SocialSignIn = ({ callbackUrl }: { callbackUrl: string }) => {
  const [loading, setLoading] = useState<string | null>(null);

  const handleSignIn = async (provider: "google" | "github") => {
    setLoading(provider);
    try {
      await login(provider, callbackUrl);
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="grid grid-cols-2 gap-3">
      {PROVIDERS.map(({ id, label, icon: Icon }) => (
        <Button
          key={id}
          type="button"
          variant="outline"
          disabled={loading !== null}
          onClick={() => handleSignIn(id)}
          className="gap-2"
        >
          {loading === id ? (
            <span className="h-5 w-5">
              <Spinner className="text-foreground" />
            </span>
          ) : (
            <Icon className="text-lg" />
          )}
          {label}
        </Button>
      ))}
    </div>
  );
};

export default SocialSignIn;
