"use client";

import "vanilla-cookieconsent/dist/cookieconsent.css";
import Script from "next/script";
import { useEffect, useState } from "react";
import { advertisingCategory, buildConsentConfig } from "@/lib/consent/config";
import { googleAdsBootstrap, googleAdsScriptUrl, revokeGoogleAds } from "@/lib/consent/googleAds";

let consentStarted = false;

export function ConsentManager({ adsId }: { adsId: string }) {
  const [adsAllowed, setAdsAllowed] = useState(false);

  useEffect(() => {
    let active = true;
    import("vanilla-cookieconsent").then((cookieConsent) => {
      if (!active) return;
      const applyChoice = () => {
        const allowed = cookieConsent.acceptedCategory(advertisingCategory);
        if (!allowed) revokeGoogleAds(window);
        setAdsAllowed(allowed);
      };
      if (consentStarted) {
        applyChoice();
        return;
      }
      consentStarted = true;
      cookieConsent.run(buildConsentConfig({ onChoice: applyChoice }));
    });
    return () => {
      active = false;
    };
  }, [adsId]);

  if (!adsAllowed) return null;

  return (
    <>
      <Script id="google-ads-setup" strategy="afterInteractive">
        {googleAdsBootstrap(adsId)}
      </Script>
      <Script src={googleAdsScriptUrl(adsId)} strategy="afterInteractive" />
    </>
  );
}
