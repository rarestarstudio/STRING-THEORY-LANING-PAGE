"use client";
import { useRef, useLayoutEffect } from "react";
import plates from "./second.json";
import { url } from "./venues";
import { Creative } from "./room";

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
  return (
    "matrix3d(" +
    [a, d, 0, g, b, e, 0, k, 0, 0, 1, 0, c, f, 0, 1].join(",") +
    ")"
  );
}

export function Perspective({
  venue,
  creative,
  play,
  still = false,
  className = "",
}) {
  const frame = useRef(null);
  const screen = useRef(null);
  const plate = plates[venue.id];
  useLayoutEffect(() => {
    const element = frame.current,
      ad = screen.current;
    const place = () => {
      ad.style.transform = matrix(
        plate.quad,
        element.clientWidth,
        element.clientHeight,
      );
    };
    const resize = new ResizeObserver(place);
    resize.observe(element);
    place();
    return () => resize.disconnect();
  }, [plate]);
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
          width={plate.width}
          height={plate.height}
        />
        <div className="screen" ref={screen}>
          <Creative creative={creative} play={play} still={still} />
        </div>
      </div>
    </div>
  );
}
