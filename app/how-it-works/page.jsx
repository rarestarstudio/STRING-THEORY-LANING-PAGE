import { Scenes } from "./scenes";
import { GuideFrame } from "../guide-links";
import { CampaignLink } from "../shared";
import { Arrow, Ad } from "../room";

export const metadata = {
  title: "How to plan an indoor ad | String Theory",
  description: "See how a café could advertise a sundae. Choose the screen and hours, prepare the ad and read a sample report.",
};

const steps = [
  ["Place", "Choose a screen.", "Pick a screen diners can see from their table before they order dessert.", "/#why", "Explore venues"],
  ["Timing", "Set the hours.", "Show the ad from 6 to 9 pm, while the café serves sundaes.", "/#how", "See booking steps"],
  ["Ad", "Show the sundae.", "Use a vertical photo or a video up to 10 seconds long. The video plays without sound.", "/?venue=cafe#preview", "Try your ad"],
  ["Review", "Check the details.", "Check the screen, dates and hours. The preview does not reserve a screen.", "/advertisers/?venue=cafe#write", "Create a brief"],
  ["Report", "Read the report.", "A play means the screen showed the ad. It can’t tell you who watched. QR scans and offers used at checkout need separate tracking.", "/#measurement", "See a sample report"],
];

export default function HowItWorks() {
  return (
    <GuideFrame current="/how-it-works/">
      <section className="campaign-title">
        <p className="folio">Sample café campaign</p>
        <h1>How to plan<br /><em>a café ad.</em></h1>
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
      <div className="campaign-outro"><p>Online booking is currently unavailable.</p><CampaignLink /></div>
    </GuideFrame>
  );
}
