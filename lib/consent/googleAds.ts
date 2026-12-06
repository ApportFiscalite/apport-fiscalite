type Gtag = (...args: unknown[]) => void;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Gtag;
  }
}

export type GtagWindow = Pick<Window, "dataLayer" | "gtag">;

const googleAdsIdPattern = /^AW-\d+$/;

export function isGoogleAdsId(value: string | undefined): value is string {
  return value !== undefined && googleAdsIdPattern.test(value);
}

export function configuredGoogleAdsId() {
  const adsId = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID;
  return isGoogleAdsId(adsId) ? adsId : null;
}

export function configuredConversionLabel() {
  return process.env.NEXT_PUBLIC_GOOGLE_ADS_CONVERSION_LABEL || undefined;
}

export const googleAdsScriptUrl = (adsId: string) =>
  `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(adsId)}`;

export const deniedConsent = {
  ad_storage: "denied",
  ad_user_data: "denied",
  ad_personalization: "denied",
  analytics_storage: "denied",
} as const;

export const advertisingConsent = {
  ad_storage: "granted",
  ad_user_data: "granted",
  ad_personalization: "granted",
} as const;

export function googleAdsBootstrap(adsId: string) {
  if (!isGoogleAdsId(adsId)) throw new Error(`Invalid Google Ads ID: ${adsId}`);
  return [
    "window.dataLayer=window.dataLayer||[];",
    "window.gtag=window.gtag||function(){window.dataLayer.push(arguments);};",
    `window.gtag("consent","default",${JSON.stringify(deniedConsent)});`,
    `window.gtag("consent","update",${JSON.stringify(advertisingConsent)});`,
    'window.gtag("js",new Date());',
    `window.gtag("config",${JSON.stringify(adsId)});`,
  ].join("");
}

export function revokeGoogleAds(target: GtagWindow) {
  target.gtag?.("consent", "update", deniedConsent);
}

export function trackContactConversion(target: GtagWindow, adsId: string | undefined, label: string | undefined) {
  if (!target.gtag || !isGoogleAdsId(adsId) || !label) return false;
  target.gtag("event", "conversion", { send_to: `${adsId}/${label}` });
  return true;
}
