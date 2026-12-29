import { GuideFrame } from "../guide-links";
import Brief from "./brief";

export const metadata = {
  title: "For advertisers | String Theory",
  description: "Choose a product and a setting. See a placement concept and write a short creative brief for an indoor screen.",
};

export default function Advertisers() {
  return <GuideFrame current="/advertisers/"><Brief /></GuideFrame>;
}
