const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const root = path.resolve(__dirname, '../..');
const out = __dirname;
const image = (file) => fs.readFileSync(path.join(root, file)).toString('base64');
const mark = image('assets/the-fourth-club-icon-512.png');
const photos = {
  group: image('assets/pexels-golf/pexels-38890587.webp'),
  swing: image('assets/pexels-golf/pexels-10463465.webp'),
  partners: image('assets/pexels-golf/pexels-20762260.webp'),
};
const palette = {
  ink: '#17141f', paper: '#fffdf8', cream: '#fff9e9', pink: '#e84f78',
  green: '#176b50', yellow: '#ffd447', muted: '#55515c', lilac: '#ded5f2',
};

const campaigns = [
  {
    name: 'find-golfers',
    photo: 'group',
    ground: palette.cream,
    accent: palette.pink,
    title: ['Find golfers to', 'play golf with.'],
    body: ['Choose your courses and usual times.', 'Meet golfers who want to play around then.'],
  },
  {
    name: 'golf-partners-schedule',
    photo: 'swing',
    ground: palette.yellow,
    accent: palette.green,
    title: ['Golf partners on', 'your schedule.'],
    body: ['Pick when you usually play. Find golfers', 'who want to play around those times.'],
  },
  {
    name: 'golf-your-way',
    photo: 'partners',
    ground: palette.paper,
    accent: palette.pink,
    title: ['Find people who', 'fit your game.'],
    body: ['Meet golfers who share your pace, skill,', 'and idea of a good round.'],
  },
];

const esc = (s) => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

function makeAd(campaign, h) {
  const story = h === 1920;
  const photoH = story ? 1020 : 730;
  const panelY = photoH - 44;
  const logoY = 46;
  const logoW = 356;
  const logoH = 70;
  const labelY = story ? 1165 : 845;
  const titleY = story ? 1280 : 953;
  const lineH = story ? 102 : 82;
  const titleSize = story ? 88 : 75;
  const bodyY = story ? 1470 : 1085;
  const bodySize = story ? 29 : 26;
  const bodyLineH = story ? 42 : 38;
  const buttonY = story ? 1658 : 1200;
  const buttonH = story ? 102 : 88;
  const buttonX = 70;
  const buttonW = 940;
  const photo = photos[campaign.photo];
  const imgAspect = 'xMidYMid slice';
  const logo = `<g><rect x="55" y="${logoY}" width="${logoW}" height="${logoH}" rx="35" fill="${palette.paper}"/><image href="data:image/png;base64,${mark}" x="${68}" y="${logoY+9}" width="52" height="52"/><text x="134" y="${logoY+46}" fill="${palette.ink}" font-family="Allo,Arial,sans-serif" font-size="30" font-weight="700" letter-spacing="-1">the fourth club</text></g>`;
  const title = campaign.title.map((line, i) => `<text x="70" y="${titleY+i*lineH}" fill="${i===1?campaign.accent:palette.ink}" font-family="Allo,Arial,sans-serif" font-size="${titleSize}" font-weight="700" letter-spacing="-3.5">${esc(line)}</text>`).join('');
  const body = campaign.body.map((line, i) => `<text x="73" y="${bodyY+i*bodyLineH}" fill="${palette.muted}" font-family="Arial,sans-serif" font-size="${bodySize}" font-weight="500">${esc(line)}</text>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="${h}" viewBox="0 0 1080 ${h}">
    <defs>
      <linearGradient id="photoShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#111510" stop-opacity=".28"/><stop offset=".55" stop-color="#111510" stop-opacity="0"/><stop offset="1" stop-color="#111510" stop-opacity=".18"/></linearGradient>
    </defs>
    <rect width="1080" height="${h}" fill="${campaign.ground}"/>
    <image href="data:image/webp;base64,${photo}" x="0" y="0" width="1080" height="${photoH}" preserveAspectRatio="${imgAspect}"/>
    <rect x="0" y="0" width="1080" height="${photoH}" fill="url(#photoShade)"/>
    <rect x="0" y="${panelY}" width="1080" height="${h-panelY}" rx="42" fill="${campaign.ground}"/>
    ${logo}
    <text x="73" y="${labelY}" fill="${palette.green}" font-family="Arial,sans-serif" font-size="${story?22:19}" font-weight="800" letter-spacing="3">A GOLF PARTNER APP</text>
    ${title}
    ${body}
    <rect x="${buttonX}" y="${buttonY}" width="${buttonW}" height="${buttonH}" rx="16" fill="${palette.green}"/>
    <text x="540" y="${buttonY+buttonH*.66}" text-anchor="middle" fill="${palette.paper}" font-family="Allo,Arial,sans-serif" font-size="${story?39:35}" font-weight="700">Get the app</text>
  </svg>`;
}

for (const campaign of campaigns) {
  for (const [ratio, height] of [['4x5',1350], ['9x16',1920]]) {
    const stem = `awareness-${campaign.name}-${ratio}`;
    const svgPath = path.join(out, `${stem}.svg`);
    const pngPath = path.join(out, `${stem}.png`);
    fs.writeFileSync(svgPath, makeAd(campaign, height));
    execFileSync('rsvg-convert', ['-o', pngPath, svgPath]);
    console.log(`${stem}: 1080x${height}`);
  }
}
