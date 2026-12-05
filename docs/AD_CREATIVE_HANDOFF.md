# The Fourth Club ad creative handoff

## Current direction

Make the ads feel like something a golfer would actually want, in words golfers recognize. The product is a golf partner app that helps people find playing partners around their courses, schedules, pace, skill, and preferred kind of round. The campaign is a smoke test for five different customer hypotheses, not five rewrites of a generic partner-finder ad.

The user wants **three genuinely different layouts for each of the five concepts**. Keep the person, scenario, and angle for each concept intact while testing visual composition. The fast review step is a single low-resolution 15-up sheet (five concepts × three layout ideas). Get the ideas legible at thumbnail size before producing more full-size exports. Use the current source photos first; avoid another batch of generated images until a visual direction is chosen. After the ideas are selected, compose Feed and Stories/Reels separately and check every output at phone size.

The user wants the product to feel as desirable and useful as a childhood-favorite fictional object: immediately understandable, exciting, and like it belongs in a real golfer’s life. Visitors should be able to leave an email for the eventual download link. Do not say the app is available now. The signup gate explains the app is getting ready when the visitor tries to get it. Never invent live golfers, matching inventory, tee-time availability, reviews, or testimonials.

## Verified project state

- The active site repository is `/Users/zachgardner/School/BYU Fall 2026/LISA ENT 401/smoke-test/parup-pages`.
- The current export set is in [`exports/ads/fourth-club-smoke-test-2026/`](../exports/ads/fourth-club-smoke-test-2026/). It has five concepts in four separately composed formats: 4:5 (1440×1800), 9:16 (1440×2560), 1:1 (1440×1440), and 16:9 (1920×1080), each as PNG plus SVG. Contact sheets are in the same folder.
- Rebuild that set with `node exports/ads/build-smoke-test-2026.cjs`. Its Python source is `exports/ads/build-smoke-test-2026.py`.
- The latest matrix, copy, placements, photo notes, and attribution status are in [`copy-and-placement-matrix.md`](../exports/ads/fourth-club-smoke-test-2026/copy-and-placement-matrix.md), [`campaign-configuration.md`](../exports/ads/fourth-club-smoke-test-2026/campaign-configuration.md), [`placement-qc.md`](../exports/ads/fourth-club-smoke-test-2026/placement-qc.md), and [`photo-sources.md`](../exports/ads/fourth-club-smoke-test-2026/photo-sources.md).
- The site’s product and signup context is in [`README.md`](../README.md) and [`MARKETING_COPY_KIT.md`](MARKETING_COPY_KIT.md).
- Original brand files: `assets/the-fourth-club-icon-512.png` and `assets/ads-fonts/Allo-Black.otf`, `Allo-SemiBold.otf`, `Allo-Regular.otf`. Use the original icon and Allo. The campaign palette from the source assets is cream `#fff9e9`, pink `#ff5f87`, forest green `#176b50`, and warm yellow `#ffd447`.
- The selected Golf Girls image is `assets/ads/golf-girls-friendship-generated.png` (salmon and lavender shirts). The Social Connection image is `assets/campaign-2026-dec/golf-connection-generated.png`. Both show fictional people based on Pexels compositions, not customers or endorsers.

## 16:9 preview status

The 16:9 campaign PNGs are 1920×1080 side-by-side photo/message compositions. The first contact sheet showed them in tall cells, leaving large blank space under the thumbnails. The four-format builder now uses landscape-proportioned cells for the wide sheet, and the individual Golf Girls 16:9 image has been reviewed. Check the other wide ads and actual placement previews in Ads Manager before delivery. Keep wide-format review separate from Stories/Reels safe-zone checks.

## Five hypotheses and current copy

The hypotheses below are strategic guesses, not validated findings. The current project matrix uses “Skip small talk. Play nine.” for Social Connection; the earlier coffee-date headline was rejected. Social Connection remains experimental and requires a Meta policy review.

| Concept | Person and scenario | Angle | Current artwork headline and support | `utm_content` |
|---|---|---|---|---|
| Golf Girls | A woman who loves golf but lacks female golf friends; her existing friends do not golf. | Belonging and female friendship. | **Find your golf girls.** Meet other women who love golf as much as you do. | `golf_girls` |
| Golf Crew | A recreational golfer who moved and lost access to his old golf group. | Build a new local social circle through golf. | **New in town? Let’s golf.** Find local golfers and build your new golf crew. | `golf_crew` |
| Social Connection | A single golfer who prefers meeting through a shared interest to another conventional date. | Organic connection through a shared activity. | **Skip small talk. Play nine.** Meet someone new through a shared round. | `golf_connection` |
| Wrong Crowd | A regular golfer is paired with people whose pace, music, competitiveness, or etiquette does not fit their kind of round. | Comfort and control over the social experience. | **Good golf. Wrong crowd.** Find golf partners who enjoy the game the way you do. | `wrong_crowd` |
| Schedule | A busy golfer gets an unexpected free window but their usual group cannot play. | Convenience and independence. | **You’re free. Nobody else is.** Find golfers who like to play when you do. | `golf_schedule` |

Current Meta copy is in the copy matrix. Keep primary text, headline, description, CTA, destination, and attribution consistent across layout variants unless the user explicitly decides to test copy too. Layout differences should not silently change the customer hypothesis.

## Fast 15-up ideation brief

Each concept gets three visual ideas, not three crops of one template. A thumbnail board is for selecting directions, not finished ads.

| Concept | Layout idea 1 | Layout idea 2 | Layout idea 3 |
|---|---|---|---|
| Golf Girls | Friendship-first photo cover, with both women looking like they are already having the round the viewer wants to join. | Magazine-like frame with feminine, colorful outfits and a warm friendship moment. | Golf-ball texture or dimpled frame used sparingly around a candid group photo; no pink overload. |
| Golf Crew | Three recreational golfers walking together, with a visible open place in the group. | A new-town course-map/postcard idea that leads the eye into a real group photo. | Big “New in town?” type with an unposed group scene; casual, not clubby or professional. |
| Social Connection | Two golfers mid-conversation; the shared activity is the point, without romance cues. | Cream editorial layout pairing the golf scene with “Skip small talk. Play nine.” | Course-first photo with an understated, conversational type treatment; no dating-app UI or romantic promises. |
| Wrong Crowd | The quiet putt versus the portable speaker moment, split at the point of mismatch. | One full scene where the speaker and focused golfer are both obvious at a glance. | High-contrast compatibility comparison; show two styles without making either group bad. |
| Schedule | Golfer ready to go, with an open afternoon implied by the scene rather than a fake calendar UI. | Strong clock-like composition around a real golf photo; no claimed time slots. | Course photo with “You’re free. Nobody else is.” arranged as the visual tension. |

For Stories/Reels, use the whole vertical frame deliberately. The photo, color field, or designed background should carry through the screen; do not put a small card in a dark blur with huge dead areas. Meta’s conservative working exclusion area for the shared 9:16 asset is 14% top, 35% bottom, and 6% on each side. At 1440×2560 that is 359 px top, 896 px bottom, and 87 px per side. Keep key words, faces, and logos comfortably within those boundaries and preview every enabled placement in Ads Manager.

For 4:5 Feed, use 1440×1800 and deliberate internal padding. Meta’s guide does not define the same Stories overlay safe area for Feed. For 16:9 use 1920×1080 only where the selected placement supports it; confirm current Meta placement requirements and preview before enabling. Keep the user’s complaint about the 16:9 work separate from vertical-placement QA.

## Customer language and evidence

Read the interviews under `/Users/zachgardner/School/BYU Fall 2026/LISA ENT 401/Outreach:interviews/Interviews/` before claiming the copy uses customer language. Sunny’s interview includes “people who pair up with you by random happenchance” (`Interviews/Sunny/sunny int.txt`, around line 73). This is one person’s phrasing, not proof of a widespread matching pain. Other interviewees did not clearly validate all five partner-finding hypotheses. Keep a source note beside any verbatim or paraphrased phrase; never turn interview language into a fabricated testimonial. Treat language supplied directly by the user (for example, “random individual at 12:30”) as founder language unless an interview source supports it.

## Attribution, landing page, and launch limits

- Use `utm_source=meta`, `utm_medium=paid_social`, `utm_campaign=fourth_club_smoke_test`, and the concept-specific `utm_content` above.
- The local site changes preserve all four parameters through navigation and the signup form. Five synthetic `.invalid` signups were tested through the deployed endpoint, stored with the expected `Source`, then deleted and confirmed absent. The site changes remain unpublished, so live traffic still needs the site update before launch.
- The signup is for one email with a download link when the app is available. Do not suggest it can be downloaded today.
- The current plan is five distinct customer hypotheses, with one ad object per hypothesis and placement-specific assets. If the three layout ideas become live variants, settle the experimental structure and attribution first; do not create 15 ad objects or add layout IDs to `utm_content` by accident.
- A previous Ads Manager check found one unpublished generic “Lead Gen” draft, broad placement issues, and a reported $50/day budget. That state is stale and no budget is approved here. Recheck Ads Manager before any changes. Do not publish or spend without explicit authorization.
- Review current Meta dating-related ad requirements for Social Connection. The app is a golf partner app; do not claim romantic matching functionality. Report its outcomes separately if it is ever run.

## Unfinished draft work from the interrupted session

The user asked to stop and requested minimal processing. The following files are exploratory only and are not approved campaign assets:

- `exports/ads/build-intentional-layouts-2026.py`
- `exports/ads/fourth-club-intentional-layouts-2026/` (earlier 30-image draft)
- `exports/ads/fourth-club-three-layouts-2026/` (newer 30-image visual review set, 15-up boards, and six per-layout sheets)
- The selected `assets/ads/golf-girls-friendship-generated.png` is now the Golf Girls source. The other generated files in `assets/ads/` remain alternate photos, not the sources in the four-format builder.

The three-layout review set has 15 separate compositions, each rendered for Feed (1440×1800) and Stories/Reels (1440×2560). Its 9:16 board uses full-height course photos and safe-zone positioning. The user requested copy moved down in Golf Crew layout 2, Golf Connection layout 3, and Wrong Crowd layout 3; Golf Girls layout 3 and Golf Schedule layout 3 were approved as-is. These layout choices are to be judged by ad response (“hits”), not by an agent's aesthetic preference. Keep all options available until performance supports a choice.

This review set is separate from the 20-image four-format production candidate. It is not configured in Ads Manager and must not replace campaign exports without a deliberate decision. Social Connection copy in this review set may differ from the current production matrix; compare layout performance only when the ad copy is held constant.

## Immediate next steps

1. Use the 15-up Feed and Stories/Reels boards to review all layout options. The three requested story copy shifts are rendered and checked; Golf Girls 3 and Golf Schedule 3 remain unchanged.
2. Base layout selection on ad response, keeping each concept's copy and delivery conditions consistent when comparing layout variants.
3. Before paid delivery, verify destination, signup attribution, native CTA, safe zones, and current Meta placement previews. Ads remain unpublished.
