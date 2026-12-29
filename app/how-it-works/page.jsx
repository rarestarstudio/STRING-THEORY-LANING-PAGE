import { Scenes } from "./scenes";
import { GuideFrame } from "../guide-links";
import { CampaignLink } from "../shared";
import { Arrow, Ad } from "../room";

export const metadata = {
  title: "How a campaign works | String Theory",
  description: "Follow a sample sundae campaign from a Bengaluru café to the play log, and see how to prepare your own creative.",
};

const steps = [
  ["Place", "Before the bill arrives.", "After Hours wants friends to share a sundae. A café table puts the offer within sight while there’s still time to order.", "/#why", "See the four settings"],
  ["Timing", "An evening at the table.", "In this example, the ad runs from 6 to 9 pm. For your campaign, choose hours when the offer is available and someone can act on it.", "/#how", "Watch the booking steps"],
  ["Creative", "Two spoons with that?", "Show the sundae first. Make the invitation readable with the sound off. In the preview, use a portrait image or a video up to 10 seconds. Aim for 9:16 and keep the file within 40 MB.", "/?venue=cafe#preview", "Try your own artwork"],
  ["Review", "One last look.", "Check the venue, dates, hours and artwork together. The preview stays on your device. Open the booking site separately when you’re ready to plan a campaign.", "/advertisers/?venue=cafe#write", "Prepare a brief"],
  ["Report", "What ran, and when?", "A completed play records delivery. Scans need a tracked code. Redemptions need checkout verification. None of these counts tells you how many people looked at the screen.", "/#measurement", "Inspect the sample report"],
];

export default function HowItWorks() {
  return (
    <GuideFrame current="/how-it-works/">
      <section className="campaign-title">
        <p className="folio">Campaign guide / Café example</p>
        <h1>One sundae.<br /><em>Five decisions.</em></h1>
        <div className="campaign-print"><Ad index={0} /></div>
        <a className="ink-link" href="#steps">Follow the campaign <Arrow>↓</Arrow></a>
      </section>
      <section id="steps" className="campaign-essay">
        <Scenes />
        <ol>
          {steps.map(([name, title, detail, target, label], i) => (
            <li key={name}>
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
