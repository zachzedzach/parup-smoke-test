# Handoff — three layout directions

Date: December 4, 2026

## What this set contains

This is the visual-ideation set: three different compositions per customer hypothesis, each exported as 4:5 Feed and 9:16 Stories/Reels. It contains 30 PNGs, 30 matching SVG wrappers, and six contact sheets. The files are 1440×1800 and 1440×2560. It does not include 1:1 square or 16:9.

The builder is [`../build-intentional-layouts-2026.py`](../build-intentional-layouts-2026.py). It uses the actual project Allo fonts and original Fourth Club icon. Rebuild from the project root with:

```sh
python3 exports/ads/build-intentional-layouts-2026.py
```

## How the three layouts differ

1. **Photo-first ribbon:** full-bleed photography with the brand-color message panel crossing the lower portion. The vertical version keeps the panel and main copy around the middle of the safe area.
2. **Editorial poster:** solid brand-color background, brand mark above a framed photo window, then large message copy below. Small concept-specific marks and labels add a different silhouette per ad.
3. **Photo with scenario panel:** full photo behind a concept-specific shape carrying the brand and copy. The shape differs by concept (rounded, angled, outlined, or circular marks).

See all six comparisons: `contact-sheet-layout-{1,2,3}-{4x5,9x16}.jpg` in this folder. Review each option against the stated situation and phone-size legibility before selecting one.

## Concepts and current copy in this set

The set uses the five approved hypotheses: Golf Girls, Golf Crew, Social Connection, Wrong Crowd, and Schedule. It currently has these lines:

| Concept | Headline | Supporting copy |
| --- | --- | --- |
| Golf Girls | Find your golf girls. | Meet other women who love golf as much as you do. |
| Golf Crew | New in town? Let’s golf. | Find local golfers and build your new golf crew. |
| Social Connection | Better than a coffee date. | Meet someone new over a round of golf. |
| Wrong Crowd | Good golf. Wrong crowd. | Find golf partners who enjoy the game the way you do. |
| Schedule | You’re free. Nobody else is. | Find golfers who like to play when you do. |

Social Connection’s coffee-date headline is explicitly rejected. Do not carry it forward; use “Skip small talk. Play nine.” with “Meet someone new through a shared round.” Keep the golf-partner-app description accurate and do not imply romantic matching.

## Photos

This builder uses existing files under `assets/ads/` for Golf Girls, Golf Crew, Social Connection, and Wrong Crowd, and Pexels 9207390 for Schedule. The selected photo sources differ from the four-format set. Review `assets/ads/` and its source notes before transferring a concept to the four-format builder. Do not overwrite the other candidate set’s photo files.

## What remains

- Review all six contact sheets with the user and choose one layout per concept (or choose a consistent common layout if the comparison shows that is stronger).
- Replace the rejected Social Connection line in the selected artwork and campaign copy.
- Check face crops and phone-size text in individual PNGs, particularly the vertical versions. The brief’s working 9:16 safe zone is 6% from sides, 14% from top, and 35% from bottom; confirm this against Meta previews.
- Adapt the chosen layout to 1:1 and 16:9 only after choosing it. Recompose for each ratio rather than scaling or center-cropping.
- Update the main [campaign handoff](../fourth-club-smoke-test-2026/HANDOFF.md) and `docs/LATEST_WORK.md` with the chosen creative direction.

## Release boundary

These are local creative options, not configured or published ads. No Meta campaign, placement, budget, or spend was changed. The product is still in development; the signup dialog must tell visitors that before collecting an email.
