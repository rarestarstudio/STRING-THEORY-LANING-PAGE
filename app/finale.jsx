"use client";
import { useEffect, useRef } from "react";
import { Arrow, Logo } from "./room";
import { BOOK_URL, CampaignLink } from "./shared";
import { url } from "./venues";

const host = new URL(BOOK_URL).hostname;
const clamp = (n) => Math.max(0, Math.min(1, n));

// Reaching the end only reveals the invitation. It takes another gesture
// after scrolling has stopped to leave the site, even on a fast trackpad.
export function Finale() {
  const footer = useRef(null);
  useEffect(() => {
    const root = footer.current;
    const action = root.querySelector(".launch-link");
    const layers = [...root.querySelectorAll(".exposure")];
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let frame,
      release,
      exit,
      lastWheel = -Infinity,
      arrived = Infinity;
    let amount = 0,
      start,
      previous,
      lastFrame = 0;
    const edge = () =>
      document.documentElement.scrollHeight - innerHeight - scrollY <= 2;
    function fill(n) {
      amount = clamp(n);
      root.style.setProperty("--load", amount.toFixed(3));
    }
    function cancel() {
      clearTimeout(release);
      clearTimeout(exit);
      exit = 0;
      start = null;
      root.removeAttribute("data-opening");
      fill(0);
    }
    function render() {
      frame = 0;
      const box = root.getBoundingClientRect();
      const target = clamp(
        (innerHeight - box.top) / Math.min(innerHeight, box.height),
      );
      const now = performance.now();
      const dt = Math.min(40, now - lastFrame);
      lastFrame = now;
      // Smooth coarse wheel notches without changing the page scroll position.
      let t = target;
      if (reduce.matches) t = 1;
      else if (
        target &&
        previous != null &&
        Math.abs(previous - target) > 0.002
      ) {
        t = target + (previous - target) * Math.exp(-dt / 68);
        update();
      }
      if (t !== previous) {
        // A stack of timed exposures resolves to a single untouched SVG.
        previous = t;
        layers.forEach((layer, i) => {
          const p = clamp((t - i * 0.043) / 0.64);
          const q = (1 - p) ** 2.35;
          layer.style.transform =
            p === 1
              ? "none"
              : "translate3d(0," +
                112 * q +
                "%,0) rotateX(" +
                73 * q +
                "deg) scale(" +
                (1 - q * 0.26) +
                ")";
          layer.style.opacity =
            i === layers.length - 1
              ? 1
              : (0.14 + i * 0.09) * clamp((0.84 - t) * 7);
        });
        root.style.setProperty("--reveal", clamp((t - 0.45) / 0.45).toFixed(3));
      }
      if (edge()) {
        if (arrived === Infinity) arrived = performance.now();
      } else if (arrived !== Infinity) {
        arrived = Infinity;
        cancel();
      }
    }
    function update() {
      if (!frame) frame = requestAnimationFrame(render);
    }
    function ready() {
      return (
        edge() &&
        performance.now() - arrived > 280 &&
        !document.hidden &&
        !document.querySelector("dialog[open]")
      );
    }
    function open() {
      if (exit || !ready()) return;
      clearTimeout(release);
      fill(1);
      root.dataset.opening = "true";
      exit = setTimeout(
        () => {
          if (ready()) action.click();
          else cancel();
        },
        reduce.matches ? 120 : 820,
      );
    }
    function wheel(e) {
      const now = performance.now();
      const quiet = now - lastWheel > 145;
      lastWheel = now;
      if (e.ctrlKey || e.metaKey || Math.abs(e.deltaX) > Math.abs(e.deltaY))
        return;
      if (e.deltaY < 0) {
        if (amount || exit) cancel();
        return;
      }
      if (!ready() || exit || (!amount && !quiet)) return;
      clearTimeout(release);
      const unit = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1;
      fill(amount + (e.deltaY * unit) / 88);
      if (amount >= 1) open();
      else release = setTimeout(cancel, 320);
    }
    function touch(e) {
      if (exit) {
        cancel();
        return;
      }
      start = ready() && !exit && e.touches.length === 1 ? e.touches[0] : null;
    }
    function move(e) {
      if (!start) return;
      const point = e.touches[0];
      const dy = start.clientY - point.clientY;
      if (
        e.touches.length !== 1 ||
        Math.abs(start.clientX - point.clientX) > Math.abs(dy) + 12
      )
        return cancel();
      fill(dy / 72);
    }
    function end() {
      if (!start) return;
      start = null;
      if (amount >= 1 && ready()) open();
      else cancel();
    }
    function key(e) {
      if (["Escape", "ArrowUp", "PageUp", "Home"].includes(e.key))
        return cancel();
      if (
        e.repeat ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        e.shiftKey ||
        e.defaultPrevented ||
        e.target.closest?.("a, button, input, select, textarea, [contenteditable]")
      )
        return;
      if (["PageDown", "ArrowDown"].includes(e.key) && ready()) open();
    }
    function follow(e) {
      // Let modified clicks and programmatic navigation behave like normal links.
      if (
        !e.isTrusted ||
        e.defaultPrevented ||
        e.button ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        e.shiftKey ||
        reduce.matches ||
        !ready() ||
        !e.target.closest(".signature, .launch-link")
      )
        return;
      e.preventDefault();
      open();
    }
    root.addEventListener("click", follow);
    const events = {
      scroll: update,
      resize: update,
      pageshow: cancel,
      pagehide: cancel,
      wheel,
      touchstart: touch,
      touchmove: move,
      touchend: end,
      touchcancel: cancel,
      keydown: key,
    };
    for (const [name, fn] of Object.entries(events))
      window.addEventListener(name, fn, { passive: true });
    reduce.addEventListener("change", update);
    render();
    return () => {
      for (const [name, fn] of Object.entries(events))
        window.removeEventListener(name, fn);
      root.removeEventListener("click", follow);
      reduce.removeEventListener("change", update);
      cancelAnimationFrame(frame);
      cancel();
    };
  }, []);
  const src = url("/brand/wordmark.svg");
  return (
    <footer id="footer" className="finale" ref={footer}>
      <section id="book" tabIndex={-1} className="closing">
        <div className="horizon" aria-hidden="true">
          <img src={url("/stills/pavilion-end.webp")} loading="lazy" alt="" />
          <img className="screen-mark" src={url("/brand/icon.png")} loading="lazy" alt="" />
        </div>
        <div className="close-copy">
          <Logo />
          <h2>
            Put your ad{" "}
            <em>in its element.</em>
          </h2>
          <p>Real attention never fades.</p>
          <CampaignLink label="Run a campaign" />
        </div>
      </section>
      <a
        className="signature"
        href={BOOK_URL}
        referrerPolicy="no-referrer"
        aria-label={"Plan a campaign at " + host}
      >
        {[0, 1, 2, 3, 4].map((i) => (
          <img
            key={i}
            src={src}
            width="1524"
            height="432"
            className="exposure"
            alt={i === 4 ? "String Theory" : ""}
            loading="lazy"
          />
        ))}
      </a>
      <div className="footer-actions">
        <a className="launch-link" href={BOOK_URL} referrerPolicy="no-referrer">
          <div className="launch-ring" aria-hidden="true">
            <svg viewBox="0 0 64 64" className="meter">
              <circle cx="32" cy="32" r="30" pathLength="1" />
            </svg>
            <Arrow>↓</Arrow>
          </div>
          <div className="launch-copy">
            <div className="launch-label">
              <b>Scroll again to open</b>
              <b>Swipe up to open</b>
            </div>
            <div className="launch-host">
              {host}
              <Arrow />
            </div>
          </div>
        </a>
        <div className="footer-index" role="navigation" aria-label="Footer">
          <a href="#why">Venues</a>
          <a href="#preview">Try your ad</a>
          <a href="#how">How it works</a>
          <a href="#measurement">Reporting</a>
        </div>
      </div>
      <div className="colophon">
        <div>Digital ambient media network</div>
        <span>© 2026 Rarestar Creative Studio LLP</span>
      </div>
      <a className="toplink" href="#top" aria-label="Back to top">
        Back to top <Arrow>↑</Arrow>
      </a>
      <div className="departure" aria-hidden="true">
        <img src={src} width="1524" height="432" alt="" />
        <div>
          Opening {host} <Arrow />
        </div>
      </div>
    </footer>
  );
}
