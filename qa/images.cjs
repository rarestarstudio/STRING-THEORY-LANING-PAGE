const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const url = process.env.TEST_URL || "http://127.0.0.1:3000/";

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  try {
    for (const fallback of [false, true]) {
      const page = await browser.newPage({
        viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, reducedMotion: "reduce",
      });
      page.setDefaultTimeout(10000);
      const errors = [];
      page.on("pageerror", e => errors.push(e.message));
      if (fallback) {
        await page.route(/-(sm|portrait)\.webp$/, route => route.abort());
      }
      await page.goto(url);
      await page.locator(".stage.ready").waitFor();
      await page.locator(".intro-loader").waitFor({ state: "hidden" });
      for (const selector of [".pair-plates > img", ".terrace img", ".hill"]) {
        for (const img of await page.locator(selector).all()) {
          await img.scrollIntoViewIfNeeded();
          await page.waitForFunction(node => node.complete && node.naturalWidth > 0, await img.elementHandle());
          await img.evaluate(node => node.decode());
          const path = await img.evaluate(node => node.currentSrc);
          assert.match(path, /\.webp$/);
          if (selector !== ".terrace img")
            assert.equal(/-(sm|portrait)\.webp$/.test(path), !fallback, path);
        }
      }
      const hill = await page.locator(".hill").boundingBox();
      assert(Math.abs(hill.x + hill.width / 2 - 195) < 1);
      assert.deepEqual(errors, []);
      console.log("Responsive images decoded, centered footer, fallback =", fallback);
      await page.close();
    }
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    page.setDefaultTimeout(10000);
    await page.goto(url);
    await page.locator(".stage.ready").waitFor();
    await page.locator(".intro-loader").waitFor({ state: "hidden" });
    const row = page.locator(".network-row");
    await row.evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
    const next = page.locator(".network-controls button").last();
    for (let i = 0; i < 3; i++) await next.click();
    const at = position => page.waitForFunction(i => {
      const row = document.querySelector(".network-row");
      return Math.abs(row.scrollLeft - row.children[i].offsetLeft) < 2 &&
        row.children[i].dataset.current === "true";
    }, position);
    await at(3);
    const box = await row.boundingBox();
    const y = box.y + box.height / 2;
    await page.mouse.move(box.x + 70, y);
    await page.mouse.down();
    await page.mouse.move(box.x + 350, y, { steps: 8 });
    assert(await row.evaluate(el => el.scrollLeft < el.children[3].offsetLeft - 200));
    await page.mouse.up();
    await at(2);
    assert.notEqual(new URL(page.url()).hash, "#preview");
    console.log("Rapid next, pointer tracking and drag without opening preview passed");
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
