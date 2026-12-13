const { chromium } = require("playwright");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
  });
  try {
    for (let [width, height] of [
      [390, 844],
      [1440, 900],
      [320, 568],
      [768, 1024],
    ]) {
      const p = await browser.newPage({
        viewport: { width, height },
        reducedMotion:
          width === 320 || width === 768 ? "reduce" : "no-preference",
      });
      const errors = [];
      p.on("pageerror", (e) => errors.push(String(e)));
      p.setDefaultTimeout(8000);
      await p.goto(process.env.TEST_URL || "http://127.0.0.1:3000/");
      await p.locator(".stage.ready").waitFor();
      await p.evaluate(() => document.fonts.ready);
      const visit = async (s) =>
        p
          .locator(s)
          .evaluate((el) =>
            el.scrollIntoView({ block: "center", behavior: "instant" }),
          );
      await visit(".intertitle");
      await p.locator('.intertitle[data-table="true"]').waitFor();
      const cuts = p.locator(".take-control button");
      await cuts.first().click();
      assert.equal(await cuts.first().getAttribute("aria-pressed"), "true");
      await cuts.last().click();
      assert.equal(await cuts.last().getAttribute("aria-pressed"), "true");
      await visit("#why");
      await p.waitForFunction(
        () => document.querySelector(".fader input").value === "100",
      );
      await p.locator(".compare-controls button").first().click();
      assert.equal(
        await p.locator(".match-grid").getAttribute("data-room"),
        "cafe",
      );
      await visit("#preview");
      const monitor = p.locator(".monitor");
      const camera = monitor.locator(".camera-switch");
      for (let i = 0; i < 4; i++) {
        await p.locator(".preview-figure .venue-buttons button").nth(i).click();
        await p.locator(".posters button").nth(i).click();
        for (let angle = 0; angle < 2; angle++) {
          const shot = monitor.locator(".room");
          await shot
            .locator("img:not(.cutout)")
            .first()
            .evaluate((el) => el.decode());
          const flags = await monitor.evaluate((node) => {
            const get = (s) => node.querySelector(s).getBoundingClientRect();
            const screen = get(".screen"),
              frame = node.getBoundingClientRect();
            const overlap = (s) => {
              const r = get(s);
              return (
                r.left < screen.right &&
                r.right > screen.left &&
                r.top < screen.bottom &&
                r.bottom > screen.top
              );
            };
            return [
              screen.width > 0 && screen.height > 0,
              screen.left >= frame.left &&
                screen.right <= frame.right &&
                screen.top >= frame.top &&
                screen.bottom <= frame.bottom,
              !overlap(".expand"),
              !overlap(".camera-switch"),
            ];
          });
          assert.deepEqual(
            flags,
            [true, true, true, true],
            JSON.stringify({ width, i, angle, flags }),
          );
          await camera.click();
        }
      }
      await monitor.locator(".expand").click();
      const theater = p.locator(".theater");
      await theater.locator(".camera-switch").click();
      await theater.locator(".negative").waitFor();
      await p.keyboard.press("Escape");
      await p.locator(".monitor .negative").waitFor();
      await visit("footer");
      await p.locator(".signature img").evaluate((el) => el.decode());
      assert.equal(
        await p.evaluate(() => document.documentElement.scrollWidth),
        width,
      );
      assert.deepEqual(errors, []);
      console.log(
        width,
        "— checked both story frames, context reveal, all eight ad placements, theater sync and signature",
      );
      await p.close();
    }
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
