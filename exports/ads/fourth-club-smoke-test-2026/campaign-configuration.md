# Campaign configuration

## Structure and destination

- Create one campaign and one ad set for the smoke test, then five independently named ads: `01 Golf Girls`, `02 Golf Crew`, `03 Social Connection`, `04 Wrong Crowd`, and `05 Schedule`.
- Each ad is one customer hypothesis with its own primary text, headline, description, and `utm_content` value from `copy-and-placement-matrix.md`.
- Assign each placement its matching format from that ad's four PNGs. Do not make separate ad objects for each image format.
- Destination: `https://www.thefourth.club/` with `utm_source=meta&utm_medium=paid_social&utm_campaign=fourth_club_smoke_test&utm_content=CONCEPT_ID`. Use the matching concept identifier from the matrix. All formats for one concept share that identifier.
- Use the same native **Learn more** CTA for all ads. The landing page offers one email with the download link when the app is ready; it is not an app-store download. Do not bake a CTA into the artwork.
- Keep objective, optimization event, Utah targeting, audience settings, and test dates consistent across concepts where Meta permits. The current site does not have a Meta event dataset for completed signups; do not claim signup optimization.
- No budget is approved here. Leave all ads unpublished and delivery off until authorization.

## Placement assignment

- Facebook and Instagram Feed: use the 4:5 asset as the default recommended creative. Meta currently recommends 1440×1800 for Instagram Feed and Facebook Feed.
- Square-only placements: use the 1:1 asset. Meta's Facebook Video Feeds image guidance supports square and 4:5 images.
- Landscape placements that accept 16:9: use the 1920×1080 wide asset. Meta's Facebook Video Feeds image guidance allows ratios from 1.91:1 through 4:5; 16:9 falls inside that range. Confirm the specific placement preview before enabling it.
- Facebook and Instagram Stories/Reels: use the 9:16 asset. Keep current delivery limited to placements whose previews preserve the intentional layout and working safe area.
- Exclude Audience Network native/banner/interstitial and rewarded video, Right column, Search results, WhatsApp Status, and placements that crop or compress the art in a way that harms the message.

Meta's current [Facebook Feed image guide](https://business-auth.facebook.com/business/ads-guide/update/image?locale=en_GB) recommends 4:5 at 1440×1800; its [Facebook Video Feeds image guide](https://business-auth.facebook.com/business/ads-guide/update/image/facebook-video-feeds) lists 1.91:1 to 4:5 and 1:1 at 1440×1440. Meta's [Instagram Feed image guide](https://business-auth.facebook.com/business/ads-guide/update/image/instagram-feed/traffic?locale=en_GB) recommends 4:5 at 1440×1800. Review current placement-specific previews before submission.

The 9:16 exports use the brief's conservative safe area: 6% side clearance, 14% top, and 35% bottom. These are working guides, not a substitute for Ads Manager previews. Check profile overlays, native CTA, right-side controls, and bottom controls for every enabled placement.

## Measurement

Report spend, impressions, reach, outbound clicks, outbound CTR, cost per outbound click, landing-page views, signups, landing-page conversion rate, and cost per signup by ad/concept. Read signup counts from the signup Sheet alongside Meta delivery. Do not treat clicks, likes, or a small sample as demand validation. Review Social Connection signup intent separately for dating expectations.

## Social Connection policy gate

This is the experimental concept. The product is a golf-partner app and does not promise romantic matching. Keep the ad copy and landing page accurate. Meta's standards include restrictions for dating-related ads; its review may consider the landing page as well as the creative and targeting. If Meta classifies this as an ad for a dating service and the app does not meet the requirements, leave this concept out of paid delivery. See [Meta's Advertising Standards guidance](https://en-gb.facebook.com/business/learn/lessons/advertising-standards-best-practices).

## Photo source and treatment

Five ads in four formats use the photographs listed in [`photo-sources.md`](photo-sources.md). Wrong Crowd uses a two-photo comparison. The vertical versions lead with a large course photo and continue into a solid brand-color message field. Golf Girls and Social Connection show fictional AI-generated people based on Pexels photo compositions; other concepts use Pexels photographs. No pictured person is a user or endorser. See the [Pexels license](https://www.pexels.com/license/) for source-photo commercial use and modification terms.

## Attribution status

The local site code preserves `utm_source`, `utm_medium`, `utm_campaign`, and `utm_content` across same-site links and includes them in the signup form's existing `Source` field. Client checks passed for all five concept IDs. Five synthetic `.invalid` signups were stored by the deployed endpoint with the expected `Source`; all five rows were deleted and confirmed absent. The updated site code is not published, so the live landing page still needs that update before the campaign can launch.
