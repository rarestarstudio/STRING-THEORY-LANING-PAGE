const fs = require("node:fs"),
  path = require("node:path"),
  esbuild = require("esbuild");
const types = {
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".png": "image/png",
  ".woff2": "font/woff2",
};
const data = (name) =>
  "data:" +
  types[path.extname(name)] +
  ";base64," +
  fs.readFileSync("public" + name).toString("base64");
const media = {};
for (const folder of ["brand", "art", "stills"])
  for (const name of fs.readdirSync("public/" + folder)) {
    if (name.endsWith("-sm.webp")) continue;
    const key = "/" + folder + "/" + name;
    media[key] = data(key);
  }
const css = [
  "style",
  "polish",
  "booking",
  "evidence",
  "interaction",
  "finale",
  "preloader",
  "network",
  "comparison",
  "studio",
  "pavilion",
  "guides",
  "edition",
  "daylight",
  "type",
]
  .map((sheet) => fs.readFileSync("app/" + sheet + ".css", "utf8"))
  .join("\n")
  .replace(/url\((\/stills\/[^)]+)\)/g, (_, name) => "url(" + media[name] + ")")
  .replace(/url\((\/fonts\/[^)]+)\)/g, (_, name) => "url(" + data(name) + ")");
const bundle = esbuild.buildSync({
  stdin: {
    contents:
      "import {createRoot} from 'react-dom/client';import {SmoothScroll} from './app/smooth-scroll';import Experience from './app/experience';import {Preloader,startPreloader} from './app/preloader';Function(startPreloader)();createRoot(document.getElementById('app')).render(<><SmoothScroll/><Preloader/><Experience/></>);",
    loader: "jsx",
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  minify: true,
  jsx: "automatic",
  define: {
    "process.env.NODE_ENV": '"production"',
    "process.env.NEXT_PUBLIC_BOOKING_ENABLED": JSON.stringify(process.env.NEXT_PUBLIC_BOOKING_ENABLED || ""),
    "process.env.NEXT_PUBLIC_BOOKING_ORIGIN": JSON.stringify(process.env.NEXT_PUBLIC_BOOKING_ORIGIN || ""),
    "process.env.NEXT_PUBLIC_BOOKING_OFFLINE": '"true"',
  },
}).outputFiles[0].text;
const html =
  '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>String Theory | Digital Ambient Media</title><link rel="icon" href="' +
  media["/brand/icon.png"] +
  '"><style>' +
  fs.readFileSync("node_modules/lenis/dist/lenis.css","utf8") +
  css +
  '</style><body><div id="app"></div><script>window.__assets=' +
  JSON.stringify(media) +
  ";" +
  bundle.replace(/<\/script/gi, "<\\/script") +
  "</script></body></html>";
fs.writeFileSync(process.argv[2] || "String-Theory-Context.html", html);
