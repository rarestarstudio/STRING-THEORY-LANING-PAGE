import { Arrow, Logo } from "./room";
import { CampaignLink } from "./shared";
import { url } from "./venues";

const site = (path) =>
  typeof window !== "undefined" && window.__assets
    ? "https://stringtheoryads.in" + path
    : path;

export const guides = [
  { href: "/advertisers/", label: "For advertisers", short: "Advertisers" },
  { href: "/venue-partners/", label: "For venue partners", short: "Venue partners" },
  { href: "/how-it-works/", label: "Campaign guide" },
];

export function GuideLinks({ current }) {
  return (
    <div className="guide-links" role="navigation" aria-label="Guides">
      {guides.map(({ href, label, short = label }) => (
        <a key={href} href={site(href)} aria-current={current === href ? "page" : undefined}>{current ? short : label}{!current && <Arrow />}</a>
      ))}
    </div>
  );
}

export function GuideFrame({ current, children }) {
  return (
    <div className="field-guide" id="guide-top">
      <a href="#guide" className="skip">Skip to content</a>
      <div className="guide-mast" role="banner">
        <a href="/" aria-label="String Theory home"><Logo /></a>
        <GuideLinks current={current} />
        <CampaignLink label="Book a campaign" />
      </div>
      <main id="guide" tabIndex={-1}>{children}</main>
      <div role="contentinfo" className="guide-end">
        <a href="/" aria-label="String Theory home"><Logo /></a>
        <a href="/#why">Explore venues</a>
        <a href="/#preview">Try your ad</a>
        <a href="#guide-top">Back to top <Arrow>↑</Arrow></a>
        <small>© 2026 Rarestar Creative Studio LLP</small>
      </div>
    </div>
  );
}
