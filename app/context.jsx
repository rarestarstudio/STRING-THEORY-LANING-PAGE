"use client";

import { useEffect, useRef, useState } from "react";
import { Ad, Arrow } from "./room";
import { Perspective } from "./perspective";
import { url, venues } from "./venues";

const choices = [
  {
    id: "cafe",
    name: "Café",
    time: "16:10",
    label: "Over coffee",
    copy: "Three coffees have just arrived. Nobody’s reaching for the shaker.",
    photo: "Three friends chatting over coffee beside a protein shake ad.",
  },
  {
    id: "gym",
    name: "Gym",
    time: "07:15",
    label: "After a workout",
    copy: "The weights are back on the rack. A cold shake sounds good.",
    photo: "A gym member resting after a set beside the same protein shake ad.",
  },
];

// Register the two wall displays to the same physical aperture. Only the
// surrounding photograph is wiped. The creative never scales or moves.
export function ContextTest({ onTry }) {
  const root = useRef(null);
  const touched = useRef(false);
  const drag = useRef(null);
  const [value, setValue] = useState(0);
  const [split, setSplit] = useState(true);
  const [product, setProduct] = useState(1);
  const [dragging, setDragging] = useState(false);
  const selected = value >= 50 ? 1 : 0;
  const moment = choices[selected];
  const dessert = product === 0;
  const question = dessert
    ? "When would you order a hot fudge sundae?"
    : "When would you reach for a protein shake?";
  const line = dessert
    ? [
        "The coffee is nearly gone. There’s time to split a sundae.",
        "One more set to go. Dessert can wait.",
      ][selected]
    : moment.copy;

  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) {
      setValue(100);
      return;
    }
    let timer;
    const watcher = new IntersectionObserver(
      ([entry]) => {
        clearTimeout(timer);
        if (entry.intersectionRatio < 0.67 || touched.current) return;
        timer = setTimeout(() => {
          if (!touched.current && !mq.matches) setValue(100);
          watcher.disconnect();
        }, 1100);
      },
      { threshold: [0.67] },
    );
    watcher.observe(root.current.querySelector(".pair-photo"));
    return () => {
      watcher.disconnect();
      clearTimeout(timer);
    };
  }, []);

  function show(index) {
    touched.current = true;
    setValue(index * 100);
  }
  function down(e) {
    if (!e.isPrimary || e.button !== 0) return;
    touched.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = {
      x: e.clientX,
      y: e.clientY,
      start: split && matchMedia("(min-width: 961px)").matches ? 50 : value,
      split: split && matchMedia("(min-width: 961px)").matches,
      moved: false,
      width: e.currentTarget.clientWidth,
    };
  }
  function move(e) {
    const pointer = drag.current;
    if (!pointer || !e.isPrimary) return;
    const dx = e.clientX - pointer.x;
    const dy = e.clientY - pointer.y;
    if (!pointer.moved && (Math.abs(dx) < 5 || Math.abs(dx) < Math.abs(dy)))
      return;
    pointer.moved = true;
    setSplit(false);
    setDragging(true);
    setValue(
      Math.min(100, Math.max(0, pointer.start + (dx / pointer.width) * 100)),
    );
  }
  function up(e) {
    const pointer = drag.current;
    if (!pointer || !e.isPrimary) return;
    const dx = e.clientX - pointer.x;
    drag.current = null;
    setDragging(false);
    if (e.type === "pointercancel") return setValue(pointer.start);
    if (!pointer.moved) {
      if (Math.abs(e.clientY - pointer.y) < 7) {
        setSplit(false);
        const side = pointer.x < e.currentTarget.getBoundingClientRect().left + pointer.width / 2 ? 0 : 1;
        show(pointer.split ? side : 1 - selected);
      }
    } else if (Math.abs(dx) > pointer.width * 0.12) {
      show(dx > 0 ? 1 : 0);
    } else show(selected);
  }
  return (
    <section
      id="comparison"
      tabIndex={-1}
      className="match"
      aria-labelledby="match-title"
    >
      <div
        className="wrap match-grid"
        data-room={moment.id}
        data-pulling={dragging}
      >
        <div className="room-intro">
          <p className="room-credit">Bengaluru · Concept placements</p>
          <h2 id="match-title">The room is<br /><em>half the ad.</em></h2>
          <p className="room-question">{question}</p>
          <p className="comparison-hint">Drag to change the room.</p>
          <button
            type="button"
            className="swap-spot"
            onClick={() => {
              setProduct(1 - product);
              show(product === 1 ? 0 : 1);
            }}
          >
            <svg viewBox="0 0 24 24" width="17" height="17" fill="none"
              stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
              <path d="M3 8h17l-4-4M21 16H4l4 4" />
            </svg>
            {dessert ? "Try the shake" : "Try the sundae"}
          </button>
        </div>
        <figure
          className="compare"
          data-split={split}
          onKeyDownCapture={(e) => { if (e.key !== "Tab") setSplit(false); }}
          onFocusCapture={() => {
            touched.current = true;
          }}
          data-drag={dragging}
          style={{ "--reveal": value + "%" }}
          ref={root}
        >
          <div
            className="pair-photo"
            role="img"
            aria-label={
              dessert
                ? moment.photo.replace("protein shake", "sundae")
                : moment.photo
            }
            onPointerDown={down}
            onPointerMove={move}
            onPointerCancel={up}
            onPointerUp={up}
          >
            <div className="pair-plates">
              {choices.map((place) => (
                <img
                  key={place.name}
                  draggable={false}
                  loading="lazy"
                  width="724"
                  height="362"
                  alt=""
                  src={url("/stills/pair-" + place.id + ".webp")}
                />
              ))}
              <div className="screen">
                <Ad index={product} key={product} />
              </div>
            </div>
            {split && (
              <div className="duet" aria-hidden="true">
                {choices.map((place, i) => (
                  <Perspective
                    key={place.id}
                    venue={venues[i]}
                    creative={{ kind: "sample", index: product }}
                  />
                ))}
              </div>
            )}
            <div aria-hidden="true" className="wipe-line">
              <span>↔</span>
            </div>
          </div>
          <div className="compare-controls" onPointerDownCapture={() => setSplit(false)}>
            <button
              type="button"
              aria-pressed={selected === 0}
              onClick={() => show(0)}
            >
              {choices[0].name}
            </button>
            <div className="fader">
              <div className="wire">
                <div className="shuttle" aria-hidden="true">
                  <svg
                    viewBox="0 0 28 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="m8 3-5 5 5 5M20 3l5 5-5 5M4 8h20" />
                  </svg>
                </div>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={value}
                aria-label="Compare the same ad in a café and a gym"
                aria-valuetext={moment.name + " · " + moment.label}
                onPointerDown={(e) => {
                  touched.current = true;
                  setDragging(true);
                  e.currentTarget.setPointerCapture(e.pointerId);
                }}
                onPointerUp={(e) => {
                  setDragging(false);
                  show(Number(e.currentTarget.value) >= 50 ? 1 : 0);
                }}
                onPointerCancel={() => {
                  setDragging(false);
                  show(selected);
                }}
                onChange={(e) => {
                  touched.current = true;
                  setValue(Number(e.target.value));
                }}
                onKeyDown={(e) => {
                  if (
                    [
                      "ArrowLeft",
                      "ArrowDown",
                      "ArrowRight",
                      "ArrowUp",
                      "PageUp",
                      "PageDown",
                    ].includes(e.key)
                  ) {
                    e.preventDefault();
                    show(
                      ["ArrowLeft", "ArrowDown", "PageDown"].includes(e.key)
                        ? 0
                        : 1,
                    );
                  }
                }}
              />
            </div>
            <button
              type="button"
              aria-pressed={selected === 1}
              onClick={() => show(1)}
            >
              {choices[1].name}
            </button>
          </div>
          <figcaption className="room-caption" aria-live="polite" aria-atomic="true">
            {split && choices.map((place, i) => (
              <div className="duet-caption" key={place.id}>
                <span className="room-time">{place.time} IST · {place.label}</span>
                <p>{dessert ? ["There’s time to split a sundae.", "One more set. Dessert can wait."][i] : ["Nobody’s reaching for the shaker.", "A cold shake sounds good."][i]}</p>
              </div>
            ))}
            <span className="room-time">{moment.time} IST</span>
            <div>
              <strong>{moment.label}</strong>
              <p>{line}</p>
            </div>
          </figcaption>
        </figure>
        <a
          className="to-lab"
          href="#preview"
          onClick={() => onTry(selected, product)}
        >
          Try your brand here <Arrow>↓</Arrow>
        </a>
      </div>
    </section>
  );
}
