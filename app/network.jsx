"use client";
import { useEffect, useRef, useState } from "react";
import { Arrow, Room } from "./room";
import { Perspective } from "./perspective";
import { venues, sample } from "./venues";
import { motionAllowed } from "./gesture";

const places = [
  ["Cafés", "By the tables.", Room],
  ["Gyms", "By the benches.", Perspective],
  ["Supermarkets", "At the shelf.", Perspective],
  ["Campuses", "Near the canteen.", Room],
];

export function Network({ onTry }) {
  const row = useRef(null);
  const drag = useRef(null);
  const destination = useRef(null);
  const [active, setActive] = useState(0);
  const [nearby, setNearby] = useState(false);

  function updateActive() {
    const el = row.current;
    // Each stop fills the scroll port, including at fractional browser zoom.
    const travel = el.scrollWidth - el.clientWidth;
    if (!travel) return;
    const position = Math.max(0, Math.min(1, el.scrollLeft / travel));
    const target = destination.current;
    if (target !== null) {
      if (Math.abs(el.scrollLeft - el.children[target].offsetLeft) > 1) return;
      destination.current = null;
    }
    setActive(Math.round(position * (places.length - 1)));
  }

  useEffect(() => {
    const observer = new ResizeObserver(() => {
      const el = row.current;
      const slide = el.querySelector('[data-current="true"]');
      if (slide) el.scrollLeft = slide.offsetLeft;
    });
    observer.observe(row.current);
    // Preload the horizontally hidden angles once the visitor approaches
    // the gallery. A jump straight to the supermarket should have a photo.
    const warm = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setNearby(true);
      warm.disconnect();
    }, { rootMargin: "75% 0px" });
    warm.observe(row.current);
    return () => {
      observer.disconnect();
      warm.disconnect();
    };
  }, []);

  function select(index) {
    const el = row.current;
    if (!places[index]) return;
    // A second arrow press should advance even while the first is animating.
    destination.current = index;
    setActive(index);
    el.scrollTo({
      left: el.children[index].offsetLeft,
      behavior: motionAllowed() ? "smooth" : "instant",
    });
  }

  function navigate(e) {
    const current = destination.current ?? active;
    const target = { ArrowRight: current + 1, ArrowLeft: current - 1, Home: 0, End: places.length - 1 }[e.key];
    if (target == null) return;
    e.preventDefault();
    const index = Math.max(0, Math.min(target, places.length - 1));
    select(index);
    const group = e.target.closest(".venue-index") || row.current;
    group.children[index].focus({preventScroll:true});
  }

  return (
    <section id="why" className="network" tabIndex={-1} aria-labelledby="network-title">
      <div className="network-head">
        <div>
          <h2 id="network-title">Where ads run.</h2>
        </div>
        <div className="venue-index" onKeyDown={navigate} role="group" aria-label="Jump to a placement">
          {places.map(([name], i) => (
            <button
              type="button"
              key={name}
              aria-pressed={active === i}
              aria-controls="venue-gallery"
              onClick={() => select(i)}
            >
              {name}
              <Arrow>→</Arrow>
            </button>
          ))}
        </div>
        <div className="network-aside">
          <div className="network-controls" role="group" aria-label="Browse venues">
            <button
              type="button"
              aria-label="Previous venues"
              aria-controls="venue-gallery"
              disabled={active === 0}
              onClick={() => select(active - 1)}
            >
              <Arrow>←</Arrow>
            </button>
            <button
              type="button"
              aria-label="Next venues"
              aria-controls="venue-gallery"
              disabled={active === places.length - 1}
              onClick={() => select(active + 1)}
            >
              <Arrow>→</Arrow>
            </button>
          </div>
        </div>
      </div>
      <div className="network-row" role="group" id="venue-gallery"
        onKeyDown={navigate}
        onDragStart={e => e.preventDefault()}
        onWheel={() => { destination.current = null; }}
        onPointerDown={e => {
          destination.current = null;
          drag.current = null;
          if (e.pointerType === "mouse" && e.button === 0)
            drag.current = { x: e.clientX, id: e.pointerId, left: e.currentTarget.scrollLeft, start: active, moved: false };
        }}
        onPointerMove={e => {
          const d = drag.current;
          if (!d || !e.buttons || d.id !== e.pointerId) return;
          const el = e.currentTarget;
          if (!d.moved) {
            if (Math.abs(d.x - e.clientX) < 8) return;
            el.setPointerCapture(e.pointerId);
            el.dataset.dragging = "true";
            d.moved = true;
          }
          el.scrollLeft = d.left + d.x - e.clientX;
        }}
        onPointerUp={e => {
          const d = drag.current;
          if (!d?.moved || d.id !== e.pointerId) return;
          delete e.currentTarget.dataset.dragging;
          const dx = d.x - e.clientX;
          const step = Math.abs(dx) > 36 ? Math.sign(dx) : 0;
          select(Math.max(0, Math.min(places.length - 1, d.start + step)));
        }}
        onPointerCancel={e => {
          delete e.currentTarget.dataset.dragging;
          drag.current = null;
        }}
        onClickCapture={e => {
          if (drag.current?.moved && e.detail) { e.preventDefault(); e.stopPropagation(); }
          drag.current = null;
        }}
        aria-label="Example screen locations" ref={row} onScroll={updateActive}>
        {places.map(([name, moment, Shot], i) => (
          <a key={name} className="room-card" data-place={venues[i].id}
            data-current={active === i} tabIndex={active === i ? 0 : -1}
            href="#preview" onClick={() => onTry(i, i, Shot === Perspective)}
            aria-label={name + ". " + moment + " Preview " + venues[i].campaign}>
            <div className="place-photo" aria-hidden="true">
              <Shot
                venue={venues[i]}
                creative={{ ...sample, index: i }}
                loading={nearby ? "eager" : "lazy"}
              />
            </div>
            <div className="venue-caption">
              <div>
                <small>0{i + 1} / 04 · {name}</small>
                <strong>{moment}</strong>
                <p>{["Show the dessert menu before diners ask for the bill.", "Show where to buy a shake after a workout.", "Show a recipe beside the cooking oil it uses.", "Tell students when the hoodie stall opens."][i]}</p>
                <span>Try this venue <Arrow /></span>
              </div>
            </div>
          </a>
        ))}
      </div>
      <div className="network-credit">
        These are examples. No screens are reserved.
        <span role="status" className="sr-only">
          {places[active][0]}. {places[active][1]} {active + 1} of {places.length}.
        </span>
      </div>
    </section>
  );
}
