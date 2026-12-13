import { Arrow } from "./room";
export const BOOK_URL = "https://book.stringtheoryads.in/";
export function CampaignLink({ variant = "blue", onClick }) {
  return (
    <a
      href={BOOK_URL}
      className={"pill " + variant}
      onClick={onClick}
      referrerPolicy="no-referrer"
    >
      Plan a campaign <Arrow />
    </a>
  );
}
export function Icon({ name, size = 22 }) {
  const shapes = {
    expand: "M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5",
    upload: "M12 16V3m-5 5 5-5 5 5M4 14v6h16v-6",
    download: "M12 3v13m-5-5 5 5 5-5M4 16v5h16v-5",
    replay: "M3 10a9 9 0 1 1 1 7M3 4v6h6",
    pause: "M7 5h3v14H7zm7 0h3v14h-3z",
    play: "M7 4l12 8-12 8Z",
    tick: "M4 12l5 5L20 6",
    screen: "M2 4h20v14H2zM8 21h8M10 8l5 3-5 3z",
    scan: "M3 8V3h5m8 0h5v5M3 16v5h5m8 0h5v-5M7 7h3v3H7zM14 7h3v3h-3zM7 14h3v3H7zM14 14h3v3",
    offer: "M5 3h14v18l-3.5-2-3.5 2-3.5-2L5 21zM8 11l3 3 5-6",
    clock: "M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0M12 6v6l4 2",
    pin: "M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Zm-5 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
    file: "M5 3h9l5 5v13H5zM14 3v6h5M8 13h8M8 17h5",
  };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={name === "pause" || name === "play" ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={shapes[name]} />
    </svg>
  );
}
