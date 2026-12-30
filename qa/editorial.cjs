const assert = require("node:assert/strict");
const playwright = require("playwright");

const engine = process.env.TEST_BROWSER || "chromium";
const url = process.env.TEST_URL || "http://127.0.0.1:3000";
const booking = new URL(require("../app/portal-routes.mjs").PORTAL.booking, url).href;

async function check(browser, width, height) {
  const page = await browser.newPage({
    viewport: { width, height },
    reducedMotion: "no-preference",
  });
  const errors = [];
  page.setDefaultTimeout(10000);
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.status() + " " + r.url());
  });
  page.on("request", (r) => {
    if (/^https?:/.test(r.url()) && new URL(r.url()).origin !== new URL(url).origin)
      errors.push(r.url());
  });
  await page.goto(url, { waitUntil: "networkidle" });
  await page.locator(".stage.ready").waitFor();
  await page.evaluate(() => document.fonts.ready);
  await page.locator(".intro-loader").waitFor({ state: "hidden" });
  const seek = async (position) => page.evaluate(async (position) => {
    const stage = document.querySelector(".stage");
    const distance = document.querySelector(".reel").offsetHeight - stage.offsetHeight;
    scrollTo({ top: distance * position / 3, behavior: "instant" });
    dispatchEvent(new Event("resize"));
    await new Promise(requestAnimationFrame);
    await new Promise(requestAnimationFrame);
  }, position);

  for (const [position, venue] of [
    [.435, "cafe"], [.55, "gym"], [1.55, "market"], [2.55, "campus"],
  ]) {
    await seek(position);
    const frame = await page.locator(".burst").evaluate((node) => ({
      venue: node.dataset.venue,
      visible: getComputedStyle(node).opacity === "1",
      titlesFit: [...node.children].every((el) => {
        const range = document.createRange();
        range.selectNodeContents(el);
        const box = range.getBoundingClientRect();
        return box.left >= 0 && box.right <= innerWidth && box.top >= 0 && box.bottom <= innerHeight;
      }),
    }));
    assert.deepEqual(frame, { venue, visible: true, titlesFit: true }, width + " " + venue);
    const art = page.locator(".flying ." + venue + " .cutout");
    assert(await art.evaluate((img) => img.complete && img.naturalHeight > 600));
    const r = await art.boundingBox();
    assert(r.x >= -1 && r.x + r.width <= width + 1, "Product in frame at " + width);
  }

  await page.emulateMedia({ reducedMotion: "reduce" });
  await seek(.435);
  assert.equal(await page.locator(".burst").isVisible(), false);
  await seek(0);
  await page.locator(".hero-actions .explore").click();
  await page.waitForURL("**/#why");
  const index = page.locator(".venue-index");
  if (width >= 1080) {
    await index.getByRole("button", { name: "Supermarkets" }).focus();
    await page.keyboard.press("Enter");
  } else {
    for (const venue of ["gym", "market"]) {
      await page.getByRole("button", { name: "Next venues" }).click();
      await page.locator('.room-card[data-place="' + venue + '"][data-current=true]').waitFor();
    }
  }
  const market = page.locator('.room-card[data-place=market][data-current=true]');
  await market.waitFor();
  await market.click();
  await page.waitForURL("**/#preview");
  await page.locator(".monitor .room.alternate[data-place=market] .market").waitFor();
  await page.getByRole("button", { name: "Your brand", exact: true }).click();
  const field = page.locator("#brand-text");
  await field.fill("Local Coffee");
  const monogram = page.locator(".monitor .brand-initial");
  assert.equal(await monogram.textContent(), "L");
  await page.getByRole("button", { name: "Lime" }).click();
  await field.press("Enter");
  await page.locator(".theater[open] .brand-art[data-tone=Lime]").waitFor();
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => document.activeElement.id === "brand-text");
  await page.locator('.footer-index a[href="#why"]').click();
  await page.waitForURL("**/#why");
  await page.locator(".network-controls button").last().click();
  await page.locator('.room-card[data-place=campus][data-current=true]').click();
  await page.locator('.monitor .room:not(.alternate)').waitFor();
  assert.equal(await monogram.textContent(), "L");
  await page.locator('.footer-index a[href="#how"]').click();
  await page.waitForURL("**/#how");
  await page.locator(".chapter-strip button").last().click();
  assert.match(await page.locator("#how .stamp").innerText(), /Local Coffee.*Campus/i);
  for (const id of ["measurement", "preview"]) {
    await page.locator('.footer-index a[href="#' + id + '"]').click();
    await page.waitForURL("**/#" + id);
  }
  const actions = page.locator(".signature,.launch-link,.pill[href=\"" + require("../app/portal-routes.mjs").PORTAL.booking + "\"]");
  assert(await actions.count() >= 7);
  assert(await actions.evaluateAll((els, host) =>
    els.every((el) => el.href === host && el.referrerPolicy === "no-referrer"), booking));
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  assert.deepEqual(errors, []);
  await page.close();
  console.log(engine, width, "product transitions, reduced motion, gallery, poster, focus, booking preview and footer passed");
}

(async () => {
  const browser = await playwright[engine].launch({
    executablePath: process.env[engine.toUpperCase() + "_PATH"],
  });
  try {
    for (const [width, height] of [[1440, 900], [390, 844], [320, 568]]) {
      await check(browser, width, height);
    }
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
