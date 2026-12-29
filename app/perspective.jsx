"use client";
import { useRef, useLayoutEffect } from "react";
import plates from "./second.json";
import { url } from "./venues";
import { Creative } from "./room";

// Anchor the projection inside the panel. A separate aperture clips the
// rendered layer even when a browser flattens the 3D transform while painting.
const panels = Object.fromEntries(
  Object.entries(plates).map(([id, { quad }]) => {
    const cx = quad.reduce((sum, [x]) => sum + x / 4, 0);
    const cy = quad.reduce((sum, [, y]) => sum + y / 4, 0);
    const outline = quad.map(([x, y]) => x * 100 + "% " + y * 100 + "%");
    return [
      id,
      {
        origin: { left: cx * 100 + "%", top: cy * 100 + "%" },
        local: quad.map(([x, y]) => [x - cx, y - cy]),
        clipPath: "polygon(" + outline.join(",") + ")",
      },
    ];
  }),
);

// Solve the four corner correspondences as a projective transform. Work in
// photo space so the bezel remains intact even on the most oblique campus wall.
function matrix(quad, w, h) {
  const rows = [];
  const paper = [
    [0, 0],
    [360, 0],
    [360, 640],
    [0, 640],
  ];
  for (let i = 0; i < 4; i++) {
    const [x, y] = paper[i],
      [u, v] = quad[i],
      X = u * w,
      Y = v * h;
    rows.push(
      [x, y, 1, 0, 0, 0, -X * x, -X * y, X],
      [0, 0, 0, x, y, 1, -Y * x, -Y * y, Y],
    );
  }
  for (let j = 0; j < 8; j++) {
    let n = j;
    for (let i = j + 1; i < 8; i++)
      if (Math.abs(rows[i][j]) > Math.abs(rows[n][j])) n = i;
    [rows[j], rows[n]] = [rows[n], rows[j]];
    const divisor = rows[j][j];
    if (!divisor) return "none";
    for (let k = j; k <= 8; k++) rows[j][k] /= divisor;
    for (let i = 0; i < 8; i++)
      if (i !== j) {
        const m = rows[i][j];
        for (let k = j; k <= 8; k++) rows[i][k] -= m * rows[j][k];
      }
  }
  const [a, b, c, d, e, f, g, k] = rows.map((r) => r[8]);
  // Normalizing the closest corner to w = 1 keeps even a flat rendering
  // large enough to cover the aperture. Perspective division cancels it.
  const minW = 1 + Math.min(0, 360 * g) + Math.min(0, 640 * k);
  const values = [a, d, 0, g, b, e, 0, k, 0, 0, 1, 0, c, f, 0, 1];
  return "matrix3d(" + values.map((v) => v / minW).join(",") + ")";
}

export function Perspective({
  venue,
  creative,
  play,
  still = false,
  loading = "lazy",
  className = "",
}) {
  const frame = useRef(null);
  const screen = useRef(null);
  const plate = plates[venue.id];
  const panel = panels[venue.id];
  useLayoutEffect(() => {
    const element = frame.current,
      ad = screen.current;
    const place = (w, h) => {
      if (w && h) ad.style.transform = matrix(panel.local, w, h);
    };
    const resize = new ResizeObserver(([{ contentRect }]) =>
      place(contentRect.width, contentRect.height),
    );
    resize.observe(element);
    place(element.clientWidth, element.clientHeight);
    return () => resize.disconnect();
  }, [panel]);
  return (
    <div
      className={"room alternate " + className}
      data-place={venue.id}
      style={{ "--ratio": plate.width / plate.height }}
    >
      <div className="angle" ref={frame}>
        <img
          src={url("/stills/second-" + venue.id + ".webp")}
          alt={plate.alt}
          loading={loading}
          width={plate.width}
          height={plate.height}
        />
        <div className="aperture" style={{ clipPath: panel.clipPath }}>
          <div className="screen" ref={screen} style={panel.origin}>
            <Creative creative={creative} play={play} still={still} />
          </div>
        </div>
      </div>
    </div>
  );
}
