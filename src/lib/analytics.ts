import { ANALYTICS_CONSENT_KEY } from "./analytics-config";

export type EventProps = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    plausible?: (name: string, options?: { props?: EventProps }) => void;
    gtag?: (...args: unknown[]) => void;
  }
}

export function analyticsConsentGranted(storage: Pick<Storage, "getItem"> | undefined): boolean {
  if (!storage) return false;
  try {
    return storage.getItem(ANALYTICS_CONSENT_KEY) === "accepted";
  } catch {
    return false;
  }
}

export function trackEvent(name: string, props: EventProps = {}): void {
  if (typeof window === "undefined" || !analyticsConsentGranted(window.localStorage)) return;
  window.plausible?.(name, { props });
  window.gtag?.("event", name, props);
}
