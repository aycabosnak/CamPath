/**
 * constants/storageKeys.ts
 *
 * Shared localStorage key names. Values are part of the persisted
 * learner contract and must not be renamed without an explicit
 * migration. This file only centralizes the string; it does not
 * change stored shapes.
 */
export const PLACEMENT_RESULT_STORAGE_KEY = "campath_level_test_result";

/** Every key in one object — used by the account sync layer, which needs
 *  to read the same keys the learner-side services write. */
export const STORAGE_KEYS = {
  placementResult: PLACEMENT_RESULT_STORAGE_KEY,
  placementSession: "campath_level_test_session",
  progress: "campath_progress_state",
  analytics: "campath_analytics_events",
  authSession: "campath_auth_session",
} as const;
