"use client";
import { useRef, useEffect, useState } from "react";
import { CampaignLink, Icon } from "./shared";
import { Creative, Room } from "./room";
import { Perspective } from "./perspective";
import { Signet } from "./thread";
import { venues, sample, url } from "./venues";
const venuesByArea = [
  {
    label: "Indiranagar café",
    roads: ["CMH ROAD", "12TH MAIN RD", "100 FEET ROAD", "DOUBLE ROAD"],
    route:
      "M-22 439L204 357L217 393Q219 399 224 397L301 368Q307 365 310 359L319 324",
    from: [74, 404],
    choose: "Choose an Indiranagar café where friends linger over coffee.",
    timing: [
      [
        18,
        "Evening",
        "Run the ad from 6 to 9 pm, while there’s still time to order dessert.",
      ],
      [
        18,
        "Evening",
        "Try 6 to 9 pm, when friends stop for coffee and something to share.",
      ],
    ],
  },
  {
    label: "Koramangala gym",
    roads: ["5TH MAIN", "80 FEET RD", "4TH CROSS", "6TH CROSS"],
    route: "M-20 306L104 261Q110 259 112 265L161 398Q163 403 170 400L319 324",
    from: [66, 275],
    choose:
      "Pick a Koramangala gym. Put your ad in sight of the benches between sets.",
    timing: [
      [
        6,
        "Morning",
        "Try 6 to 9 am, when people finish a workout on the way to work.",
      ],
      [
        8,
        "Morning",
        "Try 8 to 11 am, as the morning crowd cools down and heads for the exit.",
      ],
    ],
  },
  {
    label: "Jayanagar market",
    roads: ["9TH MAIN", "11TH MAIN", "27TH CROSS", "32ND CROSS"],
    route:
      "M662 233L509 289Q502 291 505 298L514 324Q516 331 510 333L351 391Q346 393 344 386L319 324",
    from: [604, 254],
    choose:
      "Choose a Jayanagar supermarket. Show your product beside the shelf where people compare it.",
    timing: [
      [
        16,
        "Evening",
        "Run from 4 to 7 pm, when shoppers pick up the ingredients for dinner.",
      ],
      [
        11,
        "Midday",
        "Try 11 am to 2 pm for shoppers deciding what to put in their basket.",
      ],
    ],
  },
  {
    label: "HSR campus",
    roads: ["14TH MAIN", "19TH MAIN RD", "27TH MAIN", "17TH CROSS"],
    route: "M209 493L184 424Q181 418 188 416L335 362Q341 360 338 354L319 324",
    from: [198, 463],
    choose:
      "Pick a campus in HSR Layout. Reach students as they make plans between classes.",
    timing: [
      [
        14,
        "Afternoon",
        "Try 2 to 5 pm on weekdays, when classes let out and friends meet up.",
      ],
      [
        15,
        "Afternoon",
        "Try 3 to 6 pm on weekdays, when students leave campus together.",
      ],
    ],
  },
];
const formatTime = (hour) =>
  (hour % 12 || 12) + (hour % 24 < 12 ? " am" : " pm");
function makePlan(index, chosen, alternate) {
  const venue = venues[index];
  const area = venuesByArea[index];
  const [start, part, caption] = area.timing[alternate ? 1 : 0];
  // Each example has a three-hour window on a twelve-hour dial.
  const base = start < 9 ? 0 : start < 12 ? 6 : 12;
  const end = start + 3;
  const slot =
    (start < 12 && end >= 12 ? formatTime(start) : start % 12 || 12) +
    " – " +
    formatTime(end);
  const creative = chosen ?? { ...sample, index };
  const isSample = creative.kind === "sample";
  const video = creative.kind === "video";
  const name = isSample
    ? venues[creative.index].campaign
    : creative.kind === "brand"
      ? creative.brand
      : video
        ? "Your video"
        : "Your image";
  const media = isSample
    ? "Portrait · 10 sec"
    : video
      ? creative.duration
        ? "Video · " + Number(creative.duration.toFixed(1)) + " sec"
        : "Video still"
      : creative.kind === "brand"
        ? "Brand poster"
        : "Still image";
  const artworkText = video
    ? "Check the first frame on a portrait display. The clip stays on your device."
    : creative.kind === "image"
      ? "Check the image against the portrait frame. Keep the offer clear at a glance."
      : creative.kind === "brand"
        ? "Check your name and colours at screen size before preparing the final artwork."
        : "Add a ten-second portrait spot. Make sure the product and offer are clear.";
  const frames = [
    [
      "Venue",
      "Pick a venue",
      isSample && index === 0 && creative.index === 0
        ? "For the After Hours sundae, choose an Indiranagar café where friends linger over coffee."
        : area.choose,
    ],
    ["Timing", "Set the hours", caption],
    ["Creative", "Add your creative", artworkText],
    [
      "Review",
      "Review the plan",
      "See your ad in the room. Check the location, schedule and artwork before booking.",
    ],
  ];
  return {
    venue,
    area,
    part,
    creative,
    frames,
    slot,
    name,
    media,
    alternate,
    weekdays: index === 3,
    base,
    start,
    isSample,
    Shot: alternate ? Perspective : Room,
    stamp: chosen ? "Example campaign" : "Sample campaign",
  };
}
const STEP = 3200,
  END = STEP * 4;

function VenueImage({ plan }) {
  const { venue, creative, Shot, alternate } = plan;
  return venue.id === "cafe" && !alternate ? (
    <img src={url("/stills/street.webp")} loading="lazy" alt="" />
  ) : (
    <Shot venue={venue} creative={creative} still />
  );
}

function VenuePlate({ plan }) {
  const { area } = plan;
  return (
    <div className="st-locator">
      <svg
        viewBox="0 0 640 470"
        preserveAspectRatio="xMidYMid slice"
        className="st-map"
        fill="none"
      >
        <defs>
          <pattern
            id="st-buildings"
            width="168"
            height="92"
            patternUnits="userSpaceOnUse"
          >
            <rect width="168" height="92" fill="#ebece8" />
            <path
              fill="#dcdfe1"
              d="M5 8H25V29H5z M28 5H49V29H28z M4 36H48V53H4z M8 57H23V80H8z M26 56H46V86H26z M63 4H84V32H63z M89 9H124V30H89z M133 6H156V30H133z M66 44H92V82H66z M99 46H133V63H99z M100 65H132V84H100z M139 45H157V73H139z"
            />
            <path
              stroke="#fafaf6"
              strokeWidth="6"
              d="M56 0V92M165 0V92M59 37H168M0 90H168"
            />
          </pattern>
          <pattern
            id="st-canopy"
            width="23"
            height="22"
            patternUnits="userSpaceOnUse"
          >
            <rect width="23" height="22" fill="#cddfd1" />
            <circle cx="5" cy="5" r="4" fill="#baced0" />
            <circle cx="16" cy="15" r="6" fill="#b7d4c0" />
          </pattern>
        </defs>
        <g transform="rotate(-20 320 235)">
          <rect
            x="-120"
            y="-120"
            width="880"
            height="710"
            fill="url(#st-buildings)"
          />
          <path
            d="M-55 108H650M-72 377H745M144 -130V610M502 -85V630"
            stroke="#d3d7dd"
            strokeWidth="23"
          />
          <path
            d="M-55 108H650M-72 377H745M144 -130V610M502 -85V630"
            stroke="#fffefa"
            strokeWidth="20"
          />
          <path
            d="M-15 200H145M-45 278H660M144 193H648M269 388V600M398 388V565"
            stroke="#fff"
            strokeWidth="11"
          />
          <g fill="url(#st-canopy)">
            <rect x="-18" y="121" width="68" height="71" rx="4" />
            <rect x="10" y="285" width="114" height="78" rx="6" />
            <rect x="521" y="200" width="91" height="72" rx="6" />
            <rect x="406" y="391" width="69" height="135" rx="4" />
            <rect x="330" y="39" width="105" height="51" rx="3" />
          </g>
          <path
            d="M30 223V350L75 313L109 348 M550 271L601 203"
            stroke="#f7faf5"
            strokeWidth="3"
          />
          <path
            d="M-10 59H404Q451 59 487 25L582 -70"
            stroke="#9cb4d9"
            strokeWidth="5"
          />
          <path
            d="M-10 59H404Q451 59 487 25L582 -70"
            stroke="#fff"
            strokeDasharray="8 4"
            strokeWidth="1.5"
          />
          <g
            fontFamily="DM, monospace"
            fontSize="11"
            fill="#535d69"
            textAnchor="middle"
            letterSpacing="1.35"
          >
            <text x="81" y="112">
              {area.roads[0]}
            </text>
            <text x="490" y="381">
              {area.roads[1]}
            </text>
            <text transform="translate(505 299) rotate(-90)">
              {area.roads[2]}
            </text>
            <text transform="translate(140 200) rotate(-90)">
              {area.roads[3]}
            </text>
          </g>
        </g>
        <path
          d={area.route}
          stroke="#fff"
          strokeWidth="10"
          strokeLinejoin="round"
        />
        <path
          className="st-path"
          d={area.route}
          stroke="#2044eb"
          strokeWidth="5"
          strokeLinejoin="round"
          strokeLinecap="round"
          pathLength="1"
        />
        <g fill="#2044eb" stroke="#fff" strokeWidth="3">
          <circle cx={area.from[0]} cy={area.from[1]} r="8" />
          <circle cx="319" cy="324" r="9" />
        </g>
      </svg>
      <div className="st-north">
        <svg viewBox="0 0 36 36">
          <circle cx="18" cy="18" r="17" fill="#fff" />
          <path d="M18 5L26 26L18 21L10 26Z" fill="#14263b" />
          <path d="M18 5L26 26L18 21Z" fill="#647692" />
        </svg>
      </div>
      <div className="st-beacon">
        <Icon name="pin" size="54%" />
      </div>
      <div className="st-venue-shot">
        <VenueImage plan={plan} />
        <div className="st-pin-label">
          <strong>{area.label}</strong>
          <span>Bengaluru</span>
        </div>
        <i>
          <Icon name="tick" size="64%" />
        </i>
      </div>
    </div>
  );
}

function SchedulePlate({ plan }) {
  const { start, base, part, slot, weekdays } = plan;
  return (
    <div className="st-hours">
      <VenueImage plan={plan} />
      <svg className="st-clock" viewBox="0 0 640 470" fill="none">
        <g stroke="white">
          {Array.from({ length: 73 }, (_, i) => (
            <path
              key={i}
              transform={"rotate(" + (i * 2.5 - 90) + " 320 284)"}
              d={"M320 55V" + (i % 6 === 0 ? 79 : 65)}
              opacity={i % 6 === 0 ? 1 : 0.64}
              strokeWidth={i % 6 === 0 ? 2.25 : 1.4}
            />
          ))}
        </g>
        <path
          d="M119 284a201 201 0 0 1 402 0"
          stroke="#fff"
          opacity=".45"
          strokeWidth="2"
        />
        <g transform={"rotate(" + (start - base - 6) * 15 + " 320 284)"}>
          <path
            className="st-clock-arc"
            d="M320 83a201 201 0 0 1 142.13 58.87"
            stroke="#809fff"
            strokeWidth="8"
            pathLength="1"
            strokeLinecap="round"
          />
          <g fill="white" stroke="#2044eb" strokeWidth="4">
            <circle cx="320" cy="83" r="10" />
            <circle className="st-dial-handle" cx="462.13" cy="141.87" r="10" />
          </g>
        </g>
        <g
          fill="white"
          fontFamily="DM, monospace"
          fontSize="15"
          textAnchor="middle"
          letterSpacing="1"
        >
          <text x="88" y="311">
            {formatTime(base).toUpperCase()}
          </text>
          <text x="552" y="311">
            {formatTime(base + 12).toUpperCase()}
          </text>
        </g>
      </svg>
      <div className="st-clock-caption">
        <span>{part} · IST</span>
        <b data-wide={slot.length > 9}>{slot}</b>
      </div>
      <div className="st-calendar">
        {["M", "T", "W", "T", "F", "S", "S"].map((day, i) => (
          <i key={i} data-off={weekdays && i > 4} style={{ "--d": i }}>
            {day}
          </i>
        ))}
      </div>
    </div>
  );
}

function CreativePlate({ plan }) {
  const { creative, isSample, name, media } = plan;
  return (
    <div className="st-artboard">
      <div className="st-proof">
        <Creative creative={creative} still />
        <i />
        <i />
        <i />
        <i />
        <span>9 : 16</span>
      </div>
      <div className="st-inspect">
        <svg viewBox="0 0 40 40" className="st-upload" fill="none">
          <circle cx="20" cy="20" r="19" fill="#2044eb" />
          <path
            d="m12 20 5.5 5.5L28 14"
            stroke="white"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength="1"
          />
        </svg>
        <strong dir="auto" data-long={name.length > 12}>
          {name}
        </strong>
        <small>{media}</small>
        {isSample ? (
          <>
            <div className="st-strip" data-art={venues[creative.index].id}>
              {Array.from({ length: 5 }, (_, i) => (
                <div key={i}>
                  <img
                    loading="lazy"
                    src={url("/art/" + venues[creative.index].id + ".webp")}
                    alt=""
                    style={{ "--frame": i }}
                  />
                </div>
              ))}
              <i />
            </div>
            <div className="st-tc">
              <span>00:00</span>
              <span>00:10</span>
            </div>
          </>
        ) : (
          <div className="st-local">
            <Icon name="screen" />
            <span>Portrait screen</span>
            <small>Local preview</small>
          </div>
        )}
      </div>
    </div>
  );
}
function ReviewPlate({ plan }) {
  const {
    venue,
    creative,
    Shot,
    area,
    name,
    slot,
    media,
    weekdays,
    alternate,
    isSample,
  } = plan;
  const [first, second] = name.split(" ");
  return (
    <div className="st-summary" data-angle={alternate}>
      <Shot venue={venue} creative={creative} still />
      <div className="st-plan">
        <div className="st-plan-category">
          {isSample ? "Sample plan" : "Your preview"}
        </div>
        <strong dir="auto" data-long={name.length > 12}>
          {isSample && second ? (
            <>
              {first} <em>{second}</em>
            </>
          ) : (
            name
          )}
        </strong>
        <div>
          <Icon name="pin" />
          {area.label}
        </div>
        <div>
          <Icon name="clock" />
          {slot} · {weekdays ? "Mon–Fri" : "Daily"}
        </div>
        <div>
          <Icon name="screen" />
          {media}
        </div>
      </div>
    </div>
  );
}
const plates = [VenuePlate, SchedulePlate, CreativePlate, ReviewPlate];
export default function Walkthrough({
  venue = 0,
  creative = sample,
  alternate = false,
}) {
  const plan = makePlan(venue, creative, alternate);
  const { frames } = plan;
  const section = useRef(null),
    elapsed = useRef(0),
    meter = useRef(null);
  const [frozen, setFrozen] = useState(false);
  const [frame, setFrame] = useState(0),
    [playing, setPlaying] = useState(false),
    [canRun, setCanRun] = useState(false),
    [finished, setFinished] = useState(false);
  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let inView = false;
    const visibility = () => setCanRun(inView && !document.hidden);
    const watch = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting && entry.intersectionRatio > 0.32;
        visibility();
      },
      { threshold: [0, 0.33, 0.55] },
    );
    const prefer = () => {
      setFrozen(reduce.matches);
      setPlaying(!reduce.matches);
    };
    prefer();
    watch.observe(section.current);
    document.addEventListener("visibilitychange", visibility);
    reduce.addEventListener("change", prefer);
    return () => {
      watch.disconnect();
      document.removeEventListener("visibilitychange", visibility);
      reduce.removeEventListener("change", prefer);
    };
  }, []);
  useEffect(() => {
    if (!playing || !canRun || finished) return;
    let start = performance.now() - elapsed.current,
      anim;
    function update(now) {
      const t = Math.max(0, Math.min(END, now - start));
      elapsed.current = t;
      const current = Math.min(frames.length - 1, Math.floor(t / STEP));
      setFrame(current);
      meter.current.style.transform = "scaleX(" + t / END + ")";
      if (t < END) anim = requestAnimationFrame(update);
      else {
        setFinished(true);
        setPlaying(false);
      }
    }
    anim = requestAnimationFrame(update);
    return () => cancelAnimationFrame(anim);
  }, [playing, canRun, finished]);
  function select(i, auto = false) {
    setFrozen(!auto);
    setFrame(i);
    elapsed.current = i * STEP;
    setPlaying(auto);
    setFinished(false);
    meter.current.style.transform = "scaleX(" + i / frames.length + ")";
  }
  function toggle() {
    setFrozen(false);
    setPlaying(!playing);
  }
  const action = finished ? "Replay" : playing ? "Pause" : "Play";
  function nextChapter(e, i) {
    const step = {
      ArrowRight: 1,
      ArrowLeft: -1,
      Home: -i,
      End: frames.length - 1 - i,
    }[e.key];
    if (step === undefined) return;
    e.preventDefault();
    const index = (i + step + frames.length) % frames.length;
    select(index);
    e.currentTarget.parentNode
      .querySelectorAll("button")
      [index].focus({ preventScroll: true });
  }
  // A horizontal drag only moves the visual. Native vertical scroll and
  // pinch zoom stay with the browser, and a cancelled swipe keeps its frame.
  const swipe = useRef(null);
  function startSwipe(e) {
    if (!e.isPrimary || e.button !== 0) return;
    const surface = e.currentTarget;
    swipe.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      width: surface.clientWidth,
      frame,
    };
    surface.setPointerCapture(e.pointerId);
  }
  function moveSwipe(e) {
    const drag = swipe.current;
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.x;
    if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - drag.y) * 1.6)
      return;
    const motion = Math.min(17, Math.max(-17, dx * 0.11));
    e.currentTarget.style.setProperty("--pan", motion + "px");
    e.currentTarget.dataset.moving = "true";
  }
  function endSwipe(e) {
    const drag = swipe.current;
    if (!drag || drag.id !== e.pointerId) return;
    swipe.current = null;
    e.currentTarget.style.removeProperty("--pan");
    delete e.currentTarget.dataset.moving;
    const dx = e.clientX - drag.x;
    if (
      e.type !== "pointerup" ||
      Math.abs(dx) < Math.min(55, drag.width * 0.12) ||
      Math.abs(dx) < Math.abs(e.clientY - drag.y) * 1.6
    )
      return;
    select((drag.frame + (dx < 0 ? 1 : -1) + frames.length) % frames.length);
  }
  return (
    <section id="how" tabIndex={-1} className="how" ref={section} aria-labelledby="how-title">
      <div className="wrap film-grid">
        <div className="film-heading">
          <div className="eyeline">
            <Signet />
            How booking works
          </div>
          <h2 id="how-title">
            From brief <br />
            to screen.
          </h2>
        </div>
        <div className="movie">
          <div
            className="picture"
            onPointerDown={startSwipe}
            onPointerMove={moveSwipe}
            onPointerUp={endSwipe}
            onPointerCancel={endSwipe}
            onLostPointerCapture={endSwipe}
            data-frame={frame}
            data-manual={frozen}
            data-anim={
              frozen || finished ? "still" : playing && canRun ? "run" : "wait"
            }
            aria-hidden="true"
          >
            {plates.map((Plate, i) => (
              <div className="st-reel-frame" key={i} data-current={frame === i}>
                <Plate plan={plan} />
              </div>
            ))}
          </div>
          <div className="transport">
            <button
              className="round"
              onClick={() => (finished ? select(0, true) : toggle())}
              aria-label={action + " walkthrough"}
              title={action}
            >
              <Icon name={action.toLowerCase()} size={17} />
            </button>
            <div
              className="chapter-strip"
              role="group"
              aria-label="Booking steps"
            >
              <div className="meter">
                <b ref={meter} />
              </div>
              {frames.map(([name], i) => (
                <button
                  key={name}
                  aria-pressed={i === frame}
                  onClick={() => select(i)}
                  onKeyDown={(event) => nextChapter(event, i)}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="film-caption">
          <div aria-live={playing ? "off" : "polite"} aria-atomic="true">
            <div key={frame} className="caption-body">
              <div className="stamp">
                {plan.stamp} <span>{plan.name} · {plan.venue.name}</span>
              </div>
              <h3>{frames[frame][1]}</h3>
              <p>{frames[frame][2]}</p>
            </div>
          </div>
          <CampaignLink variant="light" />
        </div>
      </div>
    </section>
  );
}
