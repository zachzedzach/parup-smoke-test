# Campaign handoff and decision guide

Date: December 4, 2026

## Separate handoffs to compare

The other agent's brief and proposed workflow are in [`docs/AD_CREATIVE_HANDOFF.md`](../../../docs/AD_CREATIVE_HANDOFF.md). This handoff records the output state from this work. Read both before choosing which workstream to keep.

Two creative folders are present:

1. [Three-layout exploration](../fourth-club-intentional-layouts-2026/HANDOFF.md): 30 files (five hypotheses × three visual layouts × two ratios: 4:5 and 9:16), plus six contact sheets. It explores visual directions but does not include square or 16:9. Its rendered files may be stale relative to the current builder.
2. [Four-format campaign set](HANDOFF-FOUR-FORMATS.md): 20 files (five hypotheses × one layout × four ratios: 4:5, 9:16, 1:1, 16:9), plus four contact sheets. All four formats were rebuilt with the selected Golf Girls image, updated Story layout, revised Social Connection copy, and landscape-proportioned 16:9 preview sheet.

These sets use different source photos and compositions; the same filenames do not mean they are identical. The fast review can be a low-resolution 15-up concept board (as the other handoff recommends) or a visual comparison of the existing three-layout sheets. The four-format sheet now presents wide ads in landscape cells. The three-layout set remains an unreviewed visual exploration.

## Approved customer hypotheses

These are hypotheses for the smoke test, not validated findings. Keep the person, scenario, and angle distinct:

| Concept | Person and scenario | Angle |
| --- | --- | --- |
| Golf Girls | A woman who enjoys golf but does not have female golf friends; her usual friends do not play | Belonging and female friendship |
| Golf Crew | A recreational golfer who moved and lost access to his previous golf group | Build a new social circle through golf |
| Social Connection | A single golfer who would rather meet through a shared activity than repeat conventional first-date routines | Organic connection through shared interests |
| Wrong Crowd | A regular golfer repeatedly paired with someone whose pace, atmosphere, or playing style does not fit | Comfort and control over the social experience |
| Schedule | A busy golfer gets free time when their usual group cannot play | Convenience and independence |

Do not turn these into five generic “find golfers” ads. The headline and photo should make each situation recognizable to someone who has never heard of The Fourth Club.

## Approved brand and truthful signup path

- Use the original pink golf-ball logo and the actual Allo font. Brand colors are cream `#fff9e9`, forest green `#176b50`, bright pink `#ff5f87`, and warm yellow `#ffd447` used sparingly.
- Every concept should identify The Fourth Club as “A golf partner app.” Use the exact site mark; do not regenerate its lettering or logo.
- The app is not available in the app stores today. The page may feel like a real product before the visitor clicks; the signup dialog must explain the app is getting ready and the email is for the future download link before the visitor submits their address.
- Do not invent current golfers, tee-time availability, endorsements, product features, testimonials, or romantic matching. Photos are illustrative, not customers or endorsers.
- Social Connection is an experimental hypothesis. Keep its copy about meeting through golf and the shared interest; do not imply the product is a dating service. Check Meta’s classification and rules before delivery.

## Copy currently recorded in the matrix

See [copy-and-placement-matrix.md](copy-and-placement-matrix.md) for the complete person–scenario–angle and Meta fields. Artwork lines currently used by the four-format builder:

| Concept | Artwork headline | Supporting copy |
| --- | --- | --- |
| Golf Girls | Find your golf girls. | Meet other women who love golf as much as you do. |
| Golf Crew | New in town? Let’s golf. | Find local golfers and build your new golf crew. |
| Social Connection | Skip small talk. Play nine. | Meet someone new through a shared round. |
| Wrong Crowd | Good golf. Wrong crowd. | Find golf partners who enjoy the game the way you do. |
| Schedule | You’re free. Nobody else is. | Find golfers who like to play when you do. |

The current Social Connection primary text was shortened to fit Meta’s 125-character Instagram Feed text recommendation. Recheck all fields against the actual selected placements when building the campaign.

## Photo direction and sources

Use licensed Pexels photos as the base when they fit the scenario. It is acceptable to alter a base image to create fictional people, but record which source photo was used and clearly mark the result as generated. Never imply the pictured people are real members or endorsers.

- Golf Girls: generated fictional adult women in salmon and lavender golf shirts, based on Pexels 20739659. Current asset: `assets/ads/golf-girls-friendship-generated.png`.
- Golf Crew: Pexels 5044298 in the four-format set; alternate set uses a generated image in `assets/ads/golf-crew-generated.png`.
- Social Connection: generated fictional adults based on Pexels 6542481 in the four-format set; alternate set uses `assets/ads/social-connection-generated.png`.
- Wrong Crowd: the four-format set pairs Pexels 32031151 with 38728231. Alternate set uses `assets/ads/wrong-crowd-speaker-generated.png`.
- Schedule: Pexels 9207390.

The source inventory is [`assets/pexels-golf/sources.json`](../../../assets/pexels-golf/sources.json). More detail for the four-format set is in [photo-sources.md](photo-sources.md).

## Attribution and delivery state

The local signup flow was previously verified for all five `utm_content` values: synthetic `.invalid` submissions stored the expected source in the private signup Sheet, and all test rows were removed and confirmed absent. That verifies the earlier local client and backend path; it does not make the latest site edits live. The current local site changes remain unpublished.

Do not publish or spend advertising funds as part of creative production. No budget or activation was authorized in this campaign brief. Ads Manager’s present state has not been rechecked. Before any launch, update the live site, confirm signup attribution, inspect the current draft, preview every enabled placement, confirm the ad objective and Utah targeting, check Social Connection policy treatment, and get the user’s launch authorization.

## Fast path from here

1. Use the two linked agent handoffs to choose between “review concept layouts first” and “review the four-format campaign set first.”
2. If choosing the three-layout route, inspect the six existing sheets or make one low-resolution 15-up board, then pick one concept layout per ad.
3. If choosing the four-format route, review the refreshed four sheets and full-size assets, including the 16:9 layout.
4. Fix only visible crop or readability problems in the selected route. Compose 4:5, 9:16, 1:1, and 16:9 independently as needed.
5. Record the choice and verified output state in `docs/LATEST_WORK.md`.

## Files to avoid confusing with this campaign

- `exports/ads/the-fourth-club-ad-16x9.png` and `the-fourth-club-ad-1x1.png` are older one-off creative, not the five-hypothesis campaign.
- `exports/ads/awareness-*`, `exports/ads/new-ad-*`, and `exports/ads/new-product-*` are previous campaign explorations. They are not the approved five-concept test.
- The two current candidate folders are the ones linked at the top of this handoff.
