"use client";
import { useEffect, useRef, useState } from "react";
import { CampaignLink, LOGIN_URL } from "./shared";
import { Ad, Arrow, Logo } from "./room";
import { GuideLinks } from "./guide-links";
import { venues, url } from "./venues";
const clamp = (n) => Math.max(0, Math.min(1, n));
const mix = (a, b, f) => a + (b - a) * f;
const ease = (n, a = 0, b = 1) => {
  const t = clamp((n - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const px = (x) => x.toFixed(2) + "px";
const modes = [
  "At the table",
  "Between sets",
  "At the shelf",
  "Between classes",
];
const NUM = venues.length - 1;
// Both daylight diptychs share one aperture in each 1254 × 627 frame.
// The same normalized coordinates drive the physical TV and animated ad.
const tv = { left: 668 / 1254, top: 98 / 627, width: 184 / 1254, height: 299 / 627 };
const windowBox = Object.fromEntries(Object.entries(tv).map(([k,v]) => [k, v * 100 + "%"]));
const centerX = tv.left + tv.width / 2, centerY = tv.top + tv.height / 2;

const notes = [
  [
    "One brownie, two spoons?",
    "Catch the table before the bill arrives. Show the sundae they can order right here.",
  ],
  [
    "Cold shakes at reception.",
    "A workout just ended. Show the flavour and point to the fridge on the way out.",
  ],
  [
    "Making dosas tonight?",
    "Match the oil to a dish the shopper knows. Show the very bottle on the shelf.",
  ],
  [
    "The drop is around the corner.",
    "Give friends a place to go after class. Put the pop-up location and closing time on screen.",
  ],
];

function VenueNote({ index, onTry, stop }) {
  const [open, setOpen] = useState(false);
  const root = useRef(null);
  const trigger = useRef(null);
  useEffect(() => {
    if (!open) return;
    function close() {
      setOpen(false);
    }
    function escape(e) {
      if (e.key === "Escape") {
        setOpen(false);
        trigger.current?.focus({ preventScroll: true });
      }
    }
    function outside(e) {
      if (!root.current?.contains(e.target)) close();
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    document.addEventListener("focusin", outside);
    window.addEventListener("scroll", close, { passive: true });
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
      document.removeEventListener("focusin", outside);
      window.removeEventListener("scroll", close);
    };
  }, [open]);
  return (
    <div className="venue-note" ref={root}>
      <button
        ref={trigger}
        className="pin"
        type="button"
        aria-label={"Why this ad works here · " + venues[index].name}
        aria-expanded={open}
        aria-controls="venue-tip"
        onClick={() => {
          stop();
          setOpen(!open);
        }}
      >
        <span aria-hidden="true">+</span>
        <small aria-hidden="true">Why here?</small>
      </button>
      <div id="venue-tip" hidden={!open}>
        <div className="tag">
          {venues[index].name} · {venues[index].moment}
        </div>
        <strong>{notes[index][0]}</strong>
        <p>{notes[index][1]}</p>
        <a
          href="#preview"
          onClick={() => {
            setOpen(false);
            onTry();
          }}
        >
          Try this venue <Arrow>↓</Arrow>
        </a>
      </div>
    </div>
  );
}

export default function Reel({ onTry }) {
  const rail = useRef(null),
    control = useRef({}),
    menu = useRef(null);
  const [active, setActive] = useState(0),
    [playing, setPlaying] = useState(false);
  useEffect(() => {
    const host = rail.current,
      stage = host.querySelector(".stage"),
      $ = (s) => stage.querySelector(s),
      all = (s) => [...stage.querySelectorAll(s)];
    const photos = all(".still"),
      posters = all(".flying"),
      texts = all(".message"),
      fills = all(".track b");
    const pin = $(".venue-note"),
      iris = $(".iris"),
      burst = $(".burst"),
      words = all(".big-word"),
      intro = $(".intro-copy");
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    let last = -1,
      W,
      H,
      limit,
      geometry,
      origin,
      progress = 0,
      raf = 0,
      player = 0,
      paused = true,
      cafeChosen = false,
      pendingCut;
    const measure = () => {
      W = stage.clientWidth;
      H = stage.getBoundingClientRect().height;
      const bounds = host.getBoundingClientRect();
      origin = window.scrollY + bounds.top;
      limit = Math.max(1, bounds.height - H);
      geometry = photos.map((photo) => {
        // Computed layout stays in unscaled CSS pixels even during a camera push.
        const style = getComputedStyle(photo);
        const width = parseFloat(style.width);
        const height = parseFloat(style.height);
        return {
          cw: tv.width * width,
          ch: tv.height * height,
          cx: parseFloat(style.left) + centerX * width,
          cy: parseFloat(style.top) + centerY * height,
        };
      });
      const diameter = 2.25 * Math.hypot(W, H);
      Object.assign(iris.style, { width: px(diameter), height: px(diameter) });
      cancelAnimationFrame(raf);
      draw();
      stage.classList.add("ready");
    };
    function draw(now) {
      raf = 0;
      let p = clamp((window.scrollY - origin) / limit) * NUM;
      // Lenis eases the wheel once. Touch and keyboard follow native scroll.
      progress = p;
      const inside = cafeChosen || p > .022 || !paused;
      stage.dataset.inside = String(inside);
      if (mq.matches) p = Math.round(p);
      if (
        p >= NUM &&
        last === NUM &&
        now &&
        window.scrollY > origin + limit + H
      )
        return;
      const from = Math.min(NUM - 1, Math.floor(p)),
        // Let the room settle for a few wheel steps on each side of a cut.
        t = clamp((p - from - 0.155) / 0.69);
      const current = t < 0.46 ? from : from + 1;
      const old = t < 0.46,
        dist = Math.abs(p - current);
      const lift = old ? ease(t, 0.09, 0.44) : 1 - ease(t, 0.61, 0.94);
      const cut = ease(t, 0.385, 0.535);
      stage.dataset.cut = String(lift > 0.4);
      stage.style.setProperty("--legible", 1 - ease(lift, 0.15, 0.4));
      const apertureSize = old
        ? ease(t, 0.105, 0.385)
        : 1 - ease(t, 0.66, 0.925);
      const showType = ease(t, 0.215, 0.345) * (1 - ease(t, 0.635, 0.797));
      const textOpacity = old
        ? 1 - ease(t, 0.03, 0.19)
        : ease(t, 0.84, 0.96);
      if (last !== current) {
        last = current;
        setActive(current);
        photos.forEach((el, i) => {
          el.style.visibility = i === current ? "visible" : "hidden";
          texts[i].hidden = i !== current;
        });
        iris.style.background = venues[current].shade;
      }
      if (burst.dataset.key !== String(current)) {
        burst.dataset.key = String(current);
        burst.dataset.venue = venues[current].id;
        words.forEach((el, i) => {
          el.textContent = venues[current].flash[i];
        });
      }
      const g = geometry[current],
        z = 1 + 0.04 * ease(dist, 0, 0.44);
      photos[current].style.transform = "scale(" + z + ")";
      const x = mix(g.cx, W * 0.5, lift),
        y = mix(g.cy, H * 0.495, lift);
      const pinX = g.cx + g.cw * z * 0.5 + Math.min(W * 0.055, 63);
      pin.style.left = px(pinX);
      pin.style.setProperty("--to-middle", px(W * 0.5 - pinX));
      pin.style.top = px(g.cy + g.ch * z * 0.27);
      pin.style.opacity = textOpacity;
      pin.style.visibility = textOpacity > 0.42 ? "visible" : "hidden";
      const size = Math.min((W * 0.525) / 0.5625, H * 0.55);
      const sw = mix(g.cw * z, size * 0.5625, lift),
        sh = mix(g.ch * z, size, lift);
      posters.forEach((el, i) => {
        const isOut = i === from;
        const visible = i === current;
        el.style.visibility = visible ? "visible" : "hidden";
        if (!visible) return;
        const shift = (isOut ? -cut : 1 - cut) * 0.075;
        const spin = (isOut ? -1 : 1) * lift * (1 - 0.6 * showType);
        el.style.transform =
          "translate3d(" +
          px(x - 270 + shift * sw * 1.23) +
          "," +
          px(y - 480 + Math.abs(shift) * sh * 0.2) +
          ",0) perspective(1250px) rotateY(" +
          (spin * 17 + shift * 48) +
          "deg) rotateZ(" +
          (spin * 7 + shift * 19) +
          "deg) scale(" +
          sw / 540 +
          "," +
          sh / 960 +
          ")";
        el.style.opacity = 1;
        el.style.setProperty("--pop", lift);
        el.style.setProperty("--spot", showType);
      });
      iris.style.visibility = apertureSize ? "visible" : "hidden";
      iris.style.transform =
        "translate3d(" +
        px(x) +
        "," +
        px(y) +
        ",0) translate(-50%,-50%) scale(" +
        apertureSize +
        ")";
      burst.style.visibility = showType ? "visible" : "hidden";
      burst.style.opacity = showType;
      if (showType)
        words.forEach((el, i) => {
          el.style.transform =
            "translate3d(" + (i === 1 ? -1 : 1) * (t - 0.515) * 14 + "vw,0,0)";
        });
      intro.style.opacity = textOpacity;
      intro.style.transform =
        "translate3d(0," + px((old ? -1 : 1) * (1 - textOpacity) * 48) + ",0)";
      fills.forEach((f, i) => {
        f.style.transform =
          "scaleX(" +
          (i === current
            ? 0.32 + 0.68 * clamp((p - i) / 0.43)
            : i < current
              ? 1
              : 0) +
          ")";
      });
    }
    function scroll() {
      if (!raf) raf = requestAnimationFrame(draw);
    }
    function stop() {
      pendingCut?.skipTransition();
      pendingCut = undefined;
      paused = true;
      cancelAnimationFrame(player);
      setPlaying(false);
    }
    function seek(p) {
      window.scrollTo({
        top: origin + limit * clamp(p / NUM),
        behavior: "instant",
      });
    }
    function jump(i, home = false) {
      stop();
      cafeChosen = !home && (i === 0 || i === NUM + 1);
      draw();
      i = (i + NUM + 1) % (NUM + 1);
      const start = performance.now(),
        initial = progress;
      if (mq.matches || Math.abs(initial - i) > 1.1) {
        const land = () => { seek(i); draw(); };
        if (mq.matches || !document.startViewTransition) land();
        else {
          const cut = document.startViewTransition(() => {
            if (pendingCut === cut) land();
          });
          // A second tap cancels the snapshot before "ready", but the
          // browser still invokes its callback. Only the last tap may seek.
          cut.ready.catch(error => {
            if (error.name !== "AbortError") throw error;
          });
          pendingCut = cut;
          cut.finished.finally(() => {
            if (pendingCut === cut) pendingCut = undefined;
          });
        }
        return;
      }
      function frame(now) {
        const f = clamp((now - start) / 1280);
        seek(mix(initial, i, ease(f)));
        if (f < 1) player = requestAnimationFrame(frame);
      }
      player = requestAnimationFrame(frame);
    }
    function toggle() {
      if (!paused) {
        stop();
        return;
      }
      stop();
      setPlaying(true);
      paused = false;
      const start = performance.now(),
        initial = progress > 2.98 ? 0 : progress;
      function play(now) {
        const pos = initial + Math.max(0, (now - start - 720) / 5000);
        seek(pos);
        if (pos < NUM && !paused) player = requestAnimationFrame(play);
        else stop();
      }
      player = requestAnimationFrame(play);
    }
    control.current = { jump, toggle, stop };
    function onKey(e) {
      if (e.key === " " && e.target.closest(".play")) return;
      if (
        [
          "Escape",
          "Tab",
          "PageDown",
          "PageUp",
          "ArrowDown",
          "ArrowUp",
          "Home",
          "End",
          " ",
        ].includes(e.key)
      )
        stop();
    }
    function onClick(e) {
      if (!e.target.closest(".play")) stop();
    }
    let swipe;
    function beginSwipe(e) {
      if (
        e.pointerType === "mouse" ||
        !e.isPrimary ||
        e.target.closest("a,button,dialog,.venue-note")
      ) {
        swipe = null;
        return;
      }
      swipe = [e.clientX, e.clientY, progress, e.pointerId];
    }
    function endSwipe(e) {
      if (!swipe || swipe[3] !== e.pointerId) return;
      const [x, y, p] = swipe;
      swipe = null;
      const dx = e.clientX - x;
      if (Math.abs(dx) < 48 || Math.abs(dx) < 1.6 * Math.abs(e.clientY - y))
        return;
      jump(Math.round(p) + (dx < 0 ? 1 : -1));
    }
    stage.addEventListener("pointerdown", beginSwipe);
    stage.addEventListener("pointerup", endSwipe);
    measure();
    const introEnd = setTimeout(() => stage.classList.add("settled"), 1100);
    const viewport = new ResizeObserver(measure);
    viewport.observe(stage);
    viewport.observe(host);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchstart", onClick, { passive: true });
    window.addEventListener("pointerdown", onClick);
    window.addEventListener("keydown", onKey);
    function motionChange() {
      stop();
      measure();
    }
    mq.addEventListener("change", motionChange);
    return () => {
      clearTimeout(introEnd);
      viewport.disconnect();
      pendingCut?.skipTransition();
      stage.removeEventListener("pointerdown", beginSwipe);
      stage.removeEventListener("pointerup", endSwipe);
      cancelAnimationFrame(raf);
      cancelAnimationFrame(player);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchstart", onClick);
      window.removeEventListener("pointerdown", onClick);
      window.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", motionChange);
    };
  }, []);
  function go(index, home = false) {
    control.current.jump?.(index, home);
  }
  function tryIt() {
    onTry(active);
  }
  return (
    <section
      id="top"
      tabIndex={-1}
      className="reel"
      ref={rail}
      aria-label="Explore indoor advertising"
    >
      <div className="stage">
        {venues.map((v, i) => (
          <div
            className="still"
            key={v.id}
            aria-hidden="true"
            style={{ "--cx": centerX, "--cy": centerY }}
          >
            <img
              alt=""
              className="photo"
              src={url(i < 2 ? "/stills/day-cafe-gym.webp" : "/stills/day-market-campus.webp")}
              fetchPriority={i < 2 ? "auto" : "low"}
              style={{ top: i % 2 ? "-100%" : "0" }}
            />
            <div className="screen dock" style={windowBox}>
              <Ad index={i} />
            </div>
          </div>
        ))}
        <div className="shade" />
        <div className="iris" aria-hidden="true" />
        <div className="burst" aria-hidden="true">
          {venues[0].flash.map((word, i) => (
            <span key={i} className="big-word">
              {word}
            </span>
          ))}
        </div>
        {venues.map((v, i) => (
          <div key={v.id} aria-hidden="true" className="flying">
            <Ad index={i} />
          </div>
        ))}
        <div className="prologue" aria-hidden="true">
          <div>
            <img src={url("/stills/pavilion-opening.webp")} fetchPriority="high" alt="" />
            <img className="screen-mark" src={url("/brand/icon.png")} alt="" />
          </div>
        </div>
        <header>
          <a
            href="#top"
            aria-label="String Theory home"
            onClick={(e) => {
              e.preventDefault();
              go(0, true);
            }}
          >
            <Logo />
          </a>
          <nav>
            <a href="#why">Venues</a>
            <a href="#preview" onClick={tryIt}>
              Try your ad
            </a>
            <a href="#how">How it works</a>
            <button type="button" className="menu-link" aria-haspopup="dialog" onClick={() => menu.current.showModal()}>Menu</button>
          </nav>
          <div className="account">
            <a className="login" href={LOGIN_URL} referrerPolicy="no-referrer">Log in</a>
            <CampaignLink variant="nav-cta" label="Book a campaign" />
          </div>
          <button
            className="mobile-nav"
            aria-label="Open menu" aria-haspopup="dialog"
            onClick={() => menu.current.showModal()}
          >
            <span />
            <span />
          </button>
        </header>
        <dialog className="navmenu" ref={menu} aria-label="Navigation"
          onClick={event => {
            if (event.target !== event.currentTarget) return;
            const {left, right, top, bottom} = event.currentTarget.getBoundingClientRect();
            if (event.clientX < left || event.clientX > right ||
                event.clientY < top || event.clientY > bottom) menu.current.close();
          }}>
          <button
            className="round"
            aria-label="Close menu"
            onClick={() => menu.current.close()}
          >
            <Arrow>×</Arrow>
          </button>
          <a href="#why" onClick={() => menu.current.close()}>
            Venues <Arrow />
          </a>
          <a
            href="#preview"
            onClick={() => {
              tryIt();
              menu.current.close();
            }}
          >
            Try your ad <Arrow />
          </a>
          <a href="#how" onClick={() => menu.current.close()}>
            How it works <Arrow />
          </a>
          <a href="#measurement" onClick={() => menu.current.close()}>
            Reporting <Arrow />
          </a>
          <GuideLinks />
          <a href={LOGIN_URL} referrerPolicy="no-referrer" onClick={() => menu.current.close()}>
            Log in <Arrow />
          </a>
          <CampaignLink
            variant="mobile-book"
            onClick={() => menu.current.close()}
          />
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              menu.current.close();
              go(0, true);
            }}
          >
            <Logo />
          </a>
        </dialog>
        <div className="hero-group">
          <div className="intro-copy">
            <div className="day-location">{venues[active].name}</div>
            <div className="sr-only">Digital ambient media network</div>
            <div aria-live="polite" aria-atomic="true">
              {venues.map((v, i) => (
                <div key={i} className="message" hidden={i !== active}>
                  <h1>
                    <span>{v.title}</span>{" "}
                    <br />
                    <span>
                      {v.follow}
                      <em>{v.accent}</em>
                    </span>
                  </h1>
                  <p>{v.copy}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="hero-actions">
            <CampaignLink />
            <a className="pill explore" href="#why">
              Explore venues <Arrow>↓</Arrow>
            </a>
          </div>
        </div>
        <VenueNote
          index={active}
          onTry={tryIt}
          stop={() => control.current.stop?.()}
        />
        <div className="scene-info" aria-hidden="true">
          <span>0{active + 1}</span> / 04 <i /> {venues[active].name}{" "}
          &nbsp;·&nbsp; {venues[active].moment}
          <span className="phone-scroll">
            <Arrow>↓</Arrow> Scroll
          </span>
        </div>
        <div className="timeline">
          <button
            className="play"
            aria-label={
              playing
                ? "Pause reel"
                : active === 3
                  ? "Replay reel"
                  : "Play reel"
            }
            aria-pressed={playing}
            onClick={() => control.current.toggle?.()}
          >
            <span className="playicon">
              {playing ? (
                <svg viewBox="0 0 20 20">
                  <path d="M5 3h3v14H5zM12 3h3v14h-3z" />
                </svg>
              ) : (
                <svg viewBox="0 0 20 20">
                  <path d="M5 2 18 10 5 18Z" />
                </svg>
              )}
            </span>
            {playing
              ? "Pause reel"
              : active === 3
                ? "Replay reel"
                : "Play reel"}
          </button>
          <div className="track" role="group" aria-label="Choose a venue">
            {venues.map((v, i) => (
              <button
                key={v.id}
                aria-pressed={active === i}
                onClick={() => go(i)}
                aria-label={v.name + ", " + modes[i]}
              >
                <div className="scene-label">
                  {v.name}
                  <small>{modes[i]}</small>
                </div>
                <i>
                  <b />
                </i>
              </button>
            ))}
          </div>
          <em className="location">Concept placement · Bengaluru</em>
          <div className="arrows">
            <button
              className="round"
              aria-label="Previous venue"
              onClick={() => go(active - 1)}
            >
              <Arrow>←</Arrow>
            </button>
            <button
              className="round"
              aria-label="Next venue"
              onClick={() => go(active + 1)}
            >
              <Arrow>→</Arrow>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
