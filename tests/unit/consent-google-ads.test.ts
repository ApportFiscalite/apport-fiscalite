import { afterEach, describe, expect, it, vi } from "vitest";
import {
  advertisingConsent,
  configuredConversionLabel,
  configuredGoogleAdsId,
  deniedConsent,
  googleAdsBootstrap,
  googleAdsScriptUrl,
  type GtagWindow,
  isGoogleAdsId,
  revokeGoogleAds,
  trackContactConversion,
} from "@/lib/consent/googleAds";

const adsId = "AW-18556442071";

function runBootstrap(code: string) {
  const fakeWindow: GtagWindow = {};
  new Function("window", code)(fakeWindow);
  return fakeWindow;
}

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("isGoogleAdsId", () => {
  it("accepts a Google Ads ID and rejects anything else", () => {
    expect(isGoogleAdsId(adsId)).toBe(true);
    expect(isGoogleAdsId("G-ABC123")).toBe(false);
    expect(isGoogleAdsId("AW-123\");alert(1);//")).toBe(false);
    expect(isGoogleAdsId("")).toBe(false);
    expect(isGoogleAdsId(undefined)).toBe(false);
  });
});

describe("configured values", () => {
  it("reads a valid Ads ID and conversion label from the environment", () => {
    vi.stubEnv("NEXT_PUBLIC_GOOGLE_ADS_ID", adsId);
    vi.stubEnv("NEXT_PUBLIC_GOOGLE_ADS_CONVERSION_LABEL", "AbC-dEf");
    expect(configuredGoogleAdsId()).toBe(adsId);
    expect(configuredConversionLabel()).toBe("AbC-dEf");
  });

  it("treats a missing or malformed ID and an empty label as not configured", () => {
    vi.stubEnv("NEXT_PUBLIC_GOOGLE_ADS_ID", "");
    vi.stubEnv("NEXT_PUBLIC_GOOGLE_ADS_CONVERSION_LABEL", "");
    expect(configuredGoogleAdsId()).toBeNull();
    expect(configuredConversionLabel()).toBeUndefined();
    vi.stubEnv("NEXT_PUBLIC_GOOGLE_ADS_ID", "not-an-id");
    expect(configuredGoogleAdsId()).toBeNull();
  });
});

describe("googleAdsBootstrap", () => {
  it("queues consent defaults, the granted update, then the config, as gtag expects", () => {
    const { dataLayer } = runBootstrap(googleAdsBootstrap(adsId));
    expect(dataLayer).toHaveLength(4);
    for (const entry of dataLayer ?? []) {
      expect(Object.prototype.toString.call(entry)).toBe("[object Arguments]");
    }
    const calls = (dataLayer ?? []).map((entry) => Array.from(entry as ArrayLike<unknown>));
    expect(calls[0]).toEqual(["consent", "default", deniedConsent]);
    expect(calls[1]).toEqual(["consent", "update", advertisingConsent]);
    expect(calls[2][0]).toBe("js");
    expect(calls[2][1]).toBeInstanceOf(Date);
    expect(calls[3]).toEqual(["config", adsId]);
  });

  it("refuses an ID that could inject code", () => {
    expect(() => googleAdsBootstrap("AW-1\");alert(1);//")).toThrow("Invalid Google Ads ID");
  });

  it("points the loader at Google's tag for this ID", () => {
    expect(googleAdsScriptUrl(adsId)).toBe(`https://www.googletagmanager.com/gtag/js?id=${adsId}`);
  });
});

describe("revokeGoogleAds", () => {
  it("tells Google that consent was withdrawn", () => {
    const gtag = vi.fn();
    revokeGoogleAds({ gtag });
    expect(gtag).toHaveBeenCalledWith("consent", "update", deniedConsent);
  });

  it("does nothing when the tag never loaded", () => {
    expect(() => revokeGoogleAds({})).not.toThrow();
  });
});

describe("trackContactConversion", () => {
  it("sends the conversion with the Ads ID and label", () => {
    const gtag = vi.fn();
    expect(trackContactConversion({ gtag }, adsId, "AbC-dEf")).toBe(true);
    expect(gtag).toHaveBeenCalledWith("event", "conversion", { send_to: `${adsId}/AbC-dEf` });
  });

  it("sends nothing without consent, an ID or a label", () => {
    const gtag = vi.fn();
    expect(trackContactConversion({}, adsId, "AbC-dEf")).toBe(false);
    expect(trackContactConversion({ gtag }, undefined, "AbC-dEf")).toBe(false);
    expect(trackContactConversion({ gtag }, adsId, undefined)).toBe(false);
    expect(gtag).not.toHaveBeenCalled();
  });
});
