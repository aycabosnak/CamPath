/**
 * lib/api-client/account.ts
 *
 * Typed calls to /api/account (backend/src/CamPath.Api/Controllers/
 * AccountController.cs): profile, password, data export, deletion.
 */
import { apiRequest } from "./index";
import type { SessionUser } from "@/lib/authSession";

export function updateProfile(displayName: string) {
  return apiRequest<SessionUser>("/account", { method: "PATCH", body: { displayName } });
}

export function changePassword(currentPassword: string, newPassword: string) {
  return apiRequest<void>("/account/password", {
    method: "POST",
    body: { currentPassword, newPassword },
  });
}

/** Everything the server stores about the account, as one JSON document. */
export function exportAccount() {
  return apiRequest<Record<string, unknown>>("/account/export");
}

export function deleteAccount(password: string) {
  return apiRequest<void>("/account", { method: "DELETE", body: { password } });
}
