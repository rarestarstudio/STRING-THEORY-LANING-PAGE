"use client";
import { useState, useRef, useEffect } from "react";
import { positionLight, settleLight } from "./gesture";
import { Ad } from "./room";
import { url } from "./venues";

// One cut from the poster to the table. The choice is permanent once the
// visitor takes over, even if they scroll back up through the chapter.
export function Dessert() {
  const host = useRef(null);
  const manual = useRef(false);
  const [table, setTable] = useState(true);
  useEffect(() => {
    const section = host.current;
    const reduced = matchMedia("(prefers-reduced-motion:reduce)");
    let timer;
    function configure() {
      if (!manual.current) setTable(reduced.matches);
    }
    configure();
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (manual.current || reduced.matches) return;
        if (entry.intersectionRatio >= 0.6 && !timer) {
          timer = setTimeout(() => {
            if (!manual.current) setTable(true);
          }, 1550);
        } else if (entry.intersectionRatio < 0.25 && timer) {
          clearTimeout(timer);
          timer = null;
        }
      },
      { threshold: [0, 0.25, 0.6] },
    );
    observer.observe(section);
    reduced.addEventListener("change", configure);
    return () => {
      observer.disconnect();
      clearTimeout(timer);
      reduced.removeEventListener("change", configure);
    };
  }, []);
  return (
    <section
      className="intertitle"
      id="story"
      tabIndex={-1}
      onPointerMove={positionLight}
      onPointerLeave={settleLight}
      ref={host}
      aria-labelledby="context"
      data-table={table}
    >
      <div className="dessert-image">
        <img
          width="1672"
          height="941"
          className="table-still"
          src={url("/stills/brownie.webp")}
          alt="A brownie sundae, two spoons and coffee cups by the café window."
          loading="lazy"
        />
        <div className="scoop-poster" aria-hidden="true">
          <Ad index={0} />
        </div>
      </div>
      <button
        type="button"
        className="reveal-dessert"
        aria-label={
          table ? "Show the original sundae ad" : "See the sundae at the table"
        }
        onClick={() => {
          manual.current = true;
          setTable(!table);
        }}
      >
        <span>
          {table ? "See the ad" : "See the dessert"} <b>↗</b>
        </span>
      </button>
      <div className="story">
        <div className="story-shot">
          Café <i /> Bengaluru <b />{" "}
          <span key={table}>{table ? "19:46" : "19:42"}</span>
        </div>
        <h2 id="context">
          <span>The room is</span>
          <br />
          <em>half the ad.</em>
        </h2>
        <div className="story-voice" aria-live="polite" key={table}>
          {table ? (
            <>
              <p className="question">“Shall we split one?”</p>
              <p>One brownie. Two spoons.</p>
            </>
          ) : (
            <>
              <p className="question">“Anything else?”</p>
              <p>Two coffees almost gone. A sundae on screen.</p>
            </>
          )}
        </div>
        <div
          className="take-control"
          role="group"
          aria-label="See the dessert on screen or at the table"
        >
          {["On screen", "At the table"].map((label, index) => (
            <button
              key={label}
              aria-pressed={table === Boolean(index)}
              onClick={() => {
                manual.current = true;
                setTable(Boolean(index));
              }}
            >
              <span className="take-image">
                {index ? (
                  <img
                    alt=""
                    loading="lazy"
                    src={url("/stills/brownie.webp")}
                  />
                ) : (
                  <Ad index={0} />
                )}
              </span>
              {label}
            </button>
          ))}
          <div className="take-indicator" />
        </div>
      </div>
    </section>
  );
}
