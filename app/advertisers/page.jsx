import { GuideFrame } from "../guide-links";
import Brief from "./brief";

export const metadata = {
  title: "Plan an indoor ad | String Theory",
  description: "Choose a product, see an example ad and download a brief with your offer, timing and what customers should do.",
};

export default function Advertisers() {
  return <GuideFrame current="/advertisers/"><Brief /></GuideFrame>;
}
