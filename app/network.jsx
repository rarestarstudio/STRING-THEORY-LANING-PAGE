"use client";
import { useEffect, useRef, useState } from "react";
import { Icon } from "./shared";
import { Arrow, Ad } from "./room";
import { venues, url } from "./venues";
import { ContextTest } from "./context";
import { motionAllowed } from "./gesture";

const places = [
  [3, "Campuses", "Between classes"],
  [1, "Gyms", "After the last rep"],
  [0, "Cafés", "Over coffee"],
  [2, "Supermarkets", "At the shelf"],
];

export function Network({ onTry }) {
  const row = useRef(null);
  const [progress, setProgress] = useState(0);
  const [compare, setCompare] = useState(false);
  function updateProgress() {
    const el = row.current;
    if (!el || !el.clientWidth) return;
    setProgress(
      Math.max(
        0,
        Math.min(
          1,
          el.scrollLeft / Math.max(1, el.scrollWidth - el.clientWidth),
        ),
      ),
    );
  }
  useEffect(() => {
    const observer = new ResizeObserver(updateProgress);
    observer.observe(row.current);
    return () => observer.disconnect();
  }, []);
  function step(dir) {
    const el = row.current;
    const distance = el.children[1].offsetLeft - el.children[0].offsetLeft;
    el.scrollBy({
      left: dir * distance,
      behavior: motionAllowed() ? "smooth" : "instant",
    });
  }
  return (
    <section
      id="why"
      className="network"
      tabIndex={-1}
      aria-labelledby="network-title"
    >
      <div className="network-head">
        <div>
          <div className="kicker">The network</div>
          <h2 id="network-title">
            Same ad.
            <br />
            <em>Different pull.</em>
          </h2>
        </div>
        <div className="network-aside">
          <p>What makes a protein shake more tempting? The last rep.</p>
          <button
            aria-expanded={compare}
            aria-controls="compare-panel"
            onClick={() => setCompare(!compare)}
          >
            {compare ? "Show all venues" : "Compare café and gym"}{" "}
            <Arrow>{compare ? "←" : "→"}</Arrow>
          </button>
        </div>
      </div>
      <div hidden={compare}>
        <div
          className="network-row"
          role="group"
          aria-label="Preview an ad in a venue"
          ref={row}
          onScroll={updateProgress}
        >
          {places.map(([i, name, moment], slot) => (
            <a
              key={name}
              className="room-card"
              href="#preview"
              onClick={() => onTry(i, i)}
              aria-label={
                "Preview " + venues[i].campaign + " in " + name.toLowerCase()
              }
            >
              <div
                className="place-photo"
                style={{
                  backgroundImage: "url(" + url("/stills/network.webp") + ")",
                  backgroundPosition:
                    (slot % 2) * 100 + "% " + Math.floor(slot / 2) * 100 + "%",
                }}
              />
              <div>
                <Icon name={venues[i].id} size={28} />
                {name}
              </div>
              <span>
                {moment} <Arrow />
              </span>
            </a>
          ))}
        </div>
        <div className="network-controls">
          <div className="network-progress">
            <i style={{ transform: "translateX(" + progress * 300 + "%)" }} />
          </div>
          <button
            aria-label="Previous venues"
            disabled={progress < 0.005}
            onClick={() => step(-1)}
          >
            <Arrow>←</Arrow>
          </button>
          <button
            aria-label="Next venues"
            disabled={progress > 0.995}
            onClick={() => step(1)}
          >
            <Arrow>→</Arrow>
          </button>
        </div>
      </div>
      <div id="compare-panel" hidden={!compare}>
        {compare && <ContextTest onTry={onTry} />}
      </div>
    </section>
  );
}

export function Placements({ onTry, venue, expand }) {
  return (
    <div className="placements wrap">
      <div>
        <div className="kicker">Ad placements</div>
        <h2>
          Your ad,
          <br />
          <em>in place.</em>
        </h2>
        <p>Pick a sample to see it on screen, or try your own ad.</p>
        <button className="pill explore" onClick={expand}>
          <Icon name="upload" size={18} />
          Preview your ad
        </button>
      </div>
      <div className="lineup">
        {venues.map((v, i) => (
          <button
            key={v.id}
            data-active={i === venue}
            onClick={() => onTry(i, i)}
            aria-label={"Preview " + v.campaign + " in " + v.name}
          >
            <div className="print">
              <Ad index={i} />
            </div>
            <span>
              <Icon name={v.id} size={19} />
              {v.name}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
