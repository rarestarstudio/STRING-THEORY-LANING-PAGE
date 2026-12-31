import "lenis/dist/lenis.css";
import "./style.css";
import "./polish.css";
import "./booking.css";
import "./evidence.css";
import "./interaction.css";
import "./finale.css";
import "./preloader.css";
import "./network.css";
import "./comparison.css";
import "./studio.css";
import "./pavilion.css";
import "./guides.css";
import "./edition.css";
import "./daylight.css";
import "./type.css";
import { SmoothScroll } from "./smooth-scroll";
import { Preloader, startPreloader } from "./preloader";
export const metadata = {
  title: "String Theory | Ads on indoor screens",
  description:
    "Preview your ad on screens in cafés, gyms, supermarkets and on campuses. See how to choose a screen, plan when the ad runs and read a sample report.",
  icons: { icon: "/brand/icon.png" },
};
export default function Root({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: startPreloader }} />
      </head>
      <body>
        <SmoothScroll />
        <Preloader />
        {children}
      </body>
    </html>
  );
}
