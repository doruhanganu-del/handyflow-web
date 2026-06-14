/**
 * Cookie-consent state shared across the banner, the preferences modal and the
 * footer "settings" link. We implement Google Consent Mode v2: consent defaults
 * to "denied" before Google Tag Manager loads (see the inline script in the root
 * layout), and we push an update here once the visitor chooses. Until then no
 * analytics/marketing cookies are stored — only strictly necessary ones.
 */

export type OptionalCategory = "preferences" | "analytics" | "marketing";

export interface ConsentState {
  necessary: true; // strictly necessary — always on, cannot be disabled
  preferences: boolean;
  analytics: boolean;
  marketing: boolean;
  ts: number; // epoch ms when the choice was recorded
  v: number; // schema version, so we can re-ask if the policy changes
}

export const CONSENT_KEY = "hf_consent_v1";
export const CONSENT_VERSION = 1;

/** Footer link / policy page dispatch this to (re)open the preferences modal. */
export const OPEN_COOKIE_SETTINGS_EVENT = "hf:open-cookie-settings";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const granted = (on: boolean) => (on ? "granted" : "denied");

export function readConsent(): ConsentState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(CONSENT_KEY);
    if (!raw) return null;
    const c = JSON.parse(raw) as ConsentState;
    if (!c || c.v !== CONSENT_VERSION) return null;
    return c;
  } catch {
    return null;
  }
}

/** Persist a choice (localStorage + a year-long cookie) and push it to Google. */
export function writeConsent(choice: Record<OptionalCategory, boolean>): ConsentState {
  const state: ConsentState = {
    necessary: true,
    preferences: choice.preferences,
    analytics: choice.analytics,
    marketing: choice.marketing,
    ts: Date.now(),
    v: CONSENT_VERSION,
  };
  try {
    localStorage.setItem(CONSENT_KEY, JSON.stringify(state));
    // Mirror to a cookie so the choice is also visible server-side if needed.
    const flags = `${+state.preferences}${+state.analytics}${+state.marketing}`;
    document.cookie = `hf_consent=${state.v}${flags}; path=/; max-age=31536000; SameSite=Lax`;
  } catch {
    /* storage blocked — consent simply won't persist this session */
  }
  applyConsent(state);
  return state;
}

/** Tell Google Tag Manager / GA4 about the current consent via Consent Mode v2. */
export function applyConsent(c: ConsentState): void {
  if (typeof window === "undefined") return;
  window.gtag?.("consent", "update", {
    ad_storage: granted(c.marketing),
    ad_user_data: granted(c.marketing),
    ad_personalization: granted(c.marketing),
    analytics_storage: granted(c.analytics),
    functionality_storage: granted(c.preferences),
    personalization_storage: granted(c.preferences),
    security_storage: "granted",
  });
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: "cookie_consent_update",
    cookie_consent: { preferences: c.preferences, analytics: c.analytics, marketing: c.marketing },
  });
}

export const ACCEPT_ALL: Record<OptionalCategory, boolean> = { preferences: true, analytics: true, marketing: true };
export const REJECT_ALL: Record<OptionalCategory, boolean> = { preferences: false, analytics: false, marketing: false };
