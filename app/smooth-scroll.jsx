"use client";

import { useEffect } from "react";
import Lenis from "lenis";

export function SmoothScroll() {
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let scroll;
    function configure() {
      scroll?.destroy();
      scroll = undefined;
      if (reduced.matches) return;
      scroll = new Lenis({
        autoRaf: true,
        lerp: 0.145,
        smoothWheel: true,
        smoothKeyboard: false,
        syncTouch: false,
        // Local controls and the existing focus-aware chapter links own navigation.
        anchors: false,
        prevent: (node) => node.matches("dialog, input, textarea, select"),
        virtualScroll: ({ event, deltaX, deltaY }) =>
          !event.shiftKey && !event.defaultPrevented && Math.abs(deltaY) > Math.abs(deltaX),
      });
    }
    function interrupt() {
      // Don't let the last wheel event pull an anchor, reel jump or swipe back.
      if (scroll?.isScrolling === "smooth") scroll.reset();
    }
    configure();
    reduced.addEventListener("change", configure);
    const events = ["pointerdown", "keydown", "click", "popstate", "hashchange"];
    events.forEach((name) => window.addEventListener(name, interrupt, true));
    return () => {
      events.forEach((name) => window.removeEventListener(name, interrupt, true));
      reduced.removeEventListener("change", configure);
      scroll?.destroy();
    };
  }, []);
  return null;
}
