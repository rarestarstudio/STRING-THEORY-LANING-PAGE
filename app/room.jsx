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
      src={url("/brand/wordmark.svg")}
      width="1524"
      height="432"
      alt="String Theory"
    />
  );
}
export function Ad({ index }) {
  const v = venues[index];
  return (
    <div className={"ad " + v.id} aria-hidden="true">
      <div className="ad-print">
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
        <div className="ad-caption">{v.product}</div>
      </div>
      <img alt="" className="cutout" src={url("/art/" + v.id + ".webp")} />
    </div>
  );
}
// Keep combining marks together when the advertiser enters a local name.
const letters = typeof Intl.Segmenter === "function"
  ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
  : null;
function initialOf(name) {
  const first = letters?.segment(name).containing(0)?.segment || Array.from(name)[0];
  return /^[a-z]$/.test(first) ? first.toUpperCase() : first;
}
export function Creative({ creative, play = false, still = false }) {
  if (!creative) return null;
  if (creative.kind === "sample")
    return <Ad key={creative.index} index={creative.index} />;
  if (creative.kind === "brand") {
    const initial = initialOf(creative.brand);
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
        <div
          className="brand-initial"
          key={initial}
          aria-hidden="true"
          data-wide={!/^[A-LN-VXYZ0-9]$/.test(initial)}
        >
          {initial}
        </div>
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
  loading = "lazy",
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
          loading={loading}
          decoding="async"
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
