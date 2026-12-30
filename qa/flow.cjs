const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
  });
  try {
    const errors = [];
    const outgoing = [];
    const url = process.env.TEST_URL || "http://127.0.0.1:3000";
    const media = require("node:path").join(__dirname, "media");
    for (const width of [320, 390, 768, 1440]) {
      const page = await browser.newPage({
        viewport: { width, height: width > 650 ? 900 : 844 },
        reducedMotion: "reduce",
      });
      page.on("pageerror", (error) => errors.push(String(error)));
      page.on("request", (request) => {
        if (
          /^https?:/.test(request.url()) &&
          new URL(request.url()).origin !== new URL(url).origin
        )
          outgoing.push(request.url());
      });
      page.setDefaultTimeout(7000);
      await page.goto(url);
      await page.locator(".stage.ready").waitFor();
      await page.evaluate(() => document.fonts.ready);
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth),
        width,
        "Page overflow at " + width,
      );
      assert.equal(
        await page.evaluate(
          () => getComputedStyle(document.documentElement).scrollBehavior,
        ),
        "auto",
      );
      await page.locator(".track").getByRole("button", { name: /Gym/ }).click();
      await page.getByRole("heading", { name: /The last rep/ }).waitFor();
      await page.locator(".hero-actions .explore").click();
      await page.waitForURL("**/#why");
      await page.locator(".network-controls button").last().click();
      await page.waitForFunction(
        () => document.querySelector(".network-row").scrollLeft > 0,
      );
      await page.locator(".room-card").nth(1).click();
      await page.locator("#preview").waitFor();
      assert(
        (await page
          .locator(".preview-figure")
          .getByRole("button", { name: "Gym" })
          .getAttribute("aria-pressed")) === "true",
      );
      assert.equal(
        await page.locator(".monitor .room.alternate[data-place=gym]").count(),
        1,
        "Keep the gym camera angle from the venue gallery",
      );
      if (width !== 390 && width !== 1440) {
        await page.close();
        continue;
      }

      const tools = page.getByRole("group", {name:"Choose creative"});
      assert(await page.locator(".posters").isVisible());
      assert(await page.locator("#brand-text").isHidden());
      await tools.getByRole("button", {name: "Upload", exact: true}).click();
      assert(await page.locator(".file-drop").isVisible());
      assert(await page.locator(".posters").isHidden());
      await page.locator("input[type=file]").setInputFiles({
        name: "bad.txt",
        mimeType: "text/plain",
        buffer: Buffer.from("test"),
      });
      await page
        .locator(".media-status")
        .getByText("Choose an image or video.")
        .waitFor();
      await page
        .locator("input[type=file]")
        .setInputFiles(media + "/long.webm");
      await page
        .locator(".media-status")
        .getByText("Choose a video up to 10 seconds long.")
        .waitFor();
      await page.locator("input[type=file]").setInputFiles(media + "/test.jpg");
      await page.locator(".media-status").getByText("test.jpg").waitFor();
      assert(
        (
          await page.locator(".preview-figure .screen img").getAttribute("src")
        ).startsWith("blob:"),
      );
      await page
        .locator("input[type=file]")
        .setInputFiles(media + "/test.webm");
      await page.locator(".media-status").getByText("test.webm").waitFor();
      await page.waitForFunction(
        () => document.querySelector(".preview-figure video").readyState >= 2,
      );
      assert(
        await page
          .locator(".preview-figure video")
          .evaluate((video) => video.muted),
      );
      const watch = page.getByRole("button", { name: "Full screen" });
      await watch.click();
      const theater = page.getByRole("dialog");
      const close = theater.getByRole("button", { name: "Close" });
      await theater.waitFor();
      assert(await close.evaluate((node) => document.activeElement === node));
      await page.keyboard.press("Shift+Tab");
      assert(
        await theater.evaluate(
          (node) =>
            node.contains(document.activeElement) ||
            document.activeElement === document.body,
        ),
      );
      await theater.getByRole("button", { name: "Campus" }).click();
      await theater
        .getByRole("heading", { name: "Campus · After class" })
        .waitFor();
      await theater.getByRole("button", { name: "Switch view" }).click();
      await theater
        .getByRole("heading", { name: "Campus · Between classes" })
        .waitFor();
      await page.keyboard.press("Escape");
      await theater.waitFor({ state: "hidden" });
      await page.waitForFunction(
        () => document.activeElement === document.querySelector(".expand"),
      );
      await page.locator(".clear").click();
      assert(await watch.isDisabled());
      await page.locator(".posters button").first().click();
      assert(await watch.isEnabled());
      assert.equal(
        await page
          .locator('input[type="date"],input[type="email"],form')
          .count(),
        0,
      );
      const links = await page
        .locator("a")
        .evaluateAll((a) =>
          a
            .filter((el) =>
              /(?:Plan|Run|Book) a campaign/i.test(el.textContent),
            )
            .map((el) => el.getAttribute("href")),
        );
      assert.equal(links.length, 9);
      assert(links.every((h) => h === require("../app/portal-routes.mjs").PORTAL.booking));
      if (width === 390) {
        await page.locator(".mobile-nav").click();
        await page.locator('.navmenu a[href="#how"]').click();
        await page.waitForURL("**/#how");
        assert(!(await page.locator(".navmenu").isVisible()));
      }
      const steps = page.locator(".chapter-strip button");
      await page.locator("#how").scrollIntoViewIfNeeded();
      assert.equal(
        await page.locator(".picture").getAttribute("data-anim"),
        "still",
      );
      for (let i = 0; i < 4; i++) {
        await steps.nth(i).click();
        await page.locator('.picture[data-frame="' + i + '"]').waitFor();
        assert.equal(await steps.nth(i).getAttribute("aria-pressed"), "true");
      }
      const totals = [1090, 98, 42];
      for (let i = 0; i < 3; i++) {
        const select = page.locator(".totals button").nth(i);
        await select.click();
        assert.equal(await select.getAttribute("aria-pressed"), "true");
        const bars = page.locator(".bars button");
        let sum = 0;
        for (let day = 0; day < 7; day++) {
          await bars.nth(day).click();
          sum += Number(await bars.nth(day).locator("b").innerText());
          assert.equal(
            await bars.nth(day).getAttribute("aria-pressed"),
            "true",
          );
          assert(
            (await page.locator(".log-title").innerText()).includes(
              day + 7 + " DEC",
            ),
          );
          assert(
            (await page.locator(".log-code").innerText()).startsWith(
              ["PLY", "QR", "POS"][i],
            ),
          );
        }
        assert.equal(sum, totals[i]);
        assert.equal(
          Number((await select.locator("strong").innerText()).replace(",", "")),
          sum,
        );
      }
      const [download] = await Promise.all([
        page.waitForEvent("download"),
        page.locator(".export").click(),
      ]);
      const csv = await fs.readFile(await download.path(), "utf8");
      const rows = csv
        .trim()
        .split(/\r?\n/)
        .slice(1)
        .map((r) => r.split(","));
      assert.equal(rows.length, 7);
      for (let i = 0; i < 3; i++)
        assert.equal(
          rows.reduce((n, row) => n + Number(row[4 + i]), 0),
          totals[i],
        );
      assert(
        !csv.includes("test.webm") &&
          rows.every((row) => row[0] === "Illustrative"),
      );
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth),
        width,
      );
      await page.close();
    }
    assert.deepEqual(outgoing, []);
    assert.deepEqual(errors, []);
    console.log(
      "Passed phone and desktop layout, creative upload validation, theater and focus, outbound booking targets, reduced motion, walkthrough, 21 report selections, CSV agreement and network isolation.",
    );
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
