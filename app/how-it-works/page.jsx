import { Scenes } from "./scenes";
import { GuideFrame } from "../guide-links";
import { CampaignLink } from "../shared";
import { Arrow, Ad } from "../room";

export const metadata = {
  title: "How a campaign works | String Theory",
  description: "Follow a sample sundae campaign from a Bengaluru café to the play log, and see how to prepare your own creative.",
};

const steps = [
  ["Place", "Before the bill.", "At a café table, friends still have time to order a sundae.", "/#why", "Explore venues"],
  ["Timing", "Evening coffee.", "Run the ad from 6 to 9 pm, while the kitchen serves dessert.", "/#how", "See booking steps"],
  ["Creative", "Two spoons?", "Lead with the sundae. Use a silent portrait image or video up to 10 seconds.", "/?venue=cafe#preview", "Try your ad"],
  ["Review", "One last look.", "Check the screen, dates and hours. Your preview stays on your device.", "/advertisers/?venue=cafe#write", "Create a brief"],
  ["Report", "What ran?", "Plays confirm delivery, not attention. Track scans by QR code and verify redemptions at checkout.", "/#measurement", "See a sample report"],
];

export default function HowItWorks() {
  return (
    <GuideFrame current="/how-it-works/">
      <section className="campaign-title">
        <p className="folio">Sample café campaign</p>
        <h1>One sundae.<br /><em>Five decisions.</em></h1>
        <div className="campaign-print"><Ad index={0} /></div>
        <a className="ink-link" href="#steps">Follow the campaign <Arrow>↓</Arrow></a>
      </section>
      <section id="steps" className="campaign-essay">
        <Scenes />
        <ol>
          {steps.map(([name, title, detail, target, label], i) => (
            <li key={name}>
              {i === 1 && <img className="mobile-detail" alt="The café at dusk." loading="lazy" src="/stills/street.webp" />}
              {i === 2 && <img className="mobile-detail" alt="Brownie sundae close-up" loading="lazy" src="/stills/brownie.webp" />}
              <p className="folio">0{i+1} / {name}</p>
              <h2>{title}</h2>
              <p>{detail}</p>
              <a className="ink-link" href={target}>{label} <Arrow /></a>
            </li>
          ))}
        </ol>
      </section>
      <div className="campaign-outro"><p>Have a venue in mind?</p><CampaignLink /></div>
    </GuideFrame>
  );
}
