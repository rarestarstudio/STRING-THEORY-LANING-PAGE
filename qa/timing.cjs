const { chromium } = require("playwright");
const assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
  });
  try {
    const p = await b.newPage();
    const date = new Date("2026-12-10T10:00:00Z");
    await p.clock.install({ time: date });
    await p.clock.pauseAt(new Date(+date + 10000));
    await p.goto(process.env.TEST_URL || "http://127.0.0.1:3000/", {
      waitUntil: "networkidle",
    });
    await p.clock.runFor(1300);
    const go = async (id) => {
      await p.evaluate(
        (id) => document.querySelector(id).scrollIntoView({ block: "center" }),
        id,
      );
      // IntersectionObserver runs outside the simulated animation clock.
      const phase = id === "#how" ? "run" : "wait";
      await p.locator(`.picture[data-anim="${phase}"]`).waitFor({timeout: 5000});
    };
    const frame = () => p.locator(".picture").getAttribute("data-frame");
    const toggle = () =>
      p
        .locator(".transport button")
        .first()
        .evaluate((b) => b.click());
    for (let [w, h] of [
      [320, 568],
      [390, 844],
      [768, 1024],
      [1366, 768],
      [1440, 900],
    ]) {
      await p.setViewportSize({ width: w, height: h });
      const rect = await p.locator("#how").boundingBox();
      console.log(w, ":", rect.height);
      assert(rect.height <= h + 1, "Walkthrough fit " + w);
    }
    await go("#how");
    await p.clock.runFor(3660);
    assert.equal(await frame(), "1");
    await toggle();
    await p.clock.runFor(4210);
    assert.equal(await frame(), "1");
    await toggle();
    await p.clock.runFor(3250);
    assert.equal(await frame(), "2");
    await go(".closing");
    await p.clock.runFor(4000);
    assert.equal(await frame(), "2");
    await go("#how");
    await p.clock.runFor(7100);
    assert.equal(await frame(), "3");
    assert.equal(
      await p.locator(".transport button").first().getAttribute("aria-label"),
      "Replay walkthrough",
    );
    await toggle();
    await p.clock.runFor(450);
    assert.equal(await frame(), "0");
    console.log(
      "Automatic film, pause, resume, offscreen suspension, completion and replay passed.",
    );
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
