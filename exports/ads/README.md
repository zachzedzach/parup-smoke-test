# The Fourth Club ad creative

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
