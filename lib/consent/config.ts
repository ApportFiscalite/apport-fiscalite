import type { CookieConsentConfig } from "vanilla-cookieconsent";
import { consentContent } from "@/content/consent";

export const advertisingCategory = "advertising";

const googleAdsCookies = [{ name: /^_gcl_/ }, { name: /^_ga/ }];

const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

type ConsentCallbacks = {
  onChoice: () => void;
};

export function buildConsentConfig({ onChoice }: ConsentCallbacks): CookieConsentConfig {
  const { banner, preferences, privacyLink } = consentContent;
  const policyLink = `<a href="${escapeHtml(privacyLink.href)}">${escapeHtml(privacyLink.label)}</a>`;

  return {
    mode: "opt-in",
    respectGpc: true,
    autoClearCookies: true,
    hideFromBots: true,
    guiOptions: {
      consentModal: { layout: "box", position: "bottom right", equalWeightButtons: true },
      preferencesModal: { layout: "box", equalWeightButtons: true },
    },
    categories: {
      necessary: { enabled: true, readOnly: true },
      [advertisingCategory]: {
        autoClear: { cookies: googleAdsCookies, reloadPage: true },
      },
    },
    onConsent: onChoice,
    onChange: onChoice,
    language: {
      default: "fr",
      translations: {
        fr: {
          consentModal: {
            label: banner.label,
            title: banner.title,
            description: escapeHtml(banner.description),
            acceptAllBtn: banner.acceptAll,
            acceptNecessaryBtn: banner.rejectAll,
            showPreferencesBtn: banner.customize,
            footer: policyLink,
          },
          preferencesModal: {
            title: preferences.title,
            acceptAllBtn: preferences.acceptAll,
            acceptNecessaryBtn: preferences.rejectAll,
            savePreferencesBtn: preferences.save,
            closeIconLabel: preferences.close,
            sections: [
              { description: escapeHtml(preferences.intro) },
              {
                title: preferences.necessary.title,
                description: escapeHtml(preferences.necessary.description),
                linkedCategory: "necessary",
              },
              {
                title: preferences.advertising.title,
                description: escapeHtml(preferences.advertising.description),
                linkedCategory: advertisingCategory,
              },
              {
                title: preferences.more.title,
                description: `${escapeHtml(preferences.more.description)} ${policyLink}.`,
              },
            ],
          },
        },
      },
    },
  };
}
