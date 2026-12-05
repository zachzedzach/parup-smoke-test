# The Fourth Club ad creative

## Central creative library

All collected base photos, brand assets, and ad exports are organized in [`creative-library-2026/`](creative-library-2026/). Its `INDEX.csv` records each file’s original path. The library holds copies so existing site and builder references keep working.

## Current smoke-test handoff — December 2026

Two candidate sets are being compared for the five approved person–scenario–angle hypotheses. Start with the [campaign handoff and decision guide](fourth-club-smoke-test-2026/HANDOFF.md). The [three-layout set](fourth-club-intentional-layouts-2026/HANDOFF.md) gives three composition options per concept in 4:5 and 9:16. The [four-format set](fourth-club-smoke-test-2026/HANDOFF-FOUR-FORMATS.md) provides one composition in 4:5, 9:16, 1:1, and 16:9. The four-format set has been rebuilt with the selected salmon-and-lavender Golf Girls photo, revised Social Connection copy, and a corrected wide contact sheet. Neither set is approved as the final campaign. Do not publish or spend from either set.

Detailed copy, image sources, placement recommendations, and attribution status are in [`fourth-club-smoke-test-2026/`](fourth-club-smoke-test-2026/). Rebuild its formats from the project root with `node exports/ads/build-smoke-test-2026.cjs`. The 30-file layout exploration is in [`fourth-club-intentional-layouts-2026/`](fourth-club-intentional-layouts-2026/) and rebuilds from the project root with `python3 exports/ads/build-intentional-layouts-2026.py`. Both use the project Allo fonts in `assets/ads-fonts/`; their SVG files embed the PNG and are not vector-editable. Select a visual direction before polishing or adding more placements.

For ready-to-use taglines, ad headlines and body text, landing-page copy, social posts, signup language, and claim guardrails, see the [brand and ad copy kit](../../docs/MARKETING_COPY_KIT.md).

## Previous campaign — December 2026 (first look)

For people who have never heard of The Fourth Club, each ad immediately labels it “A golf partner app” and explains the benefit in plain language: find golfers to play with, around your schedule, or who enjoy your kind of round. Real golf photography keeps the game and other players at the center. The artwork’s “Get the app” CTA is intended to link to the site’s store-signup path.

| Concept | Feed | Stories/Reels | Lead message |
| --- | --- | --- | --- |
| Find golfers | `awareness-find-golfers-4x5.png` | `awareness-find-golfers-9x16.png` | Find golfers to play golf with. |
| Fit your schedule | `awareness-golf-partners-schedule-4x5.png` | `awareness-golf-partners-schedule-9x16.png` | Golf partners on your schedule. |
| Fit your game | `awareness-golf-your-way-4x5.png` | `awareness-golf-your-way-9x16.png` | Find people who fit your game. |

Each export is 1080px wide: 4:5 for feed and 9:16 for Stories/Reels. Rebuild the PNGs and editable SVGs with `node build-first-look-campaign.cjs` from this folder. The golf photos and the Fourth Club mark are from the project’s `assets/` directory; photo source IDs are recorded in `assets/pexels-golf/sources.json`.

Meta Ads Manager currently has one unpublished draft using the “Find golfers” concept. Its ad review and click-through path were checked on December 4, 2026. Current setup and remaining QA notes are recorded in [LATEST_WORK.md](../../docs/LATEST_WORK.md). The other two concepts are not yet in Ads Manager.

## Previous campaign — December 2026 (value-led)

Three fresh campaign directions focus on the app’s core value: finding golfers who play the same courses around the same times. The artwork leads to the site’s app preview with “Find your round”; it does not call an email signup an app download.

| Concept | Feed | Stories/Reels | Angle |
| --- | --- | --- | --- |
| Tee time | `new-ad-01-tee-time-4x5.png` | `new-ad-01-tee-time-9x16.png` | A tee time is only half the plan; meet golfers who fit your course and schedule. |
| Your schedule | `new-ad-02-your-schedule-4x5.png` | `new-ad-02-your-schedule-9x16.png` | Put the golfer’s own days, times, and courses first. |
| Group chat | `new-ad-03-group-chat-4x5.png` | `new-ad-03-group-chat-9x16.png` | Make finding a group feel easier than another round of scheduling texts. |

All six deliverables are 1080px wide PNGs. Their matching SVGs are editable sources. Rebuild the set with `node build-new-campaign.cjs` from this folder.

## Earlier product mockup exploration — superseded

The `new-product-*` set explored iPhone 17 Pro renders and composed app screens. It was replaced by the first-look campaign above because the phone-heavy layouts did not explain the golf partner service quickly enough for an unfamiliar audience.

## Previous launch-email creative

Four static image ads built from the current site identity and launch-signup offer. Each PNG is ready to upload as a Meta placement asset; the matching SVG is a portable source file. Rebuild with `node build-ads.cjs` from this folder.

| File | Dimensions | Ratio | Suggested placement |
| --- | ---: | ---: | --- |
| `the-fourth-club-ad-9x16.png` | 1080 × 1920 | 9:16 | Reels and Stories |
| `the-fourth-club-ad-4x5.png` | 1080 × 1350 | 4:5 | Instagram and Facebook Feed |
| `the-fourth-club-ad-1x1.png` | 1080 × 1080 | 1:1 | Facebook Marketplace |
| `the-fourth-club-ad-16x9.png` | 1920 × 1080 | 16:9 | Landscape video/feed placements |
| `the-fourth-club-ad-iphone-gradient.png` | 1080 × 1350 | 4:5 | Pink-to-yellow OKLCH feed-ad concept with a floating iPhone |
| `the-fourth-club-ad-iphone17.png` | 1080 × 1350 | 4:5 | Same concept using the iPhone 17 launch render |

## Creative

The same message and photo are adapted to each crop: “There’s room for one more.” The ad describes the intended matching experience and invites golfers to get the first launch email. It says that email will include the link to try the app when it is ready and that the address stays private. The app is not presented as currently available.

Artwork: `roundfolk-women-golfers.webp` and the approved `the-fourth-club-icon-512.png` from the site assets. Headline type uses the installed Allo brand font; text and color are editable in `build-ads.cjs`.

The iPhone concept uses the current brand pink (`#ff5f87`) and yellow (`#ffd447`) interpolated along a short-hue OKLCH path to keep the blend bright through the orange middle. The phone shell uses the supplied transparent iPhone frame. Its welcome screen follows the real app copy and welcome artwork; the call to action remains the launch-email offer. Rebuild this separate concept with `node build-iphone-gradient-ad.cjs`.

The iPhone 17 variant uses artwork from Apple’s September 9, 2025 launch announcement, recovered from the Internet Archive capture at `2025-09-09 18:15:44 UTC`. The archived source image is `assets/apple-iphone-17-hero-250909-archive.jpg`; the isolated lavender front-phone cutout is `assets/apple-iphone-17-lavender-front-cutout.png`. The ad source is `the-fourth-club-ad-iphone17.html`, with the app welcome screen composed over the phone display. Rebuild the PNG with `node build-iphone17-ad.cjs` on a Mac with Firefox installed.

## Movable 3D phone models

The new iPhone 17 Pro USDZ asset is set up as an editable Blender ad scene with separate, repositionable screen and camera-side phones. It includes a replaceable app screenshot, studio lighting, a transparent background and a 1080×1350 preview. Open [the kit guide](../../../../assets/iphone-ad-kit/README.md) for the scene, controls and rebuild steps.
