# Scan bench

Renders a realistic hand (and a bank card on a table) at known angles, runs the site's own hand model and
card finder on the pictures, and compares the answers with the truth. The limits in
`packages/engine/src/measure.ts` (`GATES`) and the numbers in `packages/engine/src/vision.ts` come from here.

Run `npm run build` first (the hand model is served from `apps/web/dist`), then:

| Command                                         | What it does                                                                                                                             |
| ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `node scripts/scan-bench/run.mjs hands [n]`     | n random hand poses: how many flat hands pass the gates, and how far off the finger-to-palm proportion is                                |
| `node scripts/scan-bench/run.mjs sides [n]`     | one hand in n poses, from the back and from the palm: which side the model sees, and how much they differ                                |
| `node scripts/scan-bench/run.mjs turned [n]`    | hands turned up to 50° with short, usual and long fingers, without a card: which are measured, how far off                               |
| `node scripts/scan-bench/run.mjs sweeps [n]`    | n guided scans: one hand turned from left to right and tipped, for `apps/web/src/scan/turn.ts` (writes `sweeps.json`, no report)         |
| `node scripts/scan-bench/run.mjs rotations [n]` | n hands turned from the palm to the back in one go (writes `rotations.json`, no report)                                                  |
| `node scripts/scan-bench/run.mjs fingers [n]`   | n hands with thin to thick fingers and even to rough skin, held up and beside a card (keeps the pictures and the true widths; no report) |
| `node scripts/scan-bench/run.mjs cards [n]`     | n random tables (half patterned, a third without a card): cards found, false cards, errors, sloppy taps                                  |
| `node scripts/scan-bench/run.mjs live`          | films hands and tables, and scans them on the real scan page: seconds until measured                                                     |

The hand comes from `@webxr-input-profiles/assets` (MIT) and is drawn with `three` (MIT). Both are fetched
from npm into a temporary folder on the first run; nothing of them ends up in the site. Needs Playwright
with Chromium. A run of 400 hands takes about ten minutes on two cores, 300 tables without a hand under one.

Keep in mind: it is one hand, rendered. It shows which poses, tables and lights the scan copes with, not how
the model reads other people's hands. For that there are the anonymous statistics in the server log
(`handStats` in `apps/api/src/samples.ts`) and ten hands measured with a ruler (gate G1).
