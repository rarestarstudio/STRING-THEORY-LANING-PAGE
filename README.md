# String Theory • Same ad. Different moment.

String Theory is a digital ambient media network. This repository contains its Next.js 16.5.1 marketing site and field guides.

Read the [art direction prompt](design/ART-DIRECTION.md) and [design rationale](design/DESIGN-NOTES.md) for the decisions behind the edit.

## Review the experience

- Scroll the opening or press Play reel. A wheel or touch gesture interrupts playback. Each venue can also be selected directly.
- Below the opening, move between the café and gym while the ad stays fixed. Switch products to try the same experiment with a dessert.
- In “Where people are”, use arrows, keyboard, drag or swipe to move one venue at a time. Select the photo to preview that placement. The venue photographs are concepts.
- In “Try your ad”, select “Your brand” and type a name to make a monogram poster. Try the poster in different rooms, choose a sample or add a local image or muted video up to 10 seconds and 40 MB. Press Enter in the name field to enlarge the result.
- How it works is an automatic, one-screen demonstration. Use the chapter names to inspect an individual frame or replay the entire sequence.
- Reporting has three weekly totals. Select one and then a day to inspect an example event. Sample CSV exports the seven daily rows. These are illustrative figures for a fictional café campaign and are independent of anything added in the preview.
- Run a campaign and Book a campaign open the campaign portal only when its approved origin is enabled. Otherwise all campaign and login links open the local /booking-status/ page. No local data, venue, brand or files are forwarded.

## Field guides

- /advertisers/ pairs products with four example settings. Edit a three-line brief and download it as text. Each product keeps its own draft while the page remains open.
- /venue-partners/ walks a venue team through sightlines, lighting, screen fit and permissions. Mark items reviewed for each setting and download a local checklist.
- /how-it-works/ follows one illustrative café campaign. The desktop images change as you scroll. On small screens the photographs sit between the steps.
- Only the public venue identifier can pass from a guide to the homepage preview. Use /?venue=gym#preview for a gym example. The other supported identifiers are cafe, market and campus. Drafts, checklist selections and files remain local.
- The closing artwork uses the approved hill and portrait display between the original sky and foreground. The footer labels and links are HTML. Scrolling past the footer never opens the booking site.

## Run

Use Node.js 24 and npm. The production build creates the static export in `out/`. The portable HTML uses the same editable source.

```sh
npm ci
npm run dev
```

For a production check, stop the development process and run the following.

```sh
npm run build
npm run offline -- String-Theory.html
python3 -m http.server 3000 --bind 127.0.0.1 --directory out
```

View http://localhost:3000. The self-contained HTML is built with esbuild from the same React experience for local review. The standalone file contains the landing page. Its guide and booking links require a network connection.

## Change the experience

- app/reel.jsx and app/venues.js handle scene selection, playback, copy and measured display coordinates.
- app/shared.jsx defines BOOK_URL and the shared campaign link. Change the link once here.
- app/experience.jsx holds the main page, local creative handling and enlarged view. app/finale.jsx contains the closing section. app/guide-links.jsx keeps the three field guides in the menu.
- app/network.jsx contains the venue index and carousel. app/context.jsx holds the room comparison. app/daylight.css defines the daylight scenes, single-venue gallery, studio, booking layout and terrace CTA.
- app/room.jsx renders campaign art on each venue. Each front view uses its own 1672 × 941 source plate. app/perspective.jsx and app/second.json place the ad inside the four measured corners of each oblique display.
- app/walkthrough.jsx sets the four 3.2-second chapters. The storyboard is illustrative, independent of the booking service.
- app/report.jsx contains the seven-day sample series, totals, chart, sample events and CSV download.
- app/style.css holds responsive styles and motion rules. Fonts and compressed imagery live under public.
- PLAN.md contains the original numbered review and implementation notes. The design folder covers the changes in this revision.

## Browser checks

Use another terminal while the production export is served locally.

```sh
cd qa
npm install
npx playwright install chromium
npm test
```

CHROMIUM_PATH may specify a local Chromium executable. TEST_URL can select another server. The tests check focus, local uploads, keyboard control, screen alignment, reduced motion, workflow timing, report selections, CSV totals, external booking addresses and unintended outbound requests. They do not submit a booking. The editorial flow and pixel tests also support `TEST_BROWSER=firefox` and `TEST_BROWSER=webkit`. Run `node editorial.cjs` and `node panels.cjs` from the qa folder with the corresponding Playwright engine installed.

For the walkthrough footage, run node qa/capture.cjs or node qa/capture.cjs mobile from the app root. The script captures 30 seconds at 24 fps under /tmp/context-wide or /tmp/context-mobile starting at the fourth venue. The marketing page has no audio playback. The optional preview soundtrack is synthesised by qa/score.py with NumPy and SciPy, then slowed by FFmpeg to accompany the screen recording.

## Before public use

The photographs are generated concepts. They do not establish installed hardware or venue permission. Review actual locations, physical dimensions and rights before release. Verify the walkthrough with the booking product owner. Confirm playback, QR tracking and checkout validation capabilities before presenting reporting as live. No visitor tracking, payment, upload service or real campaign reporting runs in this project.

## Connect the campaign portal

Set **both** public build-time settings only after the backend owner verifies a
single canonical HTTPS origin, including real advertiser authentication, health,
and the exact booking return URL. Until then leave these unset (including for
preview deployments).

```dotenv
NEXT_PUBLIC_BOOKING_ENABLED=true
NEXT_PUBLIC_BOOKING_ORIGIN=https://book.stringtheoryads.in
```

The approved alternatives are exactly `https://book.stringtheoryads.in` or
`https://admin.stringtheoryads.in`, and neither is selected automatically.
Choose only the actual verified backend origin approved for advertiser access;
do not configure the marketing website, a guessed subdomain, or a raw EC2 IP.
The former book origin is not assumed to be migrated. The canonical origin must
match the backend AUTH_BASE_URL, Firebase authorized web domain and Google callback
configuration for that deployed service. Booking buttons route to `/booking` (the protected backend retains that return
path), while the Log in link uses `/signin?next=%2Fdashboard` on the same origin; no intermediate authentication on the
marketing site and no sensitive data or credentials in these variables.

Check HTTPS `GET /api/health`, anonymous booking redirect and real authorized
advertiser sign-in through to `/booking` before setting the flag. Keep the fallback
until those checks pass. Set the flag to false (or remove it) and redeploy the
static site to return to the honest availability screen.
```sh
node --test qa/portal-routes.test.mjs
# Serve both a default build and a separately enabled candidate, then:
CHROMIUM_PATH=/usr/bin/chromium TEST_URL=http://127.0.0.1:3000 node qa/portal-handoff.cjs
```
