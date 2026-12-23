import { startAnalytics } from "editii-auth-ts/analytics";

/**
 * Google Analytics (2026-12-23): Biblioteca's own web data stream in the GA4 property
 * "Scriptorium" - paste its measurement ID (G-...) from analytics.google.com, Admin, Data
 * streams. Empty: nothing loads. Counted only on Biblioteca (biblioteca.scriptorium.ro) - never dev, int or
 * test.scriptorium.ro; consent first (editii-auth-ts/analytics).
 */
export const GA_MEASUREMENT_ID = "";

export const analytics = startAnalytics({
  measurementId: GA_MEASUREMENT_ID,
  productionHosts: ["biblioteca.scriptorium.ro"],
});
