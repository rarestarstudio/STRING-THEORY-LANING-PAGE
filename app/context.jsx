"use client";

import { useEffect, useRef, useState } from "react";
import { Ad, Arrow } from "./room";
import { Still } from "./still";

const choices = [
  {
    id: "cafe",
    name: "Café",
    label: "Over coffee",
    photo: "Three friends chatting over coffee beside a protein shake ad.",
  },
  {
    id: "gym",
    name: "Gym",
    label: "After a workout",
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
  const [product, setProduct] = useState(1);
  const [dragging, setDragging] = useState(false);
  const selected = value >= 50 ? 1 : 0;
  const moment = choices[selected];
  const dessert = product === 0;
  const question = dessert ? "Where would you order a sundae?" : "Where would you want a shake?";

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
      start: value,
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
        show(1 - selected);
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
          <p className="room-credit">Concept placements</p>
          <h2 id="match-title">Same ad.<br /><em>Different moment.</em></h2>
          <p className="room-question">{question}</p>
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
                <Still
                  key={place.id}
                  name={"pair-" + place.id}
                  small={792}
                  sizes="(max-width: 960px) 89vw, 59vw"
                  width={place.id === "gym" ? 1716 : 1848}
                  height={place.id === "gym" ? 780 : 840}
                  alt=""
                />
              ))}
              <div className="screen">
                <Ad index={product} key={product} />
              </div>
            </div>
            <div aria-hidden="true" className="wipe-line" />
          </div>
          <div className="compare-controls">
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
            <strong>{moment.label}.</strong>
            <span>Drag to compare</span>
          </figcaption>
        </figure>
        <a
          className="to-lab"
          href="#preview"
          onClick={() => onTry(selected, product)}
        >
          Try your ad <Arrow>↓</Arrow>
        </a>
      </div>
    </section>
  );
}
