// The standalone demo embeds only full-size images. On the web the browser
// picks by rendered width and pixel density, including zoom and rotation.
import { url } from "./venues";

export function Still({ name, small, sizes, width, height, alt }) {
  const path = "/stills/" + name;
  const full = url(path + ".webp");
  const responsive = full.startsWith("/");
  return (
    <img
      src={full}
      srcSet={responsive ? path + "-sm.webp " + small + "w, " + full + " " + width + "w" : undefined}
      sizes={responsive ? sizes : undefined}
      width={width}
      height={height}
      loading="lazy"
      decoding="async"
      draggable={false}
      alt={alt}
      onError={({ currentTarget: img }) => {
        if (!img.currentSrc.endsWith("-sm.webp")) return;
        img.removeAttribute("srcset");
        img.src = full;
      }}
    />
  );
}
