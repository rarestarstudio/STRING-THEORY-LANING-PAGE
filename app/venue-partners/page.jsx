import { GuideFrame } from "../guide-links";
import { Arrow } from "../room";
import SiteVisit from "./site-visit";

export const metadata = {
  title: "For venue partners | String Theory",
  description: "Walk through a potential screen location from a visitor’s point of view. Take a placement checklist back to your team.",
};

export default function VenuePartners() {
  return (
    <GuideFrame current="/venue-partners/">
      <section className="host-scene">
        <img src="/stills/street.webp" alt="A café on a rainy Bengaluru evening, shown as a venue concept." fetchPriority="high" />
        <div>
          <p className="folio">For venue partners</p>
          <h1>Where do<br />people <em>pause?</em></h1>
          <p>Find a spot your visitors naturally look towards.</p>
          <a className="pill blue" href="#visit">Check your space <Arrow>↓</Arrow></a>
        </div>
        <small>Bengaluru · Venue concept</small>
      </section>
      <SiteVisit />
    </GuideFrame>
  );
}
