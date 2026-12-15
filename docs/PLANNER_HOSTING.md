# Season Order Planner hosting

The planner is published at https://www.thefourth.club/planner/ through the
existing GitHub Pages workflow. The apex domain redirects to the www host.

The public files are `planner/index.html`, `planner/classic-mac-checker.svg`,
and `planner/glowave-logo-8bit.png`. The Pages workflow copies only these
files into the planner directory. The page stores figures in the visitor's
browser on that device.

To update the planner, replace the three files from the course repository's
`app` directory, naming `b2-prototype.html` as `index.html`. Run the site
tests and verify the deployed page and assets after the Pages workflow succeeds.
