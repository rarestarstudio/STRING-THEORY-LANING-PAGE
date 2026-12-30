import { Arrow, Logo } from "./room";
import { CampaignLink } from "./shared";
import { url } from "./venues";

const site = (path) =>
  typeof window !== "undefined" && window.__assets
    ? "https://stringtheoryads.in" + path
    : path;

export const guides = [
  { href: "/advertisers/", label: "For advertisers", short: "Advertisers", purpose: "Create a brief", photo: "second-gym" },
  { href: "/venue-partners/", label: "For venue partners", short: "Venue partners", purpose: "Check your space", photo: "street" },
  { href: "/how-it-works/", label: "Campaign guide", purpose: "Follow a campaign", photo: "pavilion-table" },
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

export function Directory() {
  return (
    <section id="guides" tabIndex={-1} className="directory" aria-labelledby="directory-heading">
      <h2 id="directory-heading">Guides</h2>
      {guides.map(({ href, label, purpose, photo }) => (
        <a key={href} href={site(href)}>
          <img alt="" src={url("/stills/" + photo + ".webp")} loading="lazy" />
          <strong>{label}</strong>
          <span>{purpose}</span>
          <Arrow />
        </a>
      ))}
    </section>
  );
}
