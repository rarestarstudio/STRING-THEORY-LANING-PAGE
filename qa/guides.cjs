const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const origin = new URL(process.env.TEST_URL || "http://127.0.0.1:3000").origin;
const booking = require("../app/portal-routes.mjs").PORTAL.booking;
const routes = ["/advertisers/", "/venue-partners/", "/how-it-works/"];

async function downloadText(page, label) {
  const [file] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("link", { name: label }).click(),
  ]);
  return fs.readFile(await file.path(), "utf8");
}

async function run(browser, width, height) {
  const p = await browser.newPage({
    viewport: { width, height },
    reducedMotion: width === 390 ? "reduce" : "no-preference",
  });
  const errors = [];
  p.on("pageerror", e => errors.push(e.message));
  p.on("response", r => { if (r.status() >= 400) errors.push(r.url()); });
  p.on("request", r => {
    if (r.method() !== "GET" || (r.url().startsWith("http") && new URL(r.url()).origin !== origin))
      errors.push(r.url());
  });
  p.setDefaultTimeout(15000);
  await p.goto(origin + "/");
  await p.locator(".stage.ready").waitFor();
  if (width < 800) {
    await p.locator(".mobile-nav").click();
    await p.locator(".navmenu .guide-links a").first().click();
  } else {
    await p.locator("header .menu-link").click();
    await p.locator(".navmenu .guide-links").waitFor();
    await p.keyboard.press("Escape");
    await p.locator(".navmenu").waitFor({state:"hidden"});
    assert(await p.locator("header .menu-link").evaluate(el => el === document.activeElement));
    await p.locator("header .menu-link").click();
    await p.locator(".navmenu .guide-links a").first().click();
  }
  for (const [i, route] of routes.entries()) {
    if (i) await p.locator('.guide-links a[href="' + route + '"]').click();
    await p.waitForURL(origin + route);
    await p.evaluate(() => document.fonts.ready);
    assert.equal(await p.locator("h1").count(), 1);
    assert.equal(await p.locator(".guide-mast .pill").getAttribute("href"), booking);
    assert.equal(await p.locator(".guide-links [aria-current]").getAttribute("href"), route);
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width, route);
    await p.addScriptTag({path: require.resolve("axe-core/axe.min.js")});
    const issues = await p.evaluate(async () => (await axe.run(document, {
      runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21aa"]},
    })).violations.map(v=>[v.id,v.nodes.slice(0,3).map(n=>n.target)]));
    if (issues.length) errors.push([route, issues]);
    if (i === 0) {
      for (const [n, id] of ["cafe","gym","market","campus"].entries()) {
        await p.locator(".product-rail button").nth(n).click();
        await p.locator('.ad-scene [data-place="' + id + '"]').waitFor();
        assert.equal(await p.locator(".brief-pad .ink-link").getAttribute("href"), "/?venue="+id+"#preview");
      }
      await p.locator(".brief-pad input").first().fill("Local clothing line");
      await p.locator(".product-rail button").nth(0).click();
      await p.locator(".product-rail button").last().click();
      assert.match(await downloadText(p, "Download brief"), /Local clothing line/);
    } else if (i === 1) {
      await p.locator(".site-visit label").first().click();
      await p.locator(".site-choices button").last().click();
      assert.equal(await p.locator("input:checked").count(), 0);
      await p.locator(".site-choices button").first().click();
      assert.equal(await p.locator("input:checked").count(), 1);
      const checklist = await downloadText(p, "Save checklist");
      assert.match(checklist, /\[Reviewed\] Sightline/);
      assert.match(checklist, /\[To review\] Permission/);
    } else {
      await p.locator(".campaign-title .ink-link").click();
      await p.waitForURL("**#steps");
      assert.equal(await p.locator(".campaign-essay li").count(), 5);
    }
    console.log(width, route, "checked");
  }
  await p.locator('.guide-links a[href="/advertisers/"]').click();
  await p.locator(".product-rail button").nth(2).click();
  await p.locator(".brief-pad .ink-link").click();
  await p.waitForURL("**/?venue=market#preview");
  await p.locator('.monitor [data-place="market"] .market').waitFor();
  await p.waitForFunction(()=>document.querySelector("#preview").getBoundingClientRect().top < innerHeight);
  assert.deepEqual(errors, []);
  console.log(width, "venue handoff, accessibility, downloads and local-only interaction passed");
  await p.close();
}

(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH || undefined});
  try {
    for (const [w,h] of [[1440,900],[390,844]]) await run(browser,w,h);
  } finally { await browser.close(); }
})().catch(e => {console.error(e);process.exitCode=1;});
