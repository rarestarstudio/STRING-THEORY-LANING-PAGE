"use client";
import { useEffect, useRef, useState } from "react";
import { Arrow, Room } from "./room";
import { Perspective } from "./perspective";
import { venues, sample } from "./venues";
import { motionAllowed } from "./gesture";

const places = [
  ["Cafés", "Just before the bill.", Room],
  ["Gyms", "After the last set.", Perspective],
  ["Supermarkets", "Between two bottles.", Perspective],
  ["Campuses", "Between classes.", Room],
];

export function Network({ onTry }) {
  const row = useRef(null);
  const [active, setActive] = useState(0);
  const [nearby, setNearby] = useState(false);

  function updateActive() {
    const el = row.current;
    const cards = Array.from(el.children);
    const nearest = cards.reduce((best, card, index) => {
      const distance = Math.abs(card.offsetLeft - el.scrollLeft);
      const bestDistance = Math.abs(cards[best].offsetLeft - el.scrollLeft);
      return distance < bestDistance ? index : best;
    }, 0);
    setActive(nearest);
  }

  useEffect(() => {
    const observer = new ResizeObserver(updateActive);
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
    const card = el.children[index];
    if (!card) return;
    el.scrollTo({
      left: card.offsetLeft,
      behavior: motionAllowed() ? "smooth" : "instant",
    });
  }

  return (
    <section id="why" className="network" tabIndex={-1} aria-labelledby="network-title">
      <div className="network-head">
        <div>
          <div className="kicker">The network</div>
          <h2 id="network-title">Where your<br />brand belongs.</h2>
        </div>
        <div className="venue-index" role="group" aria-label="Jump to a placement">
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
          <p>Choose a photo to try your ad.</p>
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
        aria-label="Concept placements" ref={row} onScroll={updateActive}>
        {places.map(([name, moment, Shot], i) => (
          <a key={name} className="room-card" data-place={venues[i].id}
            data-current={active === i}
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
              <div><small>{name}</small><strong>{moment}</strong></div>
              <Arrow />
            </div>
          </a>
        ))}
      </div>
      <div className="network-credit">
        Concept placements · Bengaluru
        <span role="status" className="sr-only">
          {places[active][0]}. {places[active][1]} {active + 1} of {places.length}.
        </span>
      </div>
    </section>
  );
}
