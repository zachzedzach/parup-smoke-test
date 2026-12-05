const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { execFileSync } = require('node:child_process');

const html = path.resolve(__dirname, 'the-fourth-club-ad-iphone17.html');
const png = path.resolve(__dirname, 'the-fourth-club-ad-iphone17.png');
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'fourth-club-firefox-'));
try {
  execFileSync('firefox', [
    '--headless', '--no-remote', '--profile', profile,
    '--window-size', '1080,1350', '--screenshot', png,
    pathToFileURL(html).href,
  ], { stdio: 'inherit' });
} finally {
  fs.rmSync(profile, { recursive: true, force: true });
}
console.log(`Wrote ${png} (1080x1350).`);
