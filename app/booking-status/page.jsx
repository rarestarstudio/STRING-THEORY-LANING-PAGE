import { Arrow, Logo } from "../room";
import { PORTAL } from "../portal-routes.mjs";

export const metadata = {
  title: "Campaign access | String Theory",
  robots: { index: false, follow: false },
};

export default function BookingStatus() {
  return (
    <div className="field-guide portal-status">
      <header className="portal-status-mast">
        <a href="/" aria-label="String Theory home"><Logo /></a>
        <a href="/#how">How booking works <Arrow /></a>
      </header>
      <main className="portal-status-main" id="guide">
        <p className="folio">Campaign access</p>
        {PORTAL.enabled ? (
          <>
            <h1>Continue to the <em>campaign portal.</em></h1>
            <p>Sign in securely to plan a campaign, review venues and manage your booking.</p>
            <div className="portal-status-actions">
              <a className="pill blue" href={PORTAL.login} referrerPolicy="no-referrer">Log in <Arrow>→</Arrow></a>
              <a className="ink-link" href={PORTAL.booking} referrerPolicy="no-referrer">Book a campaign <Arrow /></a>
            </div>
          </>
        ) : (
          <>
            <h1>Online booking is <em>not yet available.</em></h1>
            <p>The campaign portal is being prepared. No campaign or payment has been created. In the meantime, explore the venues and see how booking works.</p>
            <div className="portal-status-actions">
              <a className="pill blue" href="/#why">Explore venues <Arrow>→</Arrow></a>
              <a className="ink-link" href="/#how">See booking steps <Arrow /></a>
            </div>
          </>
        )}
      </main>
      <footer className="portal-status-foot">Digital ambient media network · © 2026 Rarestar Creative Studio LLP</footer>
    </div>
  );
}
