"use client";
import { useState, useEffect, useRef } from "react";
import { url } from "./venues";
import { motionAllowed } from "./gesture";

const chapters = [
  ["top", "Venues", "cafe"],
  ["comparison", "Compare rooms", "pair-gym"],
  ["story", "At the table", "brownie"],
  ["why", "The network", "market"],
  ["preview", "Ad preview", "second-cafe"],
  ["how", "How it works", "street"],
  ["measurement", "Reporting", "brownie"],
  ["guides", "Field guides", "pavilion-table"],
  ["book", "Get started", "pavilion-end"],
];

export function ChapterRail() {
  const [current, setCurrent] = useState(0);
  const rail = useRef(null);
  useEffect(() => {
    let frame = 0;
    function update() {
      frame = 0;
      let i = chapters.length - 1;
      while (
        i > 0 &&
        document.getElementById(chapters[i][0]).getBoundingClientRect().top >
          innerHeight * 0.46
      )
        i--;
      setCurrent(i);
    }
    function scroll() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    function navigate(e) {
      const a = e.target.closest("a[href^='#']");
      if (
        !a ||
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        e.shiftKey ||
        !motionAllowed()
      )
        return;
      const destination = document.getElementById(a.hash.slice(1));
      if (
        !destination ||
        !a.closest(
          ".chapter-rail,.to-lab,.see-steps,.toplink,.footer-index,.signature,.explore,.stage header,.room-card,.story-links",
        )
      )
        return;
      e.preventDefault();
      // A single section scrolls with the browser. Distant cuts use an iris,
      // so jumping back never races through all the intervening artwork.
      const distance = destination.getBoundingClientRect().top;
      const near = Math.abs(distance) < innerHeight * 1.34;
      function jump() {
        if (location.hash !== a.hash) history.pushState(null, "", a.hash);
        if (!destination.hasAttribute("tabindex")) destination.tabIndex = -1;
        destination.focus({ preventScroll: true });
        destination.scrollIntoView({
          behavior: near ? "smooth" : "instant",
          block: "start",
        });
      }
      if (near || !document.startViewTransition) jump();
      else document.startViewTransition(jump);
    }
    update();
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", scroll);
    document.addEventListener("click", navigate);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("click", navigate);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", scroll);
    };
  }, []);
  return (
    <div
      ref={rail}
      className="chapter-rail"
      role="navigation"
      aria-label="Story chapters"
      data-active={current}
      data-ink={["comparison", "why", "guides"].includes(chapters[current][0])}
    >
      {chapters.map(([id, label, img], i) => (
        <a
          key={id}
          href={"#" + id}
          aria-current={current === i ? "location" : undefined}
          aria-label={"Go to " + label.toLowerCase()}
        >
          <i />
          <span aria-hidden="true">
            {current > 0 && (
              <img
                loading="lazy"
                alt=""
                width={48}
                height={40}
                src={url("/stills/" + img + ".webp")}
              />
            )}
            <b>0{i + 1}</b>
            {label}
          </span>
        </a>
      ))}
    </div>
  );
}
