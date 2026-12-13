const { chromium } = require("playwright");
const assert = require("node:assert/strict");

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 1366, height: 768 },
    });
    const host = "https://book.stringtheoryads.in/";
    const errors = [];
    const navigations = [];
    page.on("pageerror", (err) => errors.push(err.message));
    await page.route(host + "**", (route) => {
      navigations.push(route.request().url());
      return route.fulfill({ body: "Booking test" });
    });
    await page.goto(process.env.TEST_URL || "http://127.0.0.1:3000/", {
      waitUntil: "networkidle",
    });
    const footer = page.locator("footer");
    const down = async () => {
      await page.evaluate(() =>
        scrollTo({
          top: document.documentElement.scrollHeight,
          behavior: "instant",
        }),
      );
      await page.waitForTimeout(550);
    };
    assert.equal(
      await page.locator(".thread, .stage .signet, .closing .signet").count(),
      0,
    );
    for (const sel of ["header .mark", ".closing .mark", ".signature img"]) {
      assert.match(
        await page.locator(sel).first().getAttribute("src"),
        /\/brand\/wordmark\./,
      );
    }
    assert.equal(
      await footer.locator(".launch-link").getAttribute("href"),
      host,
    );
    await down();
    await page.mouse.wheel(0, 100);
    await page.waitForSelector("footer[data-opening]");
    await page.mouse.wheel(0, -140);
    await page.waitForTimeout(950);
    assert.deepEqual(navigations, []);
    await down();
    await page.mouse.wheel(0, 100);
    await page.waitForSelector("footer[data-opening]");
    await page.keyboard.press("Escape");
    await page.waitForTimeout(930);
    assert.deepEqual(navigations, []);
    await footer.locator(".toplink").click();
    await page.waitForFunction(() => scrollY < 2);
    await down();
    await footer.locator(".launch-link").click();
    await page.waitForURL(host, { timeout: 4000 });
    assert.deepEqual(navigations, [host]);
    assert.deepEqual(errors, []);
    console.log(
      "Checked wordmarks, scroll reversal, Escape, back to top and direct booking link.",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
