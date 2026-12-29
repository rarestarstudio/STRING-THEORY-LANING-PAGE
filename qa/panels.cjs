// Some compositors report correct CSS corner positions but flatten the paint.
// Inspect a solid test frame in the screenshot against the measured TV edges.
const assert = require("node:assert/strict");
const playwright = require("playwright");
const plates = require("../app/second.json");
const engine = process.env.TEST_BROWSER || "chromium";

async function inspect(room, quad) {
  const image = await room.screenshot({ animations: "disabled" });
  return room.evaluate(async (room, { data, quad }) => {
    const frame = room.getBoundingClientRect();
    const photo = room.querySelector(".angle").getBoundingClientRect();
    const points = quad.map(([x, y]) => [
      photo.left - frame.left + x * photo.width,
      photo.top - frame.top + y * photo.height,
    ]);
    const edges = points.map(([x, y], i) => {
      const [u, v] = points[(i + 1) % 4];
      const length = Math.hypot(u - x, v - y);
      return [x, y, (u - x) / length, (v - y) / length];
    });
    const img = new Image();
    img.src = "data:image/png;base64," + data;
    await img.decode();
    const canvas = document.createElement("canvas");
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0);
    const pixels = ctx.getImageData(0, 0, img.width, img.height).data;
    let spill = 0, gap = 0, inside = 0;
    for (let y = 0; y < img.height; y++) {
      for (let x = 0; x < img.width; x++) {
        let distance = Infinity;
        for (const [u, v, dx, dy] of edges) {
          distance = Math.min(distance, dx * (y + .5 - v) - dy * (x + .5 - u));
        }
        // Ignore two CSS pixels of crop rounding and edge antialiasing.
        if (Math.abs(distance) < 2) continue;
        const j = (y * img.width + x) * 4;
        const testColour = pixels[j] > 50 && pixels[j + 1] < 30 && pixels[j + 2] > 50;
        if (distance > 0) {
          inside++;
          if (!testColour) gap++;
        } else if (testColour) spill++;
      }
    }
    return { gap, spill, inside };
  }, { data: image.toString("base64"), quad });
}

(async () => {
  const browser = await playwright[engine].launch({
    executablePath: process.env[engine.toUpperCase() + "_PATH"],
  });
  try {
    for (const [width, height] of [[1440, 900], [390, 844]]) {
      const page = await browser.newPage({
        viewport: { width, height }, reducedMotion: "reduce",
      });
      page.setDefaultTimeout(10000);
      await page.goto(process.env.TEST_URL || "http://127.0.0.1:3000");
      await page.locator(".stage.ready").waitFor();
      await page.evaluate(() => document.fonts.ready);
      await page.addStyleTag({ content: `
        .monitor .angle > img, .monitor .screen > *, .monitor .view-label,
        .monitor .view-actions { visibility: hidden !important; }
        .monitor .screen { background: #f0f !important; }
        .monitor .screen:after { content: none; }
      ` });
      const buttons = page.locator(".preview-figure .venue-buttons button");
      for (const [i, place] of ["cafe", "gym", "market", "campus"].entries()) {
        await buttons.nth(i).click();
        const room = page.locator(".monitor .alternate[data-place=" + place + "]");
        await room.locator(".angle > img").evaluate((img) => img.decode());
        const result = await inspect(room, plates[place].quad);
        assert(result.inside > 500, "Expected the whole display to be in view");
        assert.equal(result.gap + result.spill, 0,
          engine + " " + width + " " + place + " " + JSON.stringify(result));
      }
      console.log(engine, width, "all four angled screens passed the pixel check");
      await page.close();
    }
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
