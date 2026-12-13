import { venues, url } from "./venues";
export function Arrow({ children = "↗" }) {
  return (
    <svg
      aria-hidden="true"
      className="arrow"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children === "×" ? (
        <path d="M5 5l14 14M5 19L19 5" />
      ) : (
        <path
          transform={
            "rotate(" +
            ({ "↗": -45, "→": 0, "↓": 90, "↑": -90, "←": 180 }[children] ||
              0) +
            " 12 12)"
          }
          d="M3 12h18m-8-8 8 8-8 8"
        />
      )}
    </svg>
  );
}
export function Logo() {
  return (
    <img
      className="mark"
      src={url("/brand/wordmark.png")}
      width="250"
      height="68"
      alt="String Theory"
    />
  );
}
export function Ad({ index }) {
  const v = venues[index];
  return (
    <div className={"ad " + v.id} aria-hidden="true">
      <div className="disc"></div>
      <div className="ad-type">
        {
          [
            <>
              After
              <br />
              <i>Hours</i>
            </>,
            <>RE:FUEL</>,
            <>
              Gold
              <br />
              <i>Press</i>
            </>,
            <>
              NEW
              <br />
              DROP
            </>,
          ][index]
        }
      </div>
      <img alt="" className="cutout" src={url("/art/" + v.id + ".webp")} />
      <div className="ad-caption">{v.product}</div>
    </div>
  );
}
export function Creative({ creative, play = false, still = false }) {
  if (!creative) return null;
  if (creative.kind === "sample")
    return <Ad key={creative.index} index={creative.index} />;
  if (creative.kind === "brand") {
    const size = Math.min(
      24,
      100 /
        Math.max(
          ...creative.brand.split(/\s+/).map((word) => Array.from(word).length),
        ),
      60 / Math.sqrt(creative.brand.length),
    );
    return (
      <div className="brand-art" data-tone={creative.tone}>
        <svg
          className="brand-ribbon"
          viewBox="0 0 360 440"
          fill="none"
          stroke="var(--accent)"
          strokeWidth="3.5"
          aria-hidden="true"
        >
          {Array.from({ length: 30 }, (_, i) => (
            <ellipse
              key={i}
              cx={110 + i * 5}
              cy={178 + i * 3.1}
              rx="186"
              ry={80 + i}
              transform={
                "rotate(" +
                (i * 4.9 - 55) +
                " " +
                (110 + i * 5) +
                " " +
                (178 + i * 3.1) +
                ")"
              }
            />
          ))}
        </svg>
        <strong style={{ fontSize: size + "cqw" }} dir="auto">
          {creative.brand}
        </strong>
      </div>
    );
  }
  if (still && creative.kind === "video" && creative.poster)
    return <img src={creative.poster} alt="" />;
  return creative.kind === "video" ? (
    <video
      key={creative.url}
      src={creative.url}
      muted
      playsInline
      loop
      autoPlay={play}
      ref={(v) => {
        if (!v) return;
        if (play) v.play().catch(() => {});
        else v.pause();
      }}
      preload="metadata"
    />
  ) : (
    <img src={creative.url} alt="" />
  );
}
export function aperture([x, y, w, h]) {
  return {
    left: (100 * x) / 1672 + "%",
    top: (100 * y) / 941 + "%",
    width: (100 * w) / 1672 + "%",
    height: (100 * h) / 941 + "%",
  };
}
export function Room({
  venue,
  creative,
  play = false,
  still = false,
  className = "",
}) {
  return (
    <div className={"room " + className}>
      <div
        className="negative"
        key={creative?.kind === "video" ? "video" : venue.id}
      >
        <img
          className="photo"
          width={1672}
          height={941}
          alt={venue.alt}
          src={url("/stills/" + venue.id + ".webp")}
        />
        <div className="screen" style={aperture(venue.screen)}>
          <Creative creative={creative} play={play} still={still} />
        </div>
      </div>
    </div>
  );
}
