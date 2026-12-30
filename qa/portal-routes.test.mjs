import assert from "node:assert/strict";
import test from "node:test";
import { portalRoutes } from "../app/portal-routes.mjs";
const fallback = { enabled: false, booking: "/booking-status/", login: "/booking-status/" };

test("disabled or missing configuration is closed", () => {
  for (const config of [{}, { enabled: "false", origin: "https://book.stringtheoryads.in" }, { enabled: "true" }, { enabled: true, origin: "https://book.stringtheoryads.in" }]) {
    assert.deepEqual(portalRoutes(config), fallback);
  }
});

test("only the two documented first-party origins, with an explicit gate", () => {
  for (const origin of ["https://book.stringtheoryads.in", "https://admin.stringtheoryads.in"]) {
    for (const raw of [origin, origin + "/"]) {
      const routes = portalRoutes({ enabled: "true", origin: raw });
      assert.equal(routes.enabled, true);
      assert.equal(routes.booking, origin + "/booking");
      assert.equal(routes.login, origin + "/signin?next=%2Fdashboard");
      assert.equal(new URL(routes.login).searchParams.get("next"), "/dashboard");
    }
  }
});

test("rejects insecure/ambiguous destinations and user-info or path tricks", () => {
  for (const origin of [
    "http://book.stringtheoryads.in", "https://stringtheoryads.in", "https://book.stringtheoryads.in.evil.test",
    "https://book.stringtheoryads.in@evil.test", "https://attacker@book.stringtheoryads.in",
    "https://book.stringtheoryads.in:443", "https://book.stringtheoryads.in/signin",
    "https://book.stringtheoryads.in?next=https://evil.test", "https://book.stringtheoryads.in#x",
    "//book.stringtheoryads.in", "javascript:alert(1)", "https://127.0.0.1",
    " https://book.stringtheoryads.in", "https://book.stringtheoryads.in//",
  ]) assert.deepEqual(portalRoutes({ enabled: "true", origin }), fallback, origin);
});

test("portable HTML fallback remains on the first-party marketing site", () => {
  assert.deepEqual(portalRoutes({ offline: true }), {
    enabled: false, booking: "https://stringtheoryads.in/booking-status/",
    login: "https://stringtheoryads.in/booking-status/",
  });
});
