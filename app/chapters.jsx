"use client";
import { useEffect } from "react";
import { motionAllowed } from "./gesture";

export function SectionNavigation() {
  useEffect(() => {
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
          ".to-lab,.see-steps,.toplink,.footer-index,.signature,.explore,.stage header,.room-card,.story-links",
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
    document.addEventListener("click", navigate);
    return () => document.removeEventListener("click", navigate);
  }, []);
  return null;
}
