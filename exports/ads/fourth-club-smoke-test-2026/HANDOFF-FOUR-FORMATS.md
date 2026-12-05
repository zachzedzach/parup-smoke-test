# Handoff — one layout in four formats

Date: December 4, 2026

## What this set contains

Five approved hypotheses × four ratios = 20 image files. Each PNG has a same-size SVG wrapper that embeds the PNG; the SVG is a container, not editable vector artwork.

| Format | Dimensions | Files |
| --- | --- | --- |
| 4:5 | 1440×1800 | `*-4x5.png` |
| 9:16 | 1440×2560 | `*-9x16.png` |
| Square | 1440×1440 | `*-1x1.png` |
| Wide | 1920×1080 | `*-16x9.png` |

All 20 PNGs and four contact sheets are in this folder. Rebuild them with `node exports/ads/build-smoke-test-2026.cjs`. Source composition is [`../build-smoke-test-2026.py`](../build-smoke-test-2026.py). The set uses the project icon and Allo fonts.

## Current state

- All 20 PNGs and four contact sheets have been rebuilt after the photo, crop, Story layout, and copy corrections.
- Golf Girls now uses the selected salmon-and-lavender photo at `assets/ads/golf-girls-friendship-generated.png`; both women are visible in all four crops.
- The 9:16 composition uses a large photo above a full-width brand-color message area, with no small card over a blurred background.
- The 16:9 contact sheet uses landscape-sized thumbnails. The individual wide files use a photo-left, text-right layout.
- Final placement overlay checks still need to happen in Ads Manager.

## Current files and sources

| Concept | Current photo | Notes |
| --- | --- | --- |
| Golf Girls | `assets/ads/golf-girls-friendship-generated.png` | The selected fictional adult women in salmon and lavender shirts, based on a Pexels composition. The four crops are rebuilt and checked. |
| Golf Crew | Pexels 5044298 | Recreational group photo. |
| Social Connection | `assets/campaign-2026-dec/golf-connection-generated.png` | Fictional adults based on Pexels 6542481. Check whether its generated-photo look feels natural enough. |
| Wrong Crowd | Pexels 32031151 + 38728231 | Two-photo contrast between different round styles. |
| Schedule | Pexels 9207390 | Golfer ready to play. |

Full source notes: [photo-sources.md](photo-sources.md). The generated originals and related Pexels base files are in `assets/campaign-2026-dec/` and `assets/pexels-golf/`; do not delete originals. The source manifest is `assets/pexels-golf/sources.json`.

## Current message set

| Concept | Headline | Supporting copy |
| --- | --- | --- |
| Golf Girls | Find your golf girls. | Meet other women who love golf as much as you do. |
| Golf Crew | New in town? Let’s golf. | Find local golfers and build your new golf crew. |
| Social Connection | Skip small talk. Play nine. | Meet someone new through a shared round. |
| Wrong Crowd | Good golf. Wrong crowd. | Find golf partners who enjoy the game the way you do. |
| Schedule | You’re free. Nobody else is. | Find golfers who like to play when you do. |

Social Connection’s rejected “Better than a coffee date” execution is not in this set’s artwork builder anymore. The copy matrix holds Meta primary text, headline, description, and `utm_content`; use that as the copy source. The current Social Connection primary text was shortened below Meta’s 125-character Instagram Feed recommendation.

## Placement notes

- Use 4:5 as the recommended Facebook and Instagram Feed creative.
- Use 9:16 for Stories/Reels; check top/bottom and right-side overlays in Ads Manager.
- Use square where a square image is useful and accepted.
- Use the 16:9 wide file only in placements that accept a landscape image. Meta’s current Facebook Video Feeds image specs allow aspect ratios from 1.91:1 through 4:5; 16:9 fits that range, but the actual placement and preview must be checked. References are in [campaign-configuration.md](campaign-configuration.md).
- Exclude Audience Network native/banner/interstitial and rewarded video, Right column, Search results, WhatsApp Status, and any placement that turns the text into a tiny or awkward crop.

## Fastest next actions

1. Open the four refreshed contact sheets and choose the five-concept direction.
2. If the four-format set is selected, preview its 4:5, 9:16, square, and 16:9 files in the intended Meta placements and make only necessary adjustments.
3. Record those preview results in `placement-qc.md`; then the creative exports are ready for campaign configuration review.
4. Keep this set separate from the 30-image, three-layout exploration until the direction is chosen.

## Campaign and release status

Attribution for all five `utm_content` values was verified earlier through the local form flow and deployed backend using synthetic `.invalid` emails; test rows were removed. The local website changes that carry attribution remain unpublished. No Ads Manager configuration was changed for this image work, and no budget or ad activation is approved here. Do not publish or spend. Before launch, update the site, inspect the current Ads Manager draft, preview every placement, confirm Utah targeting/objective/dates, verify the Social Connection policy classification, and obtain user authorization.
