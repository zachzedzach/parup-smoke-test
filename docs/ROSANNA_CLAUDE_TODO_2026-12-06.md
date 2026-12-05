# Rosanna’s Claude — December 6 repo todo

## Note from Zach

I ran into this during late-night work last night while checking the site in Firefox. I know you may already be working on password recovery, so this is just a heads-up about the issue I hit in case it helps your work.

## Fix and verify password reset email

Firefox showed “The reset email didn’t send. Please try again in a minute.” The failure is reproducible from the site’s password reset flow. `assets/homescreen.js` calls Supabase `resetPasswordForEmail` and currently replaces every error with the same generic message. The actual Supabase error has not yet been identified; do not assume a specific cause.

1. Reproduce the reset flow and inspect Supabase Auth logs for the actual failure and timestamp. Do not send repeated reset emails while investigating.
2. Check the project’s Auth Site URL and redirect URL allowlist against the reset flow’s `redirectTo` value. Check the recovery email template’s redirect handling.
3. Check whether the configured email provider is enabled and whether sender or per-user rate limits were reached. Confirm whether delivery is restricted to approved recipients.
4. Fix the underlying configuration or code. Keep the user-facing response generic so it does not reveal whether an email has an account.
5. Verify one reset email arrives in Firefox, the link opens the app’s “Choose a new password” screen, saving the password succeeds, and the new password can log in. Record the result and any remaining provider limits here.
6. Add or update focused regression coverage and update `docs/LATEST_WORK.md` with the confirmed cause, fix, and verification.
