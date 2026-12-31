const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const url = process.env.TEST_URL || "http://127.0.0.1:3000/";

async function run(browser, width, height) {
  const mobile = width / height <= 1.1;
  const page = await browser.newPage({
    viewport: { width, height },
    hasTouch: mobile,
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(7000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(url);
  await page.locator(".stage.ready").waitFor();
  await page.evaluate(() => document.fonts.ready);
  assert.match(await page.locator("h1:visible").innerText(), /Show your ad\s+on indoor screens\./);

  for (let i = 0; i < 4; i++) {
    await page.locator(".track button").nth(i).click();
    const pin = page.locator(".pin");
    await pin.click();
    const tip = page.locator("#venue-tip");
    await tip.waitFor();
    const r = await tip.boundingBox();
    assert(
      r.x >= -1 &&
        r.y >= -1 &&
        r.x + r.width <= width + 1 &&
        r.y + r.height <= height + 1,
      JSON.stringify({ width, height, i, r }),
    );
    await page.keyboard.press("Escape");
    await tip.waitFor({ state: "hidden" });
    assert(await pin.evaluate((node) => node === document.activeElement));
  }
  if (mobile) {
    // Horizontal swipe back through one scene without steering vertical scroll.
    const client = await page.context().newCDPSession(page);
    const touch = (type, x, y) =>
      client.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: type === "touchEnd" ? [] : [{ x, y }],
      });
    await touch("touchStart", width * 0.24, height * 0.26);
    await touch("touchMove", width * 0.6, height * 0.26);
    await touch("touchEnd");
    await page
      .locator('.track button:nth-child(3)[aria-pressed="true"]')
      .waitFor();
    await page.locator(".mobile-nav").click();
    await page.locator('.navmenu a[href="#why"]').click();
  } else await page.locator('nav a[href="#why"]').click();
  await page.locator('#comparison').scrollIntoViewIfNeeded();
  const slider = page.locator(".fader input");
  const location = () => slider.getAttribute("aria-valuetext");
  await slider.focus();
  await page.keyboard.press("ArrowLeft");
  assert.match(await location(), /Café/);
  const fixed = page.locator(".pair-plates .screen");
  const first = await fixed.boundingBox();
  await page.keyboard.press("ArrowRight");
  assert.match(await location(), /Gym/);
  assert.deepEqual(await fixed.boundingBox(), first);
  const photo = page.locator(".pair-photo");
  await photo.scrollIntoViewIfNeeded();
  const box = await photo.boundingBox();
  const xy = (f) => [box.x + box.width * f, box.y + box.height * 0.5];
  await page.mouse.move(...xy(0.9));
  await page.mouse.down();
  await page.mouse.move(...xy(0.45), { steps: 8 });
  assert.equal(
    await page.locator(".compare").getAttribute("data-drag"),
    "true",
  );
  await page.mouse.move(...xy(0.15), { steps: 3 });
  await page.mouse.up();
  assert.match(await location(), /Café/);
  await slider.scrollIntoViewIfNeeded();
  const track = await slider.boundingBox();
  const y = track.y + track.height * 0.5;
  await page.mouse.move(track.x + 23, y);
  await page.mouse.down();
  await page.mouse.move(track.x + track.width - 20, y, { steps: 9 });
  await page.mouse.up();
  assert.equal(await slider.inputValue(), "100");
  assert.match(await location(), /Gym/);
  await page.locator(".to-lab").click();
  await page.locator(".preview-figure .gym").waitFor();
  assert.equal(await page.locator(".view-label strong").innerText(), "Gym");
  const ideas = new Set();
  for (let p = 0; p < 4; p++) {
    await page.locator(".posters button").nth(p).click();
    for (let v = 0; v < 4; v++) {
      await page
        .locator(".preview-figure .venue-buttons button")
        .nth(v)
        .click();
      ideas.add(await page.locator(".cue em").innerText());
    }
  }
  assert.equal(ideas.size, 16);
  await page.getByRole("button", { name: "Your brand", exact: true }).click();
  await page.locator("#brand-text").fill("Example");
  await page.keyboard.press("Enter");
  await page.locator(".theater[open]").waitFor();
  await page.keyboard.press("Escape");
  await page.locator(".theater[open]").waitFor({ state: "hidden" });
  assert.equal(
    await page.evaluate(() => document.documentElement.scrollWidth),
    width,
  );
  assert.deepEqual(errors, []);
  console.log(
    "Venue notes, navigation, comparison, copy and theater passed",
    width,
    height,
  );
  await page.close();
}

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
  });
  try {
    for (const [w, h] of [
      [390, 844],
      [320, 568],
      [1440, 900],
      [1024, 768],
      [768, 1024],
    ])
      await run(browser, w, h);
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
