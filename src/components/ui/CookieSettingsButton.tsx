"use client";

export function CookieSettingsButton() {
  return <button type="button" className="text-button" onClick={() => window.dispatchEvent(new Event("rap-generator:cookie-settings"))}>Cookie Settings</button>;
}
