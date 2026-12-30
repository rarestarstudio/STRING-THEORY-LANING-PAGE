/**
 * A static marketing build may never assume that the booking backend is live.
 * Only a qualified single first-party HTTPS origin can receive users.
 * Keep these flags off until deploy/README health and sign-in checks pass.
 */
const APPROVED_ORIGINS = new Set([
  "https://book.stringtheoryads.in",
  "https://admin.stringtheoryads.in",
]);

export function portalRoutes({ enabled, origin, offline = false } = {}) {
  const canonical = typeof origin === "string" ? origin.replace(/\/$/, "") : "";
  const fallback = offline
    ? "https://stringtheoryads.in/booking-status/"
    : "/booking-status/";
  if (enabled !== "true" || !APPROVED_ORIGINS.has(canonical)) {
    return { enabled: false, booking: fallback, login: fallback };
  }
  const signIn = new URL("/signin", canonical);
  signIn.searchParams.set("next", "/dashboard");
  return {
    enabled: true,
    booking: new URL("/booking", canonical).href,
    login: signIn.href,
  };
}

export const PORTAL = portalRoutes({
  enabled: process.env.NEXT_PUBLIC_BOOKING_ENABLED,
  origin: process.env.NEXT_PUBLIC_BOOKING_ORIGIN,
  offline: process.env.NEXT_PUBLIC_BOOKING_OFFLINE === "true",
});
