const { chromium } = require("playwright");
const assert = require("node:assert/strict");

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
  });
  try {
    const { PORTAL } = require("../app/portal-routes.mjs");
    const url = process.env.TEST_URL || "http://127.0.0.1:3000";
    const host = new URL(PORTAL.booking, url).href;
    for (const [width, height] of [[1586, 992], [390, 844], [320, 568], [568, 320], [768, 1024]]) {
      const page = await browser.newPage({
        viewport: { width, height },
        reducedMotion: width === 1586 ? "no-preference" : "reduce",
      });
      const errors = [];
      const navigations = [];
      page.on("pageerror", (err) => errors.push(err.message));
      if (PORTAL.enabled) await page.route(host + "**", (route) => {
        navigations.push(route.request().url());
        return route.fulfill({ body: "Booking test" });
      });
      await page.goto(url, { waitUntil: "networkidle" });
      await page.locator(".stage.ready").waitFor();
      const footer = page.locator("footer");
      await footer.evaluate((el) => el.scrollIntoView({ block: "start" }));
      await footer.locator(".hill").evaluate((img) => img.decode());
      assert.equal(await page.locator(".thread, .stage .signet, .closing .signet, .launch-ring, .departure").count(), 0);
      for (const sel of ["header .mark", ".closing .mark", ".signature img"]) {
        assert.match(await page.locator(sel).first().getAttribute("src"), /\/brand\/wordmark\./);
      }
      assert.deepEqual(await footer.locator(".footer-index strong").allTextContents(), ["Explore", "Campaigns"]);
      assert.equal(await footer.locator("h2").textContent(), "Put your ad in its element.");
      const links = footer.locator(".footer-index a, .close-copy a");
      assert.deepEqual(await links.evaluateAll((els) => els.map((el) => el.getAttribute("href"))),
        ["#why", "#preview", "#how", "#measurement", PORTAL.booking, PORTAL.booking]);
      const layout = await footer.evaluate((el) => {
        const box = (selector) => el.querySelector(selector).getBoundingClientRect();
        const hero = el.getBoundingClientRect();
        const art = box(".hill");
        return {
          fits: document.documentElement.scrollWidth === innerWidth,
          navFits: box(".launch-link").right <= innerWidth,
          logo: box(".signature").right < box(".launch-link").left,
          nav: box(".footer-index").bottom < box(".close-copy").top,
          display: box(".close-copy").bottom < art.top + art.height / 3,
          // The portrait display spans rows 180 through 291 in the 540px hill.
          clear: art.top + art.height * .54 < box(".footer-baseline").top,
          visibleAtEnd: art.top + art.height / 3 >= hero.bottom - innerHeight,
          mobileScale: innerWidth > 760 || art.height >= hero.height * .8,
          centered: Math.abs(art.left + art.width / 2 - innerWidth / 2) < 1,
          baseline: box(".footer-baseline").bottom < hero.bottom,
        };
      });
      for (const [key, ok] of Object.entries(layout)) assert(ok, width + " " + key);
      // A second scroll at the end must never take the visitor off-site.
      await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
      await page.waitForTimeout(500);
      await page.mouse.wheel(0, 160);
      await page.waitForTimeout(1000);
      assert.deepEqual(navigations, []);
      await footer.locator(".toplink").click();
      await page.waitForFunction(() => scrollY < 2);
      await footer.locator(width === 390 ? ".close-copy .pill" : ".launch-link").click();
      await page.waitForURL(host, { timeout: 6000 });
      assert.deepEqual(navigations, PORTAL.enabled ? [host] : []);
      assert.deepEqual(errors, []);
      console.log(width, "footer placement, groups, scroll safety, back to top and direct booking passed");
      await page.close();
    }
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
