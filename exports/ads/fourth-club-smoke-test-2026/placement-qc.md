# Placement quality check

**Current status:** all 20 exports and four contact sheets were rebuilt after the photo, crop, Story layout, and Social Connection copy corrections. The selected salmon-and-lavender Golf Girls photo is visible in each format. The 16:9 contact sheet now uses landscape-proportioned thumbnails. Final platform overlay fit still needs an Ads Manager preview.

## Export set

The five person–scenario–angle hypotheses each have four separately composed PNGs and matching SVG wrappers:

| Format | Dimensions | Primary use | Working padding |
| --- | ---: | --- | --- |
| 4:5 | 1440 × 1800 | Facebook and Instagram Feed | 6% sides; message sits in a separate lower panel |
| 9:16 | 1440 × 2560 | Facebook and Instagram Stories/Reels | 6% sides, 14% top, 35% bottom for essential content |
| 1:1 | 1440 × 1440 | Square Feed or other square placements | 6% sides; message sits in a separate lower panel |
| 16:9 | 1920 × 1080 | Landscape placements that accept this ratio | 5% sides and 12% top/bottom for brand and message |

The files are separately composed for each ratio. The 16:9 version uses a side-by-side photograph and message panel. It is not a stretched Feed image. Use it only in placements that accept a 16:9 image; do not select placements based only on available asset dimensions.

## 9:16 Stories/Reels safe zone

The vertical artwork keeps the logo, headline, and supporting copy inside the brief’s working safe zone: x=87–1353 px and y=359–1664 px. The photo occupies the top of the frame; a solid brand-color field starts at y=960 px. Essential text starts at y=1010 px and ends above y=1600 px. No critical copy or logo sits in the interface overlay areas.

These are conservative working clearances, not a substitute for current placement previews. Check profile overlays, the native CTA, engagement controls, and bottom controls in Ads Manager before submitting.

## Square and Feed padding

The square and 4:5 versions keep the logo and copy at least 6% from the left edge. Text sits on a solid color field below the photograph, with open space around the copy. The wide version keeps text at least 5% from the side edges and centers it vertically in its panel. Its photo side carries no copy.

## Preview sheets

Review all five concepts in each of the four generated contact sheets before upload. Open the individual PNG at full size to check line breaks and crop details; contact sheets are for comparing concept consistency, not fine type inspection.

## Attribution checks

The local consent and signup client checks passed for all five `utm_content` values. Five synthetic `.invalid` form submissions were also accepted by the deployed signup endpoint. The private signup Sheet stored the expected complete campaign `Source` value for each one. All five synthetic rows were deleted and a follow-up search confirmed none remained. The updated client code is local and has not been published; the landing page still needs the site update before the campaign can launch.

## Remaining before paid delivery

- Preview every enabled placement in Ads Manager and confirm that its assigned file displays without an unexpected crop or overlay.
- Confirm campaign objective, conversion event, Utah audience, and dates.
- No budget or activation is approved by this handoff. Keep the campaign unpublished and delivery off.
- Review Meta’s dating-related ad rules for Social Connection. The product is a golf-partner app and does not promise romantic matching. Keep that concept out of delivery if Meta classifies it as a dating-service ad and the app does not meet its requirements.
