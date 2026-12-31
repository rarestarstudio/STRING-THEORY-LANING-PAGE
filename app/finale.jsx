import { Arrow } from "./room";
import { BOOK_URL, CampaignLink } from "./shared";
import { url } from "./venues";

export function Finale() {
  return (
    <footer id="footer" className="finale">
      <section id="book" tabIndex={-1} className="closing" aria-labelledby="closing-title">
        <div className="horizon" aria-hidden="true">
          <img src={url("/stills/pavilion-end.webp")} width="1586" height="992" loading="lazy" alt="" />
          <picture>
            <source media="(max-width: 760px)" width="720" height="540"
              srcSet={url("/stills/pavilion-hill-portrait.webp")} />
            <img className="hill" src={url("/stills/pavilion-hill.webp")} width="1586" height="540"
              loading="lazy" alt="" onError={({currentTarget}) => {
                const source = currentTarget.previousElementSibling;
                if (source.media !== "not all") source.media = "not all";
              }} />
          </picture>
        </div>
        <a className="signature" href={BOOK_URL} referrerPolicy="no-referrer" aria-label="String Theory booking">
          <img className="mark" src={url("/brand/wordmark.svg")} width="1524" height="432" alt="String Theory" loading="lazy" />
        </a>
        <div className="footer-index" role="navigation" aria-label="Footer">
          <div>
            <strong>Explore</strong>
            <a href="#why">Venues</a>
            <a href="#preview">Try your ad</a>
          </div>
          <div>
            <strong>Campaigns</strong>
            <a href="#how">How it works</a>
            <a href="#measurement">Reporting</a>
          </div>
          <a className="launch-link" href={BOOK_URL} referrerPolicy="no-referrer">
            Book a campaign <Arrow />
          </a>
        </div>
        <div className="close-copy">
          <h2 id="closing-title">Choose a <em>screen.</em></h2>
          <p>Online booking is currently unavailable.</p>
          <CampaignLink label="Run a campaign" />
        </div>
      </section>
      <div className="footer-baseline">
        <div>Digital ambient media network</div>
        <small>© 2026 Rarestar Creative Studio LLP</small>
        <a className="toplink" href="#top">Back to top <Arrow>↑</Arrow></a>
      </div>
    </footer>
  );
}
