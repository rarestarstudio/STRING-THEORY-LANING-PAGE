"use client";

import { useEffect, useRef, useState } from "react";
import { Perspective } from "../perspective";
import { sample, venues } from "../venues";
import { Ad } from "../room";

const captions = [
  "01 / Indiranagar café",
  "02 / Evening, 6 to 9 pm",
  "03 / Portrait creative",
  "04 / Placement preview",
  "05 / Sample playback log",
];

function Still({ index }) {
  switch (index) {
    case 1:
      return <img src="/stills/street.webp" alt="Café windows lit up at dusk." />;
    case 2:
      return <div className="print-study"><div><Ad index={0} /></div></div>;
    case 3:
      return <Perspective venue={venues[0]} creative={sample} />;
    case 4:
      return (
        <div className="proof-study">
          <div>
            <img src="/brand/wordmark.svg" alt="String Theory" />
            <small>DEMO-01 / SAMPLE</small>
            <strong>Playback complete</strong>
            <p>After Hours · 10 seconds</p>
            <small>12 DEC 2026 / 20:42 IST</small>
          </div>
        </div>
      );
    default:
      return <img loading="lazy" src="/stills/pavilion-table.webp" alt="Brownie sundae and two cups of coffee." />;
  }
}

export function Scenes() {
  const frame = useRef(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const steps = Array.from(frame.current.parentElement.querySelectorAll("li"));
    const desktop = matchMedia("(min-width: 901px)");
    let pending = 0;
    function measure() {
      pending = 0;
      if (!desktop.matches) return setIndex(0);
      const line = innerHeight * .48;
      const next = steps.findIndex(step => step.getBoundingClientRect().bottom > line);
      setIndex(next === -1 ? steps.length - 1 : next);
    }
    function queue() {
      if (!pending) pending = requestAnimationFrame(measure);
    }
    measure();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(pending);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, []);

  return (
    <figure ref={frame}>
      <div className="essay-still" key={index}><Still index={index} /></div>
      <figcaption>{captions[index]} <span>Illustrative campaign</span></figcaption>
    </figure>
  );
}
