"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type ConsentSettingsLinkProps = {
  className?: string;
  children: ReactNode;
};

export function ConsentSettingsLink({ className, children }: ConsentSettingsLinkProps) {
  return (
    <button
      type="button"
      className={cn("cursor-pointer text-left", className)}
      onClick={() => {
        import("vanilla-cookieconsent").then((cookieConsent) => cookieConsent.showPreferences());
      }}
    >
      {children}
    </button>
  );
}
