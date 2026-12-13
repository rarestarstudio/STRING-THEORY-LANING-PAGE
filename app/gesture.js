// All pointer gestures have a visible button alternative. Native vertical scroll
// and zoom remain in charge on touchscreens.
export function motionAllowed() {
  return !matchMedia("(prefers-reduced-motion:reduce)").matches;
}

export function positionLight(e) {
  if (e.pointerType !== "mouse" || !motionAllowed()) return;
  const target = e.currentTarget,
    frame = target.getBoundingClientRect();
  target.style.setProperty(
    "--mx",
    ((e.clientX - frame.x) / frame.width - 0.5).toFixed(3),
  );
  target.style.setProperty(
    "--my",
    ((e.clientY - frame.y) / frame.height - 0.5).toFixed(3),
  );
}
export function settleLight(e) {
  e.currentTarget.style.removeProperty("--mx");
  e.currentTarget.style.removeProperty("--my");
}

// A brief transition links a miniature to its real placement. The live ad is
// already updated underneath. Nothing is cloned from an uploaded file.
export function flyPoster(button, destination) {
  if (!destination || !button || !motionAllowed()) return;
  const from = button.getBoundingClientRect(),
    to = destination.getBoundingClientRect();
  if (to.top < 0 || to.bottom > innerHeight || from.top > innerHeight) return;
  document.querySelectorAll(".moving-print").forEach((p) => p.remove());
  const ad = button.querySelector(".ad").cloneNode(true);
  ad.classList.add("moving-print");
  const dx = to.left - from.left + (to.width - from.width) / 2;
  const dy = to.top - from.top + (to.height - from.height) / 2;
  Object.assign(ad.style, {
    left: from.left + "px",
    top: from.top + "px",
    width: from.width + "px",
    height: from.height + "px",
  });
  document.body.appendChild(ad);
  const animation = ad.animate(
    [
      { transform: "translate(0,0) scale(1)", opacity: 1 },
      {
        transform:
          "translate(" +
          dx * 0.32 +
          "px," +
          (dy * 0.35 - 40) +
          "px) rotate(-7deg) scale(1.15)",
        offset: 0.35,
        opacity: 1,
      },
      {
        transform:
          "translate(" +
          dx +
          "px," +
          dy +
          "px) scale(" +
          to.width / from.width +
          "," +
          to.height / from.height +
          ")",
        opacity: 0,
      },
    ],
    { duration: 520, easing: "cubic-bezier(.2,.55,.22,1)" },
  );
  animation.onfinish = animation.oncancel = () => ad.remove();
}

export function viewSwipe(start, select, active) {
  return {
    onPointerDown(e) {
      if (!e.isPrimary || e.button !== 0 || e.target.closest("button,a,input"))
        return;
      e.currentTarget.setPointerCapture(e.pointerId);
      start.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
    },
    onPointerCancel() {
      start.current = null;
    },
    onPointerUp(e) {
      const p = start.current;
      if (!p || e.pointerId !== p.id) return;
      start.current = null;
      const dx = e.clientX - p.x;
      if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(e.clientY - p.y) * 1.5) {
        select((active + (dx < 0 ? 1 : 3)) % 4);
      }
    },
  };
}
