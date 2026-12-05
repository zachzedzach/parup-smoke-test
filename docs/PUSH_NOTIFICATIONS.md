# iOS message notifications

The live chat is stored in Supabase. Rosanna can receive a Web Push alert on iPhone after she installs The Fourth Club from Safari’s Share menu with **Add to Home Screen**, opens that installed app, signs in as the featured golfer, and taps **Enable notifications** in Messages. iOS Web Push requires iOS 16.4 or later and Home Screen installation.

The client saves each device subscription in `public.push_subscriptions`. A Supabase Edge Function sends a private, generic alert after a new incoming message row is inserted for Rosanna. The notification names the sender but does not show message text on the lock screen. Expired device subscriptions are removed after the push service rejects them.

## Activate the server side

1. In the Supabase SQL editor for project `tizfwtfdzryauifsqxxq`, run the `push_subscriptions` section in [`backend/supabase-schema.sql`](../backend/supabase-schema.sql). It is safe to run the complete schema file again.
2. The VAPID key pair for this site is in the local, untracked file `~/.config/the-fourth-club/push-secrets.env` with owner-only permissions. Keep the private key out of Git. Set these values in Supabase with `npx supabase secrets set --env-file ~/.config/the-fourth-club/push-secrets.env --project-ref tizfwtfdzryauifsqxxq`.
3. Deploy the function with `npx supabase functions deploy notify-message --no-verify-jwt --project-ref tizfwtfdzryauifsqxxq`.
4. In Supabase Database Webhooks, add a webhook for `public.messages` on **INSERT**. Set its URL to `https://tizfwtfdzryauifsqxxq.supabase.co/functions/v1/notify-message`, method to `POST`, content type to `application/json`, and Authorization to the project’s service-role bearer key. The function checks this header itself; JWT verification is disabled for this webhook endpoint.
5. On Rosanna’s iPhone, open the published site in Safari, use **Share → Add to Home Screen**, launch it from the new icon, sign in, open Messages, and tap **Enable notifications**. iOS displays its own permission prompt.

The GitHub Pages front end can be deployed independently, but notifications do not send until the SQL, function secrets, function deployment, and database webhook are all active. Verify end to end by sending Rosanna a message from another signed-in account while her installed app is closed.
