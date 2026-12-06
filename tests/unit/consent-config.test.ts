import { describe, expect, it, vi } from "vitest";
import { consentContent } from "@/content/consent";
import { advertisingCategory, buildConsentConfig } from "@/lib/consent/config";

const config = buildConsentConfig({ onChoice: () => {} });
const french = config.language.translations.fr;

if (typeof french !== "object") throw new Error("French translation must be inline");

describe("buildConsentConfig", () => {
  it("keeps advertising off until the visitor opts in", () => {
    expect(config.mode).toBe("opt-in");
    expect(config.categories[advertisingCategory].enabled).toBeFalsy();
    expect(config.categories.necessary).toEqual({ enabled: true, readOnly: true });
  });

  it("honours the browser's Global Privacy Control signal", () => {
    expect(config.respectGpc).toBe(true);
  });

  it("clears Google's cookies and reloads when advertising is withdrawn", () => {
    const autoClear = config.categories[advertisingCategory].autoClear;
    expect(autoClear?.reloadPage).toBe(true);
    const patterns = autoClear?.cookies.map((cookie) => cookie.name) ?? [];
    expect(patterns.some((pattern) => pattern instanceof RegExp && pattern.test("_gcl_au"))).toBe(true);
  });

  it("makes refusing as easy as accepting", () => {
    expect(config.guiOptions?.consentModal?.equalWeightButtons).toBe(true);
    expect(config.guiOptions?.preferencesModal?.equalWeightButtons).toBe(true);
    expect(french.consentModal.acceptNecessaryBtn).toBe(consentContent.banner.rejectAll);
  });

  it("applies the visitor's choice on first consent and on every change", () => {
    const onChoice = vi.fn();
    const wired = buildConsentConfig({ onChoice });
    wired.onConsent?.({ cookie: {} as never });
    wired.onChange?.({ cookie: {} as never, changedCategories: [], changedServices: {} });
    expect(onChoice).toHaveBeenCalledTimes(2);
  });

  it("writes everything in French and links to the privacy policy", () => {
    expect(config.language.default).toBe("fr");
    expect(french.consentModal.footer).toBe(
      `<a href="${consentContent.privacyLink.href}">${consentContent.privacyLink.label}</a>`,
    );
    const sections = french.preferencesModal.sections;
    expect(sections.map((section) => section.linkedCategory).filter(Boolean)).toEqual(["necessary", advertisingCategory]);
    expect(sections.at(-1)?.description).toContain(consentContent.privacyLink.href);
  });
});
