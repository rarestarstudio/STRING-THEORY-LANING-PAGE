import { GuideFrame } from "../guide-links";
import { Arrow } from "../room";
import SiteVisit from "./site-visit";

export const metadata = {
  title: "Screen checklist for venue owners | String Theory",
  description: "Check whether visitors can see a 32-inch screen at your venue. Review glare, wall space, power and permission, then save your checklist.",
};

export default function VenuePartners() {
  return (
    <GuideFrame current="/venue-partners/">
      <section className="host-scene">
        <img src="/stills/street.webp" alt="A café on a rainy Bengaluru evening, shown as a venue concept." fetchPriority="high" />
        <div>
          <p className="folio">For venue owners</p>
          <h1>Where could a<br />screen <em>go?</em></h1>
          <p>Find a visible spot for a 32-inch screen that keeps walkways clear.</p>
          <a className="pill blue" href="#visit">Check your space <Arrow>↓</Arrow></a>
        </div>
        <small>Bengaluru · Example venue</small>
      </section>
      <SiteVisit />
    </GuideFrame>
  );
}
