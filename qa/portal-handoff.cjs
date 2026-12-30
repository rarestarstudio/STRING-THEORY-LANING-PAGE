const assert = require("node:assert/strict");
const { chromium } = require("playwright");
const { PORTAL } = require("../app/portal-routes.mjs");
const base = new URL(process.env.TEST_URL || "http://127.0.0.1:3000").origin;
const expectBooking = new URL(PORTAL.booking, base).href;
const expectLogin = new URL(PORTAL.login, base).href;

(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH || undefined});
  try {
    for (const [width, height] of [[1440, 900], [390, 844], [320, 568]]) {
      const page = await browser.newPage({viewport: {width, height}, reducedMotion: "reduce"});
      const errors = [], trips = [];
      page.setDefaultTimeout(10000);
      page.on("pageerror", (err) => errors.push(err.message));
      if (PORTAL.enabled) {
        await page.route(new URL(expectLogin).origin + "/**", async route => {
          trips.push(route.request().url());
          if (new URL(route.request().url()).pathname === "/booking") {
            return route.fulfill({status: 200, contentType: "text/html", body: "<h1>Synthetic booking</h1>"});
          }
          return route.fulfill({status: 200, contentType: "text/html", body: "<h1>Synthetic sign-in</h1>"});
        });
      } else {
        await page.route("https://*.stringtheoryads.in/**", route => {
          trips.push(route.request().url());
          return route.abort();
        });
      }
      await page.goto(base + "/");
      await page.locator(".stage.ready").waitFor();
      const login = page.locator(".account .login");
      const navLogin = page.locator(".navmenu a").filter({hasText: /^Log in/});
      assert.equal(await login.getAttribute("href"), PORTAL.login);
      assert.equal(await navLogin.getAttribute("href"), PORTAL.login);
      assert.equal(await login.getAttribute("referrerpolicy"), "no-referrer");
      assert.equal(await navLogin.getAttribute("referrerpolicy"), "no-referrer");
      const links = await page.locator("a.pill,.signature,.launch-link").evaluateAll(els =>
        els.filter(el => /(?:Book|Run|Plan) a campaign/i.test(el.textContent) ||
          el.matches(".signature,.launch-link")).map(el => [el.href, el.referrerPolicy]));
      assert(links.length >= 7, "all campaign buttons accounted for");
      assert(links.every(([href,policy]) => href === expectBooking && policy === "no-referrer"));
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
      if (width === 1440) {
        assert(await login.isVisible(), "desktop login visible");
        const account = await page.locator(".account").boundingBox();
        const nav = await page.locator(".stage header nav").boundingBox();
        assert(nav.x + nav.width <= account.x, "desktop account links don't overlap navigation");
        await login.focus();
        await page.keyboard.press("Enter");
      } else {
        await page.locator(".mobile-nav").click();
        assert(await navLogin.isVisible(), "mobile login visible in menu");
        await navLogin.focus();
        await page.keyboard.press("Enter");
      }
      await page.waitForURL(expectLogin);
      const heading = PORTAL.enabled ? "Synthetic sign-in" : "Online booking is not yet available.";
      await page.getByRole("heading", {name: heading}).waitFor();
      if (!PORTAL.enabled) {
        assert.equal(await page.locator("form, input[type=password]").count(), 0);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
      }
      await page.goto(base + "/advertisers/");
      const guideBooking = page.locator(".guide-mast .pill");
      assert.equal(await guideBooking.getAttribute("href"), PORTAL.booking);
      await guideBooking.click();
      await page.waitForURL(expectBooking);
      await page.getByRole("heading", {name: PORTAL.enabled ? "Synthetic booking" : heading}).waitFor();
      assert.deepEqual(errors, []);
      assert.deepEqual(trips, PORTAL.enabled ? [expectLogin,expectBooking] : []);
      console.log(width + "px: login, same-origin booking handoff, keyboard, all CTA anchors and fallback passed (" + (PORTAL.enabled ? "synthetic live route" : "closed") + ")");
      await page.close();
    }
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
