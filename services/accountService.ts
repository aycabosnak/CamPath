/**
 * services/accountService.ts
 *
 * Account self-service on top of the API client: keeps the local
 * session in step with profile changes, builds download files, and
 * cleans up this device after an account is deleted.
 */
import * as api from "@/lib/api-client/account";
import { readSession, writeSession } from "@/lib/authSession";
import { STORAGE_KEYS } from "@/constants/storageKeys";
import { trackEvent } from "@/services/analyticsService";

export async function renameAccount(displayName: string) {
  const user = await api.updateProfile(displayName);
  const session = readSession();
  if (session) writeSession({ ...session, user });
  return user;
}

export function changePassword(currentPassword: string, newPassword: string) {
  return api.changePassword(currentPassword, newPassword);
}

/** Progress and placement data kept in this browser. */
export function readBrowserData(): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [name, key] of Object.entries(STORAGE_KEYS)) {
    if (name === "authSession") continue; // never put the sign-in token in a download
    const raw = window.localStorage.getItem(key);
    if (raw === null) continue;
    try {
      out[name] = JSON.parse(raw);
    } catch {
      out[name] = raw;
    }
  }
  return out;
}

export function hasBrowserData(): boolean {
  return Object.keys(readBrowserData()).length > 0;
}

export function downloadJson(filename: string, data: unknown): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export async function downloadAccountData(): Promise<void> {
  downloadJson("campath-account-data.json", await api.exportAccount());
}

export function downloadBrowserData(): void {
  downloadJson("campath-browser-data.json", {
    exportedAt: new Date().toISOString(),
    note: "Progress saved in this browser.",
    ...readBrowserData(),
  });
}

/** Remove every CamPath key from this browser, including the session. */
export function clearBrowserData(): void {
  for (const key of Object.values(STORAGE_KEYS)) window.localStorage.removeItem(key);
  writeSession(null);
}

export async function deleteAccount(password: string, alsoClearBrowser: boolean): Promise<void> {
  await api.deleteAccount(password);
  trackEvent("account_deleted", {});
  if (alsoClearBrowser) clearBrowserData();
  else writeSession(null);
}
