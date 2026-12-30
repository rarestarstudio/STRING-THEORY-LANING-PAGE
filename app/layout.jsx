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
  title: "String Theory | Digital Ambient Media Network",
  description:
    "String Theory is a digital ambient media network. Put your brand on indoor screens in cafés, gyms, supermarkets and campuses, right where people decide what to buy.",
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
