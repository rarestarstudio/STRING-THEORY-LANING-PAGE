// Capture the real rendered page. The Playwright clock fixes the film time between frames.
const fs = require("node:fs"),
  { chromium } = require("playwright");
const mobile = process.argv.includes("mobile"),
  dest = "/tmp/context-" + (mobile ? "mobile" : "wide");
fs.mkdirSync(dest, { recursive: true });
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
  });
  const width = mobile ? 390 : 1440,
    height = mobile ? 844 : 900;
  const p = await b.newPage({
    viewport: { width, height },
    deviceScaleFactor: mobile ? 2 : 1,
  });
  const date = new Date("2026-12-12T12:00:00Z");
  await p.clock.install({ time: date });
  await p.clock.pauseAt(new Date(+date + 15000));
  await p.goto(process.env.TEST_URL || "http://127.0.0.1:3000/", {
    waitUntil: "networkidle",
  });
  await p.clock.runFor(1400);
  await p.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      [...document.images].map((i) => {
        i.loading = "eager";
        return i.decode().catch(() => {});
      }),
    );
  });
  const c = await p.context().newCDPSession(p);
  const [limit, gallery, studio, studioEnd, film, report, detail, end] =
    await p.evaluate(() => {
      const s = (id) => document.querySelector(id),
        top = (id) => s(id).offsetTop,
        center = (id) => top(id) + (s(id).offsetHeight - innerHeight) / 2;
      return [
        s(".reel").offsetHeight - innerHeight,
        center("#why"),
        top("#preview"),
        Math.max(top("#preview"), top("#how") - innerHeight),
        center("#how"),
        top("#measurement"),
        Math.max(top("#measurement"), top(".closing") - innerHeight + 20),
        document.body.scrollHeight - innerHeight,
      ];
    });
  console.log({ limit, gallery, studio, studioEnd, film, report, detail, end });
  const ease = (x) => x * x * (3 - 2 * x);
  const keys = [
    [0, limit],
    [0.56, limit],
    [1.72, gallery],
    [3.88, gallery],
    [5, studio],
    [5.6, studio],
    [6.6, studioEnd],
    [7.5, studioEnd],
    [8.6, film],
    [21.2, film],
    [22.4, report],
    [23.1, report],
    [23.9, detail],
    [27.18, detail],
    [28.4, end],
    [30, end],
  ];
  let last = 0,
    data;
  const fps = 24;
  for (let k = 0; k < fps * 30; k++) {
    const t = k / fps;
    let i = 1;
    while (keys[i][0] < t) i++;
    const [st, from] = keys[i - 1],
      [fin, to] = keys[i];
    const y = Math.round(from + (to - from) * ease((t - st) / (fin - st)));
    await p.evaluate(
      ({ y, k }) => {
        if (y !== scrollY) {
          window.scrollTo(0, y);
          window.dispatchEvent(new Event("resize"));
        }
        const click = (s, i) => document.querySelectorAll(s)[i].click();
        if (k === 137) click(".posters button", 1);
        if (k === 151) click(".preview-figure .venue-buttons button", 1);
        if (k === 170) click(".preview-figure .venue-buttons button", 0);
        if (k === 573) click(".bars button", 3);
        if (k === 591) click(".totals button", 1);
        if (k === 619) click(".totals button", 2);
        if (k === 643) click(".bars button", 6);
      },
      { y, k },
    );
    const at = Math.round(((k + 1) * 1000) / fps);
    await p.clock.runFor(at - last);
    last = at;
    await p.evaluate((t) => {
      for (const a of document.getAnimations()) {
        if (
          a.timeline !== document.timeline ||
          a.playState === "finished" ||
          a.playState === "idle"
        )
          continue;
        if (a.__mark == null) {
          if (a.playState === "paused") continue;
          a.pause();
          a.__mark = t;
        }
        a.currentTime = (t - a.__mark) * 1000;
      }
    }, t);
    if (k % 72 === 0)
      console.log(
        k,
        await p.evaluate(() => [
          scrollY,
          document.querySelector(".picture").dataset.frame,
        ]),
      );
    const shot = await c.send("Page.captureScreenshot", {
      format: "jpeg",
      quality: 92,
      optimizeForSpeed: true,
      ...(mobile ? { clip: { x: 0, y, width, height, scale: 2 } } : {}),
    });
    data = Buffer.from(shot.data, "base64");
    fs.writeFileSync(dest + "/" + String(k).padStart(4, "0") + ".jpg", data);
  }
  await b.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
