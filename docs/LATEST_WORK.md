# December 6, 2026 — launch signups saved to Supabase; homepage Supabase key restored

Launch signups (“Notify me at launch”) now also save to the Supabase table `website_signups` (email lowercased, signup source, time), alongside the Google Sheet, so the whole team can see the list in the Supabase Table Editor. Visitors can only insert; reading through the website's key is denied. A failed or duplicate Supabase save never changes what the form shows. The table SQL is at the end of `backend/supabase-schema.sql` and was run in the project's SQL editor on Dec 6. Checked against the live project with an invalid email: the insert reached the table and was rejected by its email check (so no row was stored), and a read was refused.

Found while testing: commit `2bff523` (Dec 5) shortened the homepage's inline `supabaseKey` to `sb_publishable_Uj5qlntFLM83TMb8KP2nPw_`, which Supabase rejects as “Invalid API key.” Every Supabase call from thefourth.club (sign-in, account creation, password reset, messages) used that key from then on. The full key from `config.js` is restored, and a test now checks the two match. This is the likely cause of the Firefox password-reset failure below; recheck the reset flow once this is live.

# Current status — December 5, 2026 (Meta signup optimization)

The campaign “Creative testing | Images | Broad” is active with one Utah ad set and five active ads; all switches are on. The campaign has a $200 lifetime maximum and ends Dec 8, 2026. Ads Manager Today view for Dec 5 (Mountain Time) shows $13.26 spent, 247 impressions, and reach of 208. Per-ad delivery: Golf Girls $5.63/94 impressions; Golf Crew $1.46/37; Wrong Crowd $1.04/29; Schedule $3.43/36; Social Connection $1.70/51. Meta has not attributed a Lead result to the campaign yet. Placements are Facebook and Instagram Feeds, Stories, and Reels only; Threads and other placements are off, including limited spending on excluded placements.

The ad set is configured for Website / Maximize number of leads and the “The Fourth Club Smoke Test” dataset’s Lead event. Events Manager Today view lists Lead as Active, used by 1 ad set, with 2 events received. A synthetic signup through the App Store button succeeded with the campaign UTMs. Its matching test row was deleted from the private `ParUp Smoke Test Signups` sheet, and an exact search verified it absent. Meta’s event count is aggregate QA telemetry, not validated demand. The active Lead is selected for optimization. Meta’s setup checklist still shows 50% completion and “No websites found.”

The updated Apps Script response handler is deployed as Version 3; the Pages deployment succeeded. The $200 lifetime cap is a maximum, not a guarantee the campaign will spend it by the end date. No separate signup incentive or reward is configured.

Firefox password recovery failed with “The reset email didn’t send. Please try again in a minute.” The actual Supabase error is unknown. See [Rosanna’s Claude todo for Dec 6](ROSANNA_CLAUDE_TODO_2026-12-06.md) for the investigation and verification checklist.

# Current handoff — December 4, 2026 (five-hypothesis ad campaign)

Two creative candidates remain in the repository: 30 images for three layout directions in 4:5/9:16, and 20 images in four formats (4:5, 9:16, square, 16:9). The [campaign decision handoff](../exports/ads/fourth-club-smoke-test-2026/HANDOFF.md) compares them. The [three-layout handoff](../exports/ads/fourth-club-intentional-layouts-2026/HANDOFF.md) covers the exploratory set; the [four-format handoff](../exports/ads/fourth-club-smoke-test-2026/HANDOFF-FOUR-FORMATS.md) covers the current production candidate.

The 20-image set has been rebuilt with the selected salmon-and-lavender Golf Girls photo, clearer Social Connection copy (“Skip small talk. Play nine.”), a full-width Story layout, and a landscape 16:9 contact sheet. The four Golf Girls exports were reviewed; both golfers are visible. The refreshed wide contact sheet was checked, and all 20 image dimensions pass. Actual Ads Manager placement previews remain. The 30-image set is unreviewed and unselected. Nothing has been published or changed in Ads Manager. Signup attribution was previously verified for all five concepts and the test rows removed. Before paid delivery, update the site, preview the placements, check the current campaign state and budget, and check Meta’s policy treatment for Social Connection. No budget or activation is authorized.

A separate review set at [`exports/ads/fourth-club-three-layouts-2026/`](../exports/ads/fourth-club-three-layouts-2026/) contains 15 layouts, each exported for Feed (1440×1800) and Stories/Reels (1440×2560), plus 15-up boards. The user's requested copy shifts are applied to Golf Crew 2, Golf Connection 3, and Wrong Crowd 3; Golf Girls 3 and Golf Schedule 3 remain as-is. Layouts should be selected based on ad response (“hits”). This review set is not configured in Ads Manager and does not replace the 20-image production candidate. The selected-hits folder now has 10 transparent graphic overlays (Feed and Stories/Reels) in `overlays/png/`; each is a movable brand/copy card with no photograph underneath. The overlay contact sheet is `overlays/overlay-review-board.jpg`. The complete collected photo and ad library is [`exports/ads/creative-library-2026/`](../exports/ads/creative-library-2026/): 49 base photos, 154 ad exports, and 6 brand assets; every entry is mapped to its working source in `INDEX.csv`. Source files stay in place because the site and builders reference those paths.

The campaign’s creative brief, the other agent’s review, and its suggested quick ideation route are in [AD_CREATIVE_HANDOFF.md](AD_CREATIVE_HANDOFF.md). The four-format 16:9 contact sheet has been corrected to use landscape-proportioned thumbnails. The separate 30-image layout draft remains unapproved and may be stale.

# Prior Ads Manager review — December 4, 2026 (state not rechecked)

At the time of review, Meta Ads Manager showed the draft “Creative testing | Images and videos | Broad” with one “Lead Gen” ad using the Find golfers concept. The ad points to the live site with Meta campaign tags; its App Store button opens the signup dialog, which explains the app is getting ready before asking for an email. Meta is set to Website / landing-page views, Utah, $50/day, with a December 4, 2026 9:25 PM Mountain start time. It is still unpublished.

QA findings for the next publishing pass: the ad uses both a baked-in “Get the app” label and Meta’s “Learn more” button; the ad name is still “Lead Gen”; only one of the three campaign concepts is in Ads Manager; and the site currently keeps `utm_source`, `utm_medium`, and `utm_campaign` but drops `utm_content`, so signup attribution cannot distinguish creative variants. Meta has no website event dataset connected, so it cannot optimize for completed email signups. Placement review: the 4:5 feed and 9:16 vertical versions display, but vertical previews add a second Meta “Learn more” prompt over the baked-in CTA; Audience Network native/banner/interstitial stacks the ad copy and artwork awkwardly; rewarded video has no compatible preview and cannot deliver. The current Advantage+ placement set also includes WhatsApp Status, search results, and right column, where the artwork becomes small or crowded. For the intended 5 concepts × 2 formats, prepare 10 distinct uploads (4:5 feed and 9:16 Stories/Reels per concept), use 5 separate ad objects with a clear person/scenario/angle, and restrict delivery to placements those two crops are designed for. No Ads Manager changes were made during that review. Recheck the account before making any campaign changes.

# Current change — December 4, 2026 (Pexels golf photo library)

Added twelve high-resolution Pexels golf photos to `assets/pexels-golf/` and expanded the homepage rotation to 30 options. The additions include golfers putting, a group with a cart, and players on scenic courses. Files are WebP at 2,400–3,000 pixels wide. `sources.json` records each source page, dimensions, and file size. Bumped the `site.js` cache key and updated the photo-library size assertion. The published site has not been changed.

# Previous campaign — December 4, 2026 (first-look ad creative)

Rebuilt the ad set for people who have never heard of The Fourth Club. Each creative immediately identifies it as a golf partner app and says how it helps people find golfers to play with. Real golf photos lead; the text explains the service and carries a “Get the app” action. Three concepts are available as Feed (4:5) and Stories/Reels (9:16) PNGs, with editable SVGs and `build-first-look-campaign.cjs` in `exports/ads/`. The supplied top-level `assets/` folder contains iPhone product renders, which were set aside because they do not show the golf-partner service. One concept is now in an unpublished Meta draft; see the current QA note above.

## Brand and ad copy kit — December 4, 2026

Added [MARKETING_COPY_KIT.md](MARKETING_COPY_KIT.md) with two positioning routes, taglines, current-site messaging, Meta and Google ad copy, video and social scripts, signup language, and claim guardrails. The kit keeps the in-development app and email-only launch offer clear, and treats partner-finding as a product hypothesis rather than validated market demand.

# Current change — December 4, 2026 (store-first signup)

The homepage hero keeps App Store and Google Play badges above the interactive preview and no longer asks for an email before the visitor clicks. Either badge opens the signup dialog; that dialog says the app is getting ready and offers one email containing the download link when available. Submissions still go to the private team Sheet with badge-platform attribution. The app is not currently listed in either store. Updated the hero signup checks and the README. All 52 homescreen checks and analytics consent checks passed; JavaScript syntax and diff checks passed. Commit `bf8b7d2` is live; GitHub Pages run [47455600056](https://github.com/zachzedzach/parup-smoke-test/actions/runs/47455600056) succeeded. The live homepage and App Store badge dialog were checked in a browser.

# Current change — December 3, 2026 (analytics consent)

Built an opt-in analytics flow for Clarity session replay and GA4, a privacy details page, and privacy controls in the footer and app Preferences. Both services load only after consent; arbitrary query parameters are removed and only safe UTM campaign tags remain. Clarity masks the embedded app and signup forms. GA4 is configured for `www.thefourth.club` with measurement ID `G-P3Q9G7GEKH`; `generate_lead` and `sign_up` are key events. Event and user-level retention are set to 14 months. The optional Google account data-sharing settings and GA marketing emails are off.

The event plan records CTA placement, signup starts and completions, section/scroll engagement, app setup, account creation/login, messaging, and real game actions. It excludes email and profile details. The opt-in analytics flow and IDs are live with the site. Analytics reporting can take up to 48 hours to begin.

# Current change — December 2, 2026 (iOS message notifications)

Prepared iOS Web Push for incoming messages to Rosanna. The site now offers installed iPhone users an opt-in notification control, stores device subscriptions in Supabase, and includes a Supabase function and root service worker for generic push alerts. Rosanna's replies do not trigger alerts. Local checks pass: 52 homescreen checks, JavaScript syntax checks, Deno function type-check, and `git diff --check`.

**Site code is live; server setup remains outstanding.** Supabase project access is not authenticated in this workspace, so the subscription table, VAPID secrets, Edge Function, and `messages` INSERT webhook have not been activated. Deployment steps are in [PUSH_NOTIFICATIONS.md](PUSH_NOTIFICATIONS.md). After server setup, Rosanna must install the site from iOS Safari, sign in, and enable notifications. No test push was sent. Keep the private VAPID key in `~/.config/the-fourth-club/push-secrets.env`; never commit it.

# Current change — December 1, 2026 (app feedback round)

- **Messages to Rosanna:** Enter (the phone keyboard's send arrow) now sends; Shift+Enter adds a line. When the database can't load, the card says messaging is unavailable instead of showing a Message button that does nothing. Rosanna's Messages tab shows a red count of players waiting for her reply, checked every 30 seconds.
- **Professional golfer:** a checkbox in About you. It shows on Rosanna's card and in Preferences.
- **Open games (host and join):** a new Games tab. A golfer hosts a tee time (course, date, time, holes, 1–3 open spots, type of game, note), and any signed-in player can join until it's full, with no approval step. Hosts can cancel and players can leave. Three Example games work without an account. **Run the new "Open games" section of `backend/supabase-schema.sql` in Supabase** before real games will load.
- **Betting:** a new "Betting" choice (Small side bets / No betting) under Round preferences, and "Small side bets" as a type of hosted game.
- **Casual and competitive:** "Friendly competition" and "Just for fun" can now both be picked.

Homescreen JS v107, CSS v85. 49 app checks pass (7 new).

The hidden keyboard sequence `slides` opens the local HTML slide deck in a new tab. It requires a local deck preview on port 4173; no deck files are included in the site. See [SLIDE_LAUNCH.md](SLIDE_LAUNCH.md).


# Current change — December 1, 2026

Added an optional, one-field launch signup to the homepage hero, before visitors reach the interactive preview. The existing in-app/store signup remains and both forms post to the established private Sheet with separate source attribution and response handling. The hero form says what the visitor will get (one launch email with the try-it link) and that the address stays private. Cache keys updated for the changed homepage script and stylesheet. Current research note: Fatima’s May 2026 Pratt Institute usability report (nine B2B participants) found the homepage hero needed a clear next action and clearer value; this is directional usability evidence, not a causal estimate for The Fourth Club. The 2026 Leadfire form report aggregates published third-party form benchmarks and is not peer reviewed; its strongest practical relevance here is to keep mobile forms simple and measure starts/completions by device.

Local verification: all 39 smoke-test checks pass; `node --check site.js` and `git diff --check` pass. Browser review at desktop and 390×844 phone size confirms the hero signup is legible before the app preview, and the existing store signup dialog still opens. No email was submitted. This change is in the working tree and has not been published.

## Current change — November 21, 2026

Changed the first profile screen’s gender prompt to “I'm a:” as requested. Bumped the app script cache version to v97 and added an onboarding assertion for the new wording. All 37 app checks pass.

## Current change — November 21, 2026

After a sample round is accepted, the card now has one simple “Visit course website” link to that course’s or operator’s homepage. Removed vendor booking deep links, phone-call buttons, and booking-specific instructions. East Bay uses Provo’s official homepage because its former golf-domain address is parked. Refreshed the course website directory and cache versions (course links v4, app JS v96). Updated README and product notes to describe the homepage behavior. All 37 app checks pass, including homepage-only destinations for every public or municipal course and the East Bay link.

## Current change — November 21, 2026

Changed the Sleepy Ridge result link from the foreUP deep link to the course’s official [course page](https://www.sleepyridgegolf.com/course), because the reported deep link landed incorrectly. The button now says “Open Sleepy Ridge tee-time booking,” with a note to choose Schedule Your Tee Time. Updated the booking-catalog cache version and pinned the destination in the regression check. All 36 app checks pass.

## Previous change — November 21, 2026

Removed the explanatory paragraph from the pending example-reply state. The request card still shows its pending status and the control to preview an accepted reply; the 15-second automatic sample response is unchanged. Updated homescreen JS to v95 and added assertions that the removed copy does not return. All 36 app checks pass.

## Previous change — November 21, 2026

Added a dedicated Back arrow to the Rounds, Saved, and Preferences app screens, separate from the reset control. Back from Rounds returns to the last profile step when setup was completed, or to Welcome for the example-only route. Saved and Preferences return to Rounds. Setup and round planning keep their existing back behavior. Updated homescreen assets to JS v94/CSS v78. All 36 app checks pass, including navigation and keeping reset separate. A visual browser capture was unavailable because the local Playwright installation has no browser executable.

## Previous change — November 21, 2026

Corrected the “Smoking” option: when selected, profiles that smoke are included in example matches, and public rounds are described positively as visible to golfers comfortable with smoking. Women’s and men’s visibility controls now each fill half the row instead of leaving a third column empty. The dynamic visibility summary sits below its heading so longer text does not squeeze the heading into a narrow column. Added checks for match inclusion, round visibility, and layout. Homescreen JS v93, CSS v77. This supersedes the earlier v88 behavior note below.

## Current change — November 21, 2026

Tapping anywhere in a selected weekday’s time row opens that row’s native time picker, including taps on the day label or surrounding row. The time field still opens its own picker normally. Regression check verifies the row tap calls the native picker. Homescreen JS v91.

## Current change — November 21, 2026

After a usual score is selected, the app opens “Who do you want to play with?” and scrolls the phone’s own content so that section is visible above the fixed Continue button. A layout-backed check covers the embedded phone viewport. Homescreen JS v90.

## Current change — November 21, 2026

Tapping “Ask to play” now preserves the sample request transition and opens the existing launch email signup popup, creating an in-app path from engagement to signup. Added a test covering request state, popup, and attribution. Homescreen JS v89.

## Current change — November 21, 2026

Combined smoker matching and public-round visibility into one “Smoking” checkbox. It filters smoker profiles from suggested groups and excludes smokers from the golfer’s public rounds. Added an interaction check for both effects. Homescreen JS v88.

## Current change — November 21, 2026

Kept the complete course directory in north-to-south order while opening partway down at the golfer’s profile city. Added a layout-backed check that verifies nearby courses enter view without changing their geographic order. Homescreen JS v87.

## Current change — November 21, 2026

Restored a reliable north-to-south course order and stopped jumping the list to the profile city. The map now tracks the visible northern or southern rows as the list scrolls. Added checks for the order, initial scroll position, and map movement. Homescreen JS v86.

## Current change — November 21, 2026

Choosing a usual 18-hole score now opens the next “Who do you want to play with?” section automatically. Bumped homescreen JS to v85.

## Current change — November 21, 2026

An example play request now gets an automatic reply after 15 seconds. Acceptance updates the four-player seats and briefly celebrates with confetti; the reply button remains available to preview acceptance sooner. Reduced-motion settings skip the confetti. Homescreen assets are JS v84 and CSS v76.

## Current change — November 21, 2026

Removed “Not this round” from the example listings. Visitors can ask to play or save a plan; ignoring a listing no longer requires a separate action. Saved plans remain in the Saved tab. Bumped homescreen JS to v83.

## Current change — November 21, 2026

The four seat indicators now include the listed golfer’s photo, keep the total group at four, and show the current golfer’s initial after an example acceptance. Updated sample availability and added interaction coverage. Homescreen assets are JS v82 and CSS v75.

## Current change — November 21, 2026

Changed the post-action button label to “Request sent” so the state reads like a completed request. Existing copy still clarifies that this is an example and contacts no real person. Updated the matching interaction check and bumped homescreen JS to v81.

## Current change — November 21, 2026

Expanded public-round visibility choices by default on the final setup screen. Bumped homescreen JS to v80.

## Current change — November 21, 2026

Added “You can change this later” to the usual-round introduction. Bumped homescreen JS to v79.

## Current change — November 21, 2026

Moved the Utah locator beside the course search at the top of the course picker. The course list stays full width, with less vertical space spent on the map. Bumped app assets to homescreen JS v78 and CSS v74.

## Current change — November 21, 2026

Changed nearby course ordering to keep city and county matches together, then sort each group north to south so the map’s visible-area band follows the list consistently. Bumped the homescreen script cache version to v77.

## Current change — November 21, 2026

Enlarged the Utah course locator in the course picker to 62×87px so it reads clearly beside the full-width list. Bumped the homescreen stylesheet cache version to v73.

## Current change — November 21, 2026

Changed the empty bio field’s placeholder to “Enter your bio here.” Bumped the homescreen script cache version to v76.

## Current change — November 21, 2026

Changed the browser and Messages preview titles to “The Fourth Club – Golf match” to test whether the en dash keeps the brand visible in Messages. `og:site_name` remains “The Fourth Club.” Use a fresh URL when checking Messages because link cards may be cached.

## Current change — November 21, 2026

Separated the browser title from the Messages preview title. Browser tabs use “The Fourth Club: Golf match”; Open Graph uses “Golf match” with “The Fourth Club” as the site name, following [Apple’s Messages preview guidance](https://developer.apple.com/documentation/technotes/tn3156-create-rich-previews-for-messages). This lets Messages show the concise page title while the browser keeps the branded title.

## Current change — November 21, 2026

Updated the browser title and Open Graph title to “The Fourth Club: Golf match,” replacing “Better than random.” Published in commit `da92b8d`; GitHub Pages run [44944546195](https://github.com/zachzedzach/parup-smoke-test/actions/runs/44944546195) passed. The live page now serves the new title. Previously generated share cards may continue showing their cached title.

## Current change — November 21, 2026

Restyled “Open the full-screen preview” as a green button with an arrow. On touch devices, the first tap anywhere on the preview phone opens it full screen without activating the tapped in-app control; the next tap works normally. Regression coverage now checks a nested app button, and a 390×844 page capture confirms the CTA treatment. The Canvas report screenshot says the Interest Tests Report is due Saturday, Nov. 21 at 11:59 p.m.; it calls for Wow Factor and $100 first, then a Wizard of Oz test with at least three people outside friends and family, observing behavior against a pass bar set before testing. Field plan: share the phone view with three participants. All 27 checks pass. Commit `8213910` is live; GitHub Pages run [44938408428](https://github.com/zachzedzach/parup-smoke-test/actions/runs/44938408428) succeeded, and the live page serves the updated CTA stylesheet.

## Current change — November 21, 2026

The first profile screen’s name, city, and bio fields now have a tinted fill and a clear green-gray outline against the white page. Focus adds a stronger green ring. Updated the homescreen stylesheet cache version. `npm test` passes all 27 checks; a 390×844 render confirms the field edges read clearly. The live page serves homescreen CSS v72. Physical iPhone review is not available in this environment. Commit `1483832` is live; GitHub Pages run [44937763742](https://github.com/zachzedzach/parup-smoke-test/actions/runs/44937763742) succeeded.

## Current change — November 21, 2026

The marketing hero now cycles through the existing golf photos on each visit, and the iPhone welcome screen uses the same visit’s lead photo. A device-local counter chooses a new three-photo set on the next load; only those three are requested, and installed-app mode still skips marketing-photo downloads. Updated the image descriptions to match the rotating content and bumped site/app script cache versions. All 27 interaction checks, syntax checks, and whitespace checks pass. Commit `30db23d` is live; GitHub Pages run [44937204144](https://github.com/zachzedzach/parup-smoke-test/actions/runs/44937204144) succeeded.

## Current annotation pass — November 21, 2026

Worked through the eight browser annotations: the profile asks “Write a line or two about yourself”; golfer group and score preferences share one “Who do you want to play with?” disclosure below the self-rating; the Utah locator is larger; availability and usual group-size prompts use direct language; public-round visibility has a visible optional label and chevron; sample rounds use the selected days, time window, holes and course, with a clear explanation when no sample profile fits; and the launch signup says the app is not in the stores yet and offers one launch email. Desktop visits to `/?homescreen=1` return to the main site, while phone-size and installed-app views keep the full-screen preview. Updated product docs and cache versions (site CSS, app JS v74, app CSS v71). `npm test` passes all 27 interaction checks; JavaScript syntax and whitespace checks pass. 390px screenshot shows the full-screen app, and 1440px screenshot shows the main site. Live assets and copy are verified. Physical phone behavior was not tested. Commit `3672155` is live; GitHub Pages run [44936424008](https://github.com/zachzedzach/parup-smoke-test/actions/runs/44936424008) succeeded.

## Current change — November 21, 2026

Changed the profile bio prompt to “Write a line or two about yourself:” so it plainly asks for a short introduction. Bumped the app script cache version to v73.

## Current change — November 20, 2026

Clarified the self-rating as the score a golfer usually shoots over 18 holes. The course picker now trims repeated labels and spacing, uses a compact Utah locator, and gives its course list more height and the full row width. Partner audience is a native one-choice radio group, so Everyone cannot be selected with women or men golfers. The results screen now explains the sample action and removes extra space around the schedule, filters, and cards. Bumped the app asset URLs to JS v69/CSS v67. `npm test` passes all 27 interaction checks. Captures at 390×844 were reviewed for the score, course, group-preference, and results screens; a 1440×900 capture checked the welcome layout. Physical iPhone touch behavior was not tested. This supersedes the earlier audience multi-select note below.

## Current change — November 20, 2026

Restored a decimal Handicap Index slider on the profile screen, starting at 0.0, with exact text entry alongside it. The slider displays plus indexes with a `+` sign; exact entry retains plus indexes beyond the slider’s +10.0 endpoint, and ordinary indexes remain capped at 54.0. The USGA confirms 54.0 as the maximum issued Handicap Index and documents plus indexes as values better than scratch. Local `npm test` and GitHub Actions both pass all 27 interaction checks, including decimal slider movement and plus-index entry. The live page uses homescreen assets v68/v66 to bypass iPhone caches; deployment [44826240510](https://github.com/zachzedzach/parup-smoke-test/actions/runs/44826240510) succeeded.

## Current change — November 20, 2026

Replaced the obsolete onboarding stress checks with 27 checks for the current six-screen flow, course selection, availability, matching, booking links, and dated-round planning. Added a locked `jsdom` test dependency and made the GitHub Pages deploy job wait for the test job. Dated-round planning now says “Plan a specific round” and clarifies that the usual weekly schedule stays the same. Local `npm test`, JavaScript syntax checks, and `git diff --check` pass.

## Current change — November 20, 2026

The score choices now have seven short cues, no range is selected automatically, and the instruction says the estimate can change later. Selection uses the app’s forest-green state, while score-range colors stay on the numbered markers. The score may be left unset and is shown as “Not set” in preferences. The example group seat label now reads “Room for you” or “Room for your group.”

Verified in a local browser at phone width: score list before and after selection and the group-results card. Targeted jsdom checks confirm no default score, single selection, optional skip, and corrected capacity copy. JavaScript syntax and `git diff --check` pass. Published in commit `274a27e`; GitHub Pages run [44823265778](https://github.com/zachzedzach/parup-smoke-test/actions/runs/44823265778) succeeded. The cache-busted live page references app assets v67/65. The historical stress suite still contains assumptions for an older setup flow; this pass did not treat its partial run as a passing regression check. Impeccable’s changed-file scan flagged inherited landing-page patterns outside these edits. Physical iPhone review remains outstanding.

## Previous current change — November 20, 2026

Reworked onboarding in response to the latest usability review. Setup is six screens; the optional partner-score filter is tucked under the self-rating, while the separate group audience question is labeled distinctly. Replaced the vague bio field label, clarified group size with one-to-four-player choices, and simplified round preferences. Course map now sits above a full-width course list. Availability uses weekday buttons and shows time fields only for chosen days. Profile completion opens example groups directly; planning one dated round is secondary. The round planner is single-column, with optional details collapsed. Set the handicap field to a 16px input font to prevent iOS focus zoom and removed tap highlights from app controls. Handicap uses an optional entry for a standard index, including plus values; non-plus indexes cap at 54.0, and no unsupported lower bound is imposed.

Research: USGA Rules of Handicapping define 54.0 as the maximum Handicap Index and format better-than-scratch indexes with a plus sign. Apple’s onboarding guidance favors brief, optional setup; iOS guidance favors focused tasks and fewer simultaneous controls. Sources: [USGA Rules of Handicapping](https://www.usga.org/content/dam/usga/pdf/2024-revision/2024-Rules-of-Handicapping-USGA.pdf), [Apple Onboarding](https://developer.apple.com/design/human-interface-guidelines/onboarding), [Apple Designing for iOS](https://developer.apple.com/design/human-interface-guidelines/designing-for-ios).

Local verification: JavaScript syntax and whitespace checks pass. GitHub Pages deployment run [44820751884](https://github.com/zachzedzach/parup-smoke-test/actions/runs/44820751884) succeeded for commit `ba5349a`; a cache-busted live request returned HTTP 200 and confirmed the published app assets are version 66/64. The interaction suite still contains assumptions for the previous onboarding order and needs a focused refresh before it can serve as a full regression check. The mobile takeover flow is covered by an updated expectation. Physical iPhone review remains outstanding.

## Previous change — November 20, 2026

Removed “Nonbinary” from the profile’s gender choices at the owner’s request. “Woman,” “Man,” and “Prefer not to say” remain. Bumped the app script cache version so the published site loads the change.

Clarified the app preview introduction. The old “Your Friday afternoon and Saturday morning can be different” line is now “Choose your usual courses and times. See who wants to play around then.”

GitHub Pages failed three deployments because the deploy step could not find the uploaded Pages artifact. Added a short wait after upload to allow its metadata to become available. Commit `e3bef2d` deployed successfully in run [44813961058](https://github.com/zachzedzach/parup-smoke-test/actions/runs/44813961058); a cache-busted live page check confirmed the revised line.

On touch devices, the first tap anywhere inside the phone preview, including on an app button, opens the full-screen app; its tap is not sent to the embedded app until after expansion. Desktop clicks and subsequent expanded-app interactions remain unchanged. Verify the button-entry flow on physical iPhone after publishing.

## Clear playing levels and round preferences — November 20, 2026

Reworked the final onboarding choices into four paired, plain-language preferences: conversation, competition, music, and tips. Each topic makes clear what the choice describes, and selecting one option in a pair clears its opposite. The old golf slang is gone. The level filter directly follows the self-rating and now explicitly says it filters score ranges the golfer is happy to play with. Tightened all seven numbered descriptions to one clear 18-hole score band plus a practical cue; the restrained color progression is carried by a light tile tint and number, without the extra side stripe. The experience remains skippable and the choices can be changed later. All 68 app interaction checks, JavaScript syntax checks, and whitespace checks pass. Impeccable’s scan reports pre-existing page-level findings outside this onboarding change.

## Quarter-hour availability and clear matching windows — November 20, 2026

Kept each weekday’s independent start-time picker on 15-minute increments and clarified the separate matching window: the selected start time is shown alongside the range of other starts that can match. The flexibility slider moves in 15-minute steps. Compact weekday rows preserve room for the native time field, while the example copy is shorter so it stays legible above the fixed action button. Updated the live asset version. Stress checks cover quarter-hour snapping, slider increments, and matching examples; visual review on the live phone-sized layout confirmed the example and controls. Physical iPhone review remains a device-only check.

## Profile visibility and gender controls — November 20, 2026

Added an explicit gender choice to the first profile step and profile editing. Added a separate public-round visibility preference with independent exclusions for women golfers, men golfers, and people who smoke; it is summarized on the profile and shown on a public round. Example join requests now respect those visibility settings. Kept “Show me rounds without smoking” as an incoming example-plan filter and labeled it clearly so it cannot be mistaken for a visibility rule. Updated the app script cache version and README. All 67 homescreen stress checks pass. The live home-screen app was opened at `/?homescreen=1&release=1045af2`; the gender choice, audience controls, visibility exclusions, and separate example-plan filter were visually verified. Published in commit `1045af2`; GitHub Pages run [44799966372](https://github.com/zachzedzach/parup-smoke-test/actions/runs/44799966372) succeeded.

## Allo wave direction and handicap slider refresh — November 20, 2026

The animated “golf group.” phrase now travels right-to-left, with the first and last characters held still and spaces/punctuation excluded from phase spacing. Weight variation is reduced to a restrained 608–692 range to avoid a jittery, uncertain feel. The profile handicap is a native slider from 0 to 54 in whole-number increments, defaulting to 0. Updated asset versions to clear stale live files. All 66 app stress checks, JavaScript syntax checks, and `git diff --check` pass. Commit `f7d1c48` is live; GitHub Pages run [44798204312](https://github.com/zachzedzach/parup-smoke-test/actions/runs/44798204312) succeeded. The current `?homescreen=1&release=f7d1c48` live page loads the animated golf-group heading.

## Final preference heading — November 20, 2026

Replaced the vague “What makes a good round?” heading with the direct question “What do you enjoy in a round?” It labels the preference choices without implying there is one right kind of golf day. The live onboarding is seven steps; older screenshots showing “Your kind of round” and six steps do not reflect the current version. Published with the audience multi-select update below.

## Playing-partner audience — November 20, 2026

The final preference step now allows selecting women golfers, men golfers, or both; “Everyone” is an exclusive shortcut that clears the two narrower choices. Audience choices are independent, so visitors can include both groups. Example plans follow the selected audience, and clearing all choices leaves the audience unrestricted. All 66 interaction checks pass. Commit `c92936e` is live; GitHub Pages run [44796537215](https://github.com/zachzedzach/parup-smoke-test/actions/runs/44796537215) succeeded.

## Profile wording, golf ability scale, and course map — November 20, 2026

The self-rating now asks what a person typically shoots, reassures them that the answers are a changeable guide, and uses short numbered descriptions with clearly separated 18-hole score bands. A cool-blue to warm-coral ramp distinguishes the seven choices while keeping the text dark and readable. Selected golf courses turn their matching Utah map dots green, with a legend for the selected dots. Cart choice is explicitly tied to one planned round; the on-course phrase “Mulligans welcome” is replaced with plain wording. All 66 interaction checks pass; JS syntax and whitespace checks pass. Published phone view confirms all seven choices fit on one screen and a selected Bear Lake marker renders green. Commit `b26d27d` is live; GitHub Pages run [44795242939](https://github.com/zachzedzach/parup-smoke-test/actions/runs/44795242939) succeeded.

## Seven-level game descriptions — November 20, 2026

Rewrote the numbered golf-game choices so each gives a concrete self-assessment: learning contact, controlling direction and distance, then typical 18-hole score bands from 120+ down to below 80, with short descriptions sized for the phone screen. The helper now frames scores as a guide, not a test. The same descriptions drive the player's self-rating and the separate level filter; color progression and numbering are unchanged. Verification: all 63 onboarding stress checks, JavaScript syntax, and whitespace checks pass. The live script was fetched and confirmed to contain the updated choices. Commit `00eb977` is live; GitHub Pages run [44791783675](https://github.com/zachzedzach/parup-smoke-test/actions/runs/44791783675) succeeded.

## Handicap control — November 20, 2026

The first profile screen now starts the handicap index at 0 and presents a whole-number slider from 0 to 54. Removed the optional checkbox and decimal display so the control is immediately usable and matches the annotated phone screenshots. The same selected integer still appears in the profile summary. Updated cache versions. Verification: stress suite, syntax and whitespace checks; published phone view confirmation to follow.

## Course-specific booking handoff — November 19, 2026

After an example group accepts, the card now keeps the selected course, suggested weekday/start, group size, and holes visible and links directly to that course’s booking route. The copy says this weekly-time example is not a reservation; the golfer chooses a real date and available time with the course. Phone-only routes open the phone dialer. The generic statewide directory handoff is removed. All 94 active public/public-access Utah course records have a destination in `assets/course-booking-links.js`; the directory is documented in `docs/UTAH_COURSE_BOOKING_LINKS.md`. Removed the closed Cascade Fairways entry, changed the four St. George municipal routes to individual city course pages, corrected The Hideout route, and replaced unrelated/uncertain course links with course phone routes where applicable. The list has full name coverage, but provider pages may change and live availability remains external. The live phone-size app was checked at `/?homescreen=1&release=04c5ea1`: after the sample agreement, Fox Hollow Golf Course, Friday 4:30 PM, a 3-golfer group, and the course’s MemberSports tee-time link were all visible together. All 63 stress checks, JavaScript syntax checks, and `git diff --check` pass. Commit `04c5ea1` is live; [GitHub Pages run 44679186380](https://github.com/zachzedzach/parup-smoke-test/actions/runs/44679186380) succeeded.

## Seven-step profile and dated round plan — November 19, 2026

The first-run flow now separates a golfer’s self-rating from the seven levels they want to see in others. The profile handicap starts at 0 and uses whole numbers; weekday start times use 15-minute steps. Course rows stay clustered near the entered city and the Utah overview tracks the visible area. Completing the profile leads directly to a dated round plan with its own course, time, holes, cart choice, and public/private setting. A public sample plan can receive an example request that the host accepts or declines. It does not create a device calendar event, publish a real listing, contact golfers, or reserve a tee time. Removed a repeated golfer photo from the group-seat display. The live mobile viewport review exposed and fixed a cramped privacy-choice label and ensured its helper line clears the fixed action. All 63 jsdom stress checks, JavaScript syntax checks, and diff checks pass. The in-app browser confirms the published seven-step flow; a real iPhone review is still needed for native picker and safe-area behavior. See [ONBOARDING_QA.md](ONBOARDING_QA.md) for the test steps and current limitations.

# Latest work

## Handicap entry — November 21, 2026

Removed the Handicap Index slider. The profile now uses one optional text field and accepts whole numbers only; prefix plus indexes with `+`. Standard indexes are limited to 0–54. The default is `0`. Updated regression coverage and cache versions.

## Example request button copy — November 20, 2026

The request button previously read “Preview asking to play,” which mixed the simulated nature of the demo with the action. The intro now explains that this example sends no real request; the button says “Ask to play,” and the disabled result says “Request previewed.” All 27 interaction checks pass, including the updated button and result state. The live JS v71 was fetched and checked. Published in commit `e781423`; [GitHub Pages run 44833702102](https://github.com/zachzedzach/parup-smoke-test/actions/runs/44833702102) succeeded.

## Headline voice and motion — November 20, 2026

Replaced the generic “Find your golf group” headline with “There’s room for one more,” used the same invitation in the app welcome, and clarified the supporting copy. The right-to-left Allo wave animates “for one more.” with a stronger weight shift, a slight lift, and a 4-second cycle; reduced motion leaves it stable. Stylesheet cache is v69; script caches are `allo-wave.js` v6 and `homescreen.js` v70. Mobile and desktop captures confirm the copy fits. All 27 interaction checks, syntax checks, and whitespace checks pass. Normal and reduced-motion captures were inspected; the live page serves the new copy and assets. Published in commit `2d3c022`; [GitHub Pages run 44833089156](https://github.com/zachzedzach/parup-smoke-test/actions/runs/44833089156) succeeded.

## Mobile preview takeover and app-ready signup — November 20, 2026

On touch devices, tapping the phone preview or its full-screen link moves the existing interactive app into a viewport-filling dialog with a continuous zoom from its page position. It keeps its current app state and URL; the mock bezel and simulated phone status strip disappear, and a Done button returns to the page. Taps on app controls remain app actions. Reduced-motion preferences skip the zoom. After completing profile setup or reaching golf plans, both the expanded preview and direct home-screen route show the existing one-email signup for the eventual download link. Copy says the app is being prepared and the link will arrive later; no store download is claimed. The direct route now uses the same signup visibility rules, with stylesheet cache key `20261120-mobile-takeover-3`. Mobile takeover was published in commit `744b9af`; live desktop zoom and close control were checked, but physical iPhone animation and direct-route signup still need a mobile visual check.

## Focused phone preview — November 19, 2026

The “Open the full-screen preview” link selects by input: touch devices keep the direct `?homescreen=1` route with no bezel; desktop moves the existing interactive phone into the centered full-screen layer and grows it to the largest size that fits the viewport. The destination explicitly resets the phone to the first grid cell; otherwise its page two-column placement pushed it off-center. The entrance now has a 560ms spatial move followed by a 420ms scale-up, with a dimmed, softened backdrop. Escape, the close button, or the backdrop returns the phone to its page position; reduced-motion skips the movement and scale. The live desktop browser screenshot confirms the phone fills the viewport height and is centered, and closing returns it to the preview section. All 63 stress checks, JavaScript syntax, and `git diff --check` pass. Commit `625a4fb` is live; [GitHub Pages run 44670079360](https://github.com/zachzedzach/parup-smoke-test/actions/runs/44670079360) succeeded.

## Homepage golfer photo stack — November 19, 2026

Replaced the single hero photograph with three distinct golf photos: a group playing, a golfer lining up a shot, and a golfer at the tee. Each appears once in the site markup and comes from a source not used elsewhere in the live page. The cards overlap in a calm editorial stack; tapping or focusing one brings it forward. Hover zoom is limited to pointer devices, pressed state is immediate, and reduced-motion removes transitions. The first photo loads with high priority; the other two are lazy-loaded. All 54 homepage stress checks pass, CSS parses, and `git diff --check` is clean. Commit `7b61606` is live; [GitHub Pages run 44660012723](https://github.com/zachzedzach/parup-smoke-test/actions/runs/44660012723) succeeded, and the live page plus versioned CSS/JS return HTTP 200. Could not capture a browser screenshot this session: the local browsers exited before rendering and the in-app browser controller was unavailable, so visual appearance still needs a real-device glance.

## Weekly availability picker — November 19, 2026

Replaced the weekday chips and appended time rows with a stable seven-day grid. Each day has its own add/remove control and native time input, disabled until selected, with five-minute precision from 6:00 AM to 7:00 PM. Toggling a day leaves the rest of the grid in place; its last time is retained if reselected. Time flexibility appears only after at least one day is chosen. All 52 stress checks pass, including independent Friday/Saturday/Sunday starts, toggling, precision, summaries, and filtering. Commit `67aa19f` is live; [GitHub Pages run 44658158612](https://github.com/zachzedzach/parup-smoke-test/actions/runs/44658158612) succeeded. Confirmed the live page serves JS v47 and CSS v48 and fetched both assets. Browser automation could not access the tab and Firefox exited before a screenshot; visual appearance of the native picker remains to be checked on a real iPhone.

## Seven-level colorway and Utah course overview — November 19, 2026

Applied a warm Utah basketball/desert palette to the seven numbered golf-game descriptions, moving from red through orange and ochre to brown while keeping text dark and legible. Restored the Utah course map beside the bounded course list; its shaded latitude area, visible course dots, and county label update as the list scrolls, after a search, and when entering the course step. The city-based starting region and row anchoring remain in place. Stress checks surfaced and fixed a handicap-slider input handler that was not updating its live value. The test’s heading and edit-flow assumptions were also corrected to match the current interface; all 52 checks pass with a temporary `jsdom` install. JS syntax and `git diff --check` pass. Impeccable scan completed; its warnings concern existing homepage patterns, not the updated setup controls. The in-app browser controller was unavailable and the headless Firefox screenshot did not produce an image, so screenshot-level visual confirmation remains outstanding. The palette/map release is commit `9a508bb` (Pages run `44656019054`, successful); the slider fix is commit `2b8f98a` (Pages run `44656621169`, successful). The live page serves JS v45 and CSS v46, both confirmed with HTTP 200.

## Earlier handicap slider — November 19, 2026

The first version used an opt-in slider. On November 20 it was simplified to start at 0 without a checkbox; see the current entry above.

## City-aware course picker — November 19, 2026

The city entered in profile setup now resolves common forms such as “Provo,” “Provo, UT,” and “Provo, Utah County.” The course picker opens at the matching city or county, ranks exact-city courses first, then groups nearby courses from that county. Search and A–Z changes preserve the visible row. The course list remains its own touch-scroll area. JavaScript syntax checks and direct matching checks pass; the automated interaction suite could not run because `jsdom` is absent. Commit `a2ac58f` is live; [GitHub Pages run 44653586117](https://github.com/zachzedzach/parup-smoke-test/actions/runs/44653586117) succeeded. The live homepage points to JS v42 and CSS v44 and both assets return successfully. Interactive visual confirmation was unavailable because the in-app browser control is unavailable in this session.

## Less jitter in headline and availability motion — November 19, 2026

Fixed each animated glyph to a measured x-position while preserving pair kerning, so changing weight no longer redistributes line spacing. Limited the app wave to its welcome phrase; setup and results headings stay still. The 6.4-second wave uses a periodic 16-point curve from weight 570–730, with both phrase endpoints still. Weekday selection now updates in place instead of replacing the full screen. Syntax and whitespace checks pass. Published in commit `b842186`; [GitHub Pages run 44651728934](https://github.com/zachzedzach/parup-smoke-test/actions/runs/44651728934) succeeded. `jsdom` and the in-app browser control were unavailable and Firefox aborted in headless mode, so post-publish visual confirmation remains outstanding.

## Headline spacing and Allo wave — November 19, 2026

Tightened the `F`–`i` pair in “Find your” with a small SVG advance adjustment. Increased the interior letters’ weight range and shortened the wave cycle to 4.8 seconds; first and last letters remain still and the measured line width remains fixed. Reduced-motion behavior remains static. Updated cache versions. Published in commit `4bee913`; Pages run [44647606386](https://github.com/zachzedzach/parup-smoke-test/actions/runs/44647606386) succeeded. Visually checked the live installed welcome screen and confirmed the image, headline layout, and motion load.

Active project: The Fourth Club at [thefourth.club](https://www.thefourth.club/). GitHub source: [zachzedzach/parup-smoke-test](https://github.com/zachzedzach/parup-smoke-test).

## Direct touch response and calmer navigation — November 19, 2026

Removed the overlapping outgoing-screen copy, delayed entrances, and post-click animation on controls that were immediately replaced. A page now enters once from the navigation direction over 180 ms; progress follows over the same interval. Button press feedback stays on the live control in CSS, and in-place choice updates remain immediate. Replaced per-frame JavaScript writes for the Allo letter wave with browser-timed, phase-offset letter animations; the first and last letters stay still, line width remains fixed, and reduced-motion settings keep the text static. Live browser review confirmed the welcome layout, immediate profile progression, numbered experience selection and course screen. JavaScript syntax and whitespace checks pass. The jsdom stress suite is unavailable because its test dependency is absent from `/private/tmp/tfc-qa`; browser interaction checks covered the visible flow. Physical iPhone frame pacing is not measured. Published in commit `307df20`; Pages run [44645981493](https://github.com/zachzedzach/parup-smoke-test/actions/runs/44645981493) succeeded.

## Welcome headline line break — November 19, 2026

The installed welcome view now forces “golf group.” onto its own line, matching the embedded phone preview regardless of device width and font measurement. The updated stylesheet cache version is live in commit `a6ea4cc`; GitHub Pages run [44645187063](https://github.com/zachzedzach/parup-smoke-test/actions/runs/44645187063) succeeded. The live `/?homescreen=1&release=a6ea4cc` screen was checked: accessibility text exposes “Find your” and “golf group.” as separate heading lines, and the screenshot confirms the intended visual break. JavaScript syntax and whitespace checks pass. The jsdom stress suite could not run because its external dependency is absent from `/private/tmp/tfc-qa`.

## Published review and copy revision — November 19, 2026

Applied the remaining phone-screen annotations: shortened the seven numbered game descriptions; kept the sample-photo step and starting tees out; made the results say plainly that the golfers want to play around the same time and that playing together is optional, with both people deciding before a booking; and added the chosen game description and bio to the completion summary. Course selection remains stable in place.

Captured and inspected browser screenshots for the welcome, profile, all seven game choices, course list before and after selection, availability with separate weekday times, round details, completion, results, fit explanation, saved plans, waiting response, and accepted response. Expanded fit content and example actions remained legible above app navigation. The live course row did not move when selected. All 51 stress checks, syntax checks, and `git diff --check` pass. Published in commit `1fdd6c4`; GitHub Pages run [44633502731](https://github.com/zachzedzach/parup-smoke-test/actions/runs/44633502731) succeeded. The published `/?homescreen=1&release=1fdd6c4` was opened and the full setup and golf-plan flow was checked live. Physical iPhone gesture, keyboard, and frame-rate behavior remain device checks.

## Published revision — November 19, 2026

Commit `46a7ed3` is live; GitHub Pages run [44620003589](https://github.com/zachzedzach/parup-smoke-test/actions/runs/44620003589) succeeded. Course selections now update in place: nearby ordering stays anchored to the home city, selected courses do not reorder the results, and a fixed-height selection rail prevents the list moving when choices are added or removed. Full county names shown beside courses work in search; switching to A–Z preserves scroll. The optional handicap field and numbered seven-description scale are included; all seven choices fit on one phone screen. Local and live phone-width browser review confirmed stable row positions after taps. The suite passes all 51 checks; syntax and diff checks pass. Physical iPhone gesture and keyboard behavior still need device review.

## Previous published onboarding revision — November 19, 2026

Reworked the shared app’s first-run and preference setup after Zach’s nine inline comments. The welcome now has one main setup action and one optional example route. The profile step no longer asks for a sample photo. Seven experience descriptions are shorter and numbered on a quiet blue-to-pink scale. The course picker is full width and shares ordinary page scrolling without a clipped inner list; it clusters around a typed city or selected courses and sorts by area or A–Z. Weekly availability reveals one native start-time field per selected day. Removed starting-tee and unused score-history questions. The completion screen summarizes courses and day-specific starts and explains that sample golfers want to play around those times, both people decide, then the course booking happens. Footer spacing and selected states were tightened.

Local validation: 46 automated checks, syntax checks, and `git diff --check` pass. The shared app was visually clicked through from welcome to completion in a phone-width browser frame. Automated layout checks cover 320px and 390px widths. Published in commit `e89d34b`; GitHub Pages run [44614547569](https://github.com/zachzedzach/parup-smoke-test/actions/runs/44614547569) succeeded. The live installed-app route was opened and the course list measured in the browser: its full list now expands in the main page scroll with no clipped inner wheel. The welcome and course picker were visually reviewed live; local browser checks also reviewed independent weekday inputs and the full setup flow. Detailed notes are in [ONBOARDING_QA.md](ONBOARDING_QA.md).

## Previous change — November 19, 2026

Allo variable-weight waves now animate the marketing hero and major app headings. The first and last glyph stay fixed; interior glyph weight travels across each line, with SVG text length held constant. Reduced-motion settings stop the wave. Live-browser typing check entered `Zach` once in the first-name field; the app code does not duplicate user input. Added automated checks for endpoints, fixed text lengths, accessibility text, and input persistence. See [MOTION_REWORK.md](MOTION_REWORK.md).

Published in commit `371c757`; GitHub Pages deployment completed successfully. The live homepage serves the new wave script and updated hero markup. Validation: 41 stress checks passed, JavaScript syntax checks passed, and `git diff --check` passed.

## Published November 19, 2026

Commit `f1b0a5b` is live. Continue advances the setup indicator left to right as the new page enters from the right and settles left; Back mirrors the transition. Welcome-story changes use a short opacity fade. Entering a city clusters nearby courses before a favorite is chosen; selected courses then guide the cluster. The standalone app skips downloading the hidden 260 KB marketing hero photo.

GitHub Pages run [44604061947](https://github.com/zachzedzach/parup-smoke-test/actions/runs/44604061947) succeeded. The live homepage and app v31 return HTTP 200. All 39 stress checks, JavaScript syntax checks and `git diff --check` pass. Firefox reviewed the published first-run screens at 390×844 and 1440×1000. Physical iPhone touch, keyboard and motion timing have not been measured.

The preview uses authored example golfers and sample plans. It does not search real members, send requests, reserve tee times or connect to course inventory. Current product boundaries, deployment safety, and prior verification notes are in [PROJECT_HANDOFF.md](PROJECT_HANDOFF.md). See [PRODUCT_FOUNDATION.md](PRODUCT_FOUNDATION.md), [BOOKING_EXPERIENCE_MAP.md](BOOKING_EXPERIENCE_MAP.md), [ONBOARDING_QA.md](ONBOARDING_QA.md), and [MOTION_REWORK.md](MOTION_REWORK.md) for detail.
