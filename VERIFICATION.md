# Private build verification · 12 December 2026

The Next.js 16.5.1 production export built successfully with Node.js 24. The exported home page matched the response from the private HTTP preview. The booking domain returned a String Theory campaign page. No booking was created.

## Results in Chromium

- The four poster positions matched their wall openings at 12 viewport sizes from 320 × 568 to 2560 × 1080. No horizontal overflow in the tested layouts.
- Reel playback, pause, wheel interruption, direct scene jumps and backward navigation passed.
- Creative tests covered sample selection, name and colour, JPEG, WebM, invalid files, time limits, video mute, reset, full-screen controls, Escape and focus restoration.
- All six campaign anchors pointed to the same external HTTPS root. No outbound requests occurred during the tested local interactions.
- The booking animation fitted a single view at 320 × 568, 390 × 844, 768 × 1024, 1366 × 768 and 1440 × 900. Playback, pause, resume, offscreen suspension, manual frame selection, finish and replay passed.
- All 21 sample measure and day combinations matched the expected event labels. The seven CSV rows summed to 1,090 plays, 98 scans and 42 redemptions. These figures are illustrative only.
- An automated axe scan returned no violations in the tested state. Physical-device tests and a full accessibility review remain separate checks.
- The self-contained HTML was tested through a local HTTP server. Browser file-opening policies vary. The two MP4 edits are 30 seconds each with stereo audio.
