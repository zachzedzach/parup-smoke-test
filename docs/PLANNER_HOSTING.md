# Season Order Planner hosting

The planner is published at https://www.thefourth.club/planner/ through the
existing GitHub Pages workflow. The apex domain redirects to the www host.

The hosted planner uses the saved onboarding layout from course commit
`1592d17`. The current course planner may have a different layout.

The public files are `planner/index.html`, `planner/classic-mac-checker.svg`,
and `planner/glowave-logo-8bit.png`. The Pages workflow copies only these
files into the planner directory. The page stores figures in the visitor's
browser on that device.

To update the planner, copy the desired version of the course repository's
`app/b2-prototype.html` to `planner/index.html`, along with its two image
assets. Keep the custom-domain Pages repository and TrueNAS copy in sync.
Run the site tests and verify the deployed page and assets after deployment.
