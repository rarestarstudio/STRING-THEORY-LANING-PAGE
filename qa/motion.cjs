const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
  });
  try {
    const p = await b.newPage();
    p.setDefaultTimeout(10000);
    await p.goto(process.env.TEST_URL || "http://127.0.0.1:3000/");
    await p.locator(".stage.ready").waitFor();
    await p.evaluate(() => document.fonts.ready);
    const failures = [];
    const seek = async (t) =>
      p.evaluate((t) => {
        const stage = document.querySelector(".stage");
        window.scrollTo(
          0,
          ((document.querySelector(".reel").offsetHeight - stage.offsetHeight) *
            t) /
            3,
        );
        window.dispatchEvent(new Event("resize"));
      }, t);
    for (const [width, height] of [
      [320, 568],
      [375, 900],
      [390, 844],
      [414, 736],
      [720, 740],
      [768, 1024],
      [820, 720],
      [1024, 768],
      [1280, 720],
      [1440, 900],
      [1920, 1080],
      [2560, 1080],
      [844, 390],
    ]) {
      await p.setViewportSize({ width, height });
      for (let i of [0, 1, 2, 3]) {
        // At zero the pavilion covers the café. Enter the room before checking its crop.
        await seek(i === 0 ? 0.06 : i);
        const err = await p.evaluate(async (i) => {
          await new Promise(requestAnimationFrame);
          const box = (selector) =>
            document.querySelector(selector).getBoundingClientRect();
          const d = document
            .querySelectorAll(".flying")
            [i].getBoundingClientRect();
          const dock = document
            .querySelectorAll(".dock")
            [i].getBoundingClientRect();
          const a = box(".hero-actions"),
            h = box("header"),
            c = box(".intro-copy"),
            nav = box(".track"),
            list = [];
          if (Math.abs(d.x - dock.x) > 1.25 || Math.abs(d.y - dock.y) > 1.25)
            list.push("dock");
          if (d.left < 3 || d.right > innerWidth) list.push("screen edge");
          if (innerWidth <= 900 && innerWidth <= innerHeight) {
            if (d.bottom > c.top || d.left < innerWidth * .03) list.push("mobile display crop");
            if (Math.abs(d.width / d.height - 184 / 299) > .01) list.push("stretched TV");
          }
          if (c.top < h.bottom - 1) list.push("copy with header");
          if (c.bottom > a.top)
            list.push("buttons with copy " + Math.round(c.bottom - a.top));
          if (a.bottom > nav.top) list.push("nav with buttons");
          if (d.top < h.bottom - 1) list.push("screen with header");
          if (innerWidth / innerHeight > 1.1 && c.right > d.left)
            list.push("screen with copy " + Math.round(c.right - d.left));
          if (document.documentElement.scrollWidth > innerWidth)
            list.push("horizontal overflow");
          return list;
        }, i);
        if (err.length) failures.push([width, height, i, err]);
      }
    }
    assert.deepEqual(failures, []);
    console.log("Geometry passed at 13 viewport sizes");
    await p.setViewportSize({ width: 1440, height: 900 });
    await seek(0);
    await p.locator(".play").click();
    await p.waitForFunction(
      () => document.querySelector(".stage").dataset.cut === "true",
    );
    await p.locator(".play").click();
    const y = await p.evaluate(() => scrollY);
    await p.waitForTimeout(220);
    assert.equal(y, await p.evaluate(() => scrollY), "pause");
    await p.locator(".play").click();
    await p.waitForFunction(
      () =>
        document
          .querySelector(".track button:nth-child(2)")
          .getAttribute("aria-pressed") === "true",
    );
    await p.mouse.wheel(0, 200);
    await p.waitForFunction(
      () =>
        document.querySelector(".play").getAttribute("aria-pressed") ===
        "false",
    );
    await p.locator(".track button:nth-child(4)").click();
    await p.waitForFunction(
      () =>
        document
          .querySelector(".track button:nth-child(4)")
          .getAttribute("aria-pressed") === "true",
    );
    await p.locator(".arrows button:first-child").click();
    await p.waitForFunction(
      () =>
        document
          .querySelector(".track button:nth-child(3)")
          .getAttribute("aria-pressed") === "true",
    );
    await p.waitForTimeout(950);
    await p.locator('header a[href="#preview"]').click();
    await p.waitForURL("**/#preview");
    await p.waitForFunction(
      () => !document.documentElement.matches(":active-view-transition"),
    );
    await p.getByRole("button", { name: "Your brand", exact: true }).click();
    await p.locator("#brand-text").fill("Test Brand");
    await p.locator('[aria-label="Plum"]').click();
    assert.equal(
      await p.locator(".preview-figure .brand-art").getAttribute("data-tone"),
      "Plum",
    );
    await p.getByRole("button", { name: "Full screen" }).click();
    assert.equal(
      await p.locator(".theater .brand-art strong").textContent(),
      "Test Brand",
    );
    await p.keyboard.press("Escape");
    await p.addScriptTag({ path: require.resolve("axe-core/axe.min.js") });
    const violations = await p.evaluate(async () =>
      (
        await axe.run(document, {
          runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa"] },
        })
      ).violations.map((v) => [v.id, v.nodes.slice(0, 6).map((n) => n.target)]),
    );
    console.log("axe", JSON.stringify(violations));
    assert.deepEqual(violations, []);
    console.log(
      "Play and pause, wheel, direct jumps, previous, brand text, swatch and theater verified",
    );
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
