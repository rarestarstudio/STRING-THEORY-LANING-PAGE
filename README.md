# String Theory • The room is half the ad

A private Next.js 16.5.1 website revision for Rarestar Creative Studio LLP.

## Review the experience

- Scroll the opening or press Play reel. A wheel or touch gesture interrupts playback. Each venue can also be selected directly.
- Select At the table to switch from the café ad to the shared dessert. In The network, choose a venue to see its sample campaign or compare a single ad in a café and gym. The venue photographs are concepts.
- In Ad placements, select a poster or Preview your ad. Hold the poster constant and change the setting. Choose a second sample for the same wall, type a brand name, or add a local image or muted video up to 10 seconds and 40 MB.
- How it works is an automatic, one-screen demonstration. Use the chapter names to inspect an individual frame or replay the entire sequence.
- Reporting has three weekly totals. Select one and then a day to inspect an example event. Sample CSV exports the seven daily rows. These are illustrative figures for a fictional café campaign and are independent of anything added in the preview.
- Run a campaign, Book a campaign and Plan a campaign all open https://book.stringtheoryads.in/ in the same tab. The external product handles booking. No local data, venue, brand or files are forwarded.

## Run

Use Node.js 24 and npm. This archive includes a prebuilt static export in out, the editable application, browser checks and the portable HTML.

```sh
npm ci
npm run dev
```

For a production check, stop the development process and run the following.

```sh
npm run build
npm run offline
python3 -m http.server 3000 --bind 127.0.0.1 --directory out
```

View http://localhost:3000. The self-contained HTML is built with esbuild from the same React experience for local review. A network connection is needed to visit the external booking site.

## Change the experience

- app/reel.jsx and app/venues.js handle scene selection, playback, copy and measured display coordinates.
- app/shared.jsx defines BOOK_URL and the shared campaign link. Change the link once here.
- app/experience.jsx holds the main page, local creative handling, enlarged view and closing sequence.
- app/dessert.jsx handles the café scene. app/network.jsx contains the venue carousel and placement gallery. app/network.css defines their layout and the site’s campaign styling.
- app/room.jsx renders campaign art on each venue. Each screen rectangle is measured against its own 1672 × 941 source plate.
- app/walkthrough.jsx sets the four 3.2-second chapters. The storyboard is illustrative, independent of the booking service.
- app/report.jsx contains the seven-day sample series, totals, chart, sample events and CSV download.
- app/style.css holds responsive styles and motion rules. Fonts and compressed imagery live under public.
- PLAN.md contains 500 numbered review and implementation notes. The PDF is arranged in 20 chapters.

## Browser checks

Use another terminal while the production export is served locally.

```sh
cd qa
npm install
npx playwright install chromium
npm test
```

CHROMIUM_PATH may specify a local Chromium executable. TEST_URL can select another server. The tests check focus, local uploads, keyboard control, screen alignment, reduced motion, workflow timing, report selections, CSV totals, external booking addresses and unintended outbound requests. They do not submit a booking.

For the walkthrough footage, run node qa/capture.cjs or node qa/capture.cjs mobile from the app root. The script captures 30 seconds at 24 fps under /tmp/context-wide or /tmp/context-mobile starting at the fourth venue. The marketing page has no audio playback. The optional preview soundtrack is synthesised by qa/score.py with NumPy and SciPy, then slowed by FFmpeg to accompany the screen recording.

## Before public use

The photographs are generated concepts, not evidence of installed hardware or venue permission. Review actual locations, physical dimensions and rights before release. Verify the walkthrough with the booking product owner. Confirm playback, QR tracking and checkout validation capabilities before presenting reporting as live. No visitor tracking, payment, upload service or real campaign reporting runs in this project.
