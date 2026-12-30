const { chromium } = require("playwright");
const assert = require("node:assert/strict");

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  try {
    const page = await browser.newPage({
      viewport: { width: 390, height: 794 }, hasTouch: true, isMobile: true,
    });
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.goto(process.env.TEST_URL || "http://127.0.0.1:3000/");
    await page.locator(".stage.ready").waitFor();
    await page.locator(".intro-loader").waitFor({ state: "hidden" });
    await page.waitForSelector("html.lenis");
    // At the reported phone size the browser chrome can take 106 CSS pixels.
    // Plain viewport resizing alone leaves 100svh and 100dvh identical.
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Emulation.setSmallViewportHeightDifferenceOverride", { difference: 106 });
    for (const stop of [0, .09, .464, 1, 1.464, 2, 2.464, 3]) {
      const bounds = await page.evaluate(async position => {
        const stage = document.querySelector(".stage");
        const travel = stage.parentElement.offsetHeight - stage.offsetHeight;
        scrollTo(0, travel * position / 3);
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        const style = selector => getComputedStyle(stage.querySelector(selector));
        return {
          gap: innerHeight - stage.getBoundingClientRect().bottom,
          cut: stage.dataset.cut === "true",
          logo: style("header .mark").filter,
          menu: style(".mobile-nav span").backgroundColor,
          timeline: style(".track button").color,
        };
      }, stop);
      assert(Math.abs(bounds.gap) <= 1, JSON.stringify({ stop, bounds }));
      if (stop > 0) {
        assert.equal(bounds.logo, "brightness(0)");
        assert.equal(bounds.menu, "rgb(0, 0, 0)");
        assert.equal(bounds.timeline, bounds.cut ? "rgb(255, 255, 255)" : "rgb(0, 0, 0)");
      }
    }
    await page.evaluate(() => scrollBy(0, 120));
    const gap = await page.evaluate(() =>
      document.querySelector("#comparison").getBoundingClientRect().top -
      document.querySelector(".stage").getBoundingClientRect().bottom);
    assert(Math.abs(gap) < 1);
    await page.keyboard.press("Home");
    await page.waitForFunction(() => scrollY === 0);
    await page.mouse.move(170, 410);
    await page.mouse.wheel(0, 260);
    await page.waitForFunction(() => scrollY > 0 && document.documentElement.classList.contains("lenis-smooth"));
    await page.evaluate(() => {
      const tabs = document.querySelectorAll(".track button");
      for (const index of [3, 0, 2, 1, 3]) tabs[index].click();
    });
    await page.locator(".track button:nth-child(4)[aria-pressed=true]").waitFor();
    await page.waitForTimeout(450);
    assert.equal(await page.locator(".track button[aria-pressed=true]").getAttribute("aria-label"), "Campus, Between classes");
    await page.locator(".mobile-nav").click();
    await page.locator(".navmenu a[href='#preview']").click();
    await page.waitForURL("**#preview");
    await page.waitForFunction(() => Math.abs(document.querySelector("#preview").getBoundingClientRect().top) < 2);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.waitForSelector("html:not(.lenis)");
    await page.locator(".toplink").click();
    await page.waitForFunction(() => scrollY === 0);
    await page.locator(".track button").nth(1).click();
    assert.equal(await page.locator(".stage").getAttribute("data-cut"), "false");
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.waitForSelector("html.lenis");
    assert.deepEqual(errors, []);
    console.log("Toolbar gap, all cuts, header contrast, wheel, rapid jumps, menu, keyboard and motion preference passed");
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
