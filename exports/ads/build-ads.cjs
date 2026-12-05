const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const root = path.resolve(__dirname, '../..');
const photo = fs.readFileSync(path.join(root, 'assets/roundfolk-women-golfers.webp')).toString('base64');
const logo = fs.readFileSync(path.join(root, 'assets/the-fourth-club-icon-512.png')).toString('base64');
const photoHref = `data:image/webp;base64,${photo}`;
const logoHref = `data:image/png;base64,${logo}`;
const cream = '#fff9e9';
const plum = '#29202b';
const pink = '#d63869';
const green = '#176b50';

function svg(width, height, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
<defs>
  <clipPath id="photo"><rect x="0" y="0" width="${body.photoWidth}" height="${body.photoHeight}"/></clipPath>
  <linearGradient id="photoShade" x1="0" y1="0" x2="0" y2="1"><stop offset="48%" stop-color="#111" stop-opacity="0"/><stop offset="100%" stop-color="#111" stop-opacity=".38"/></linearGradient>
</defs>
${body.markup}
</svg>`;
}

function image(x, y, w, h, preserve = 'xMidYMid slice') {
  return `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><image href="${photoHref}" width="${w}" height="${h}" preserveAspectRatio="${preserve}"/></svg>`;
}

function brand(x, y, scale = 1, onPhoto = false) {
  const fg = onPhoto ? '#fff' : plum;
  const s = scale;
  return `<image href="${logoHref}" x="${x}" y="${y}" width="${64*s}" height="${64*s}"/>
<text x="${x+78*s}" y="${y+43*s}" fill="${fg}" font-family="Allo" font-size="${40*s}" font-weight="600" letter-spacing="-1">the fourth club</text>`;
}

function button(x, y, w, h, size) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h/2}" fill="${green}"/>
<text x="${x+w/2}" y="${y+h/2+size*.34}" fill="#fff" text-anchor="middle" font-family="Arial,sans-serif" font-size="${size}" font-weight="700">Get the first invite</text>`;
}

function title(x, y, size, leading) {
  return `<text x="${x}" y="${y}" fill="${plum}" font-family="Allo" font-size="${size}" font-weight="650" letter-spacing="-3">There’s room</text>
<text x="${x}" y="${y+leading}" fill="${pink}" font-family="Allo" font-size="${size}" font-weight="650" letter-spacing="-3">for one more.</text>`;
}

const ads = [
  {
    name: 'the-fourth-club-ad-9x16', w: 1080, h: 1920,
    markup: `<rect width="1080" height="1920" fill="${cream}"/>${image(0,0,1080,900)}<rect width="1080" height="900" fill="url(#photoShade)"/>${brand(70,68,1,true)}
<text x="72" y="1000" fill="${green}" font-family="Arial,sans-serif" font-size="26" font-weight="700" letter-spacing="4">GOLF IS BETTER TOGETHER</text>
${title(70,1145,110,112)}
<text x="74" y="1375" fill="${plum}" font-family="Arial,sans-serif" font-size="42">Find golfers who play your courses</text><text x="74" y="1432" fill="${plum}" font-family="Arial,sans-serif" font-size="42">around the times you do.</text>
${button(70,1510,940,118,40)}
<text x="72" y="1700" fill="${plum}" font-family="Arial,sans-serif" font-size="29">One email with the link to try it when we’re ready.</text><text x="72" y="1745" fill="${plum}" font-family="Arial,sans-serif" font-size="29">Your address stays private.</text>`
  },
  {
    name: 'the-fourth-club-ad-4x5', w: 1080, h: 1350,
    markup: `<rect width="1080" height="1350" fill="${cream}"/>${image(0,0,1080,590)}<rect width="1080" height="590" fill="url(#photoShade)"/>${brand(64,54,.85,true)}
<text x="66" y="674" fill="${green}" font-family="Arial,sans-serif" font-size="21" font-weight="700" letter-spacing="3">GOLF IS BETTER TOGETHER</text>
${title(64,780,78,80)}
<text x="68" y="955" fill="${plum}" font-family="Arial,sans-serif" font-size="31">Find golfers who play your courses</text><text x="68" y="997" fill="${plum}" font-family="Arial,sans-serif" font-size="31">around the times you do.</text>
${button(64,1040,952,98,32)}
<text x="66" y="1202" fill="${plum}" font-family="Arial,sans-serif" font-size="23">One email with the link to try it when we’re ready. Your address stays private.</text>`
  },
  {
    name: 'the-fourth-club-ad-1x1', w: 1080, h: 1080,
    markup: `<rect width="1080" height="1080" fill="${cream}"/>${image(0,0,430,1080)}<rect x="430" width="650" height="1080" fill="${cream}"/>${brand(478,76,.72,false)}
<text x="482" y="253" fill="${green}" font-family="Arial,sans-serif" font-size="18" font-weight="700" letter-spacing="2.5">COMING SOON</text>
${title(478,370,66,69)}
<text x="482" y="555" fill="${plum}" font-family="Arial,sans-serif" font-size="29">Find golfers who play</text><text x="482" y="596" fill="${plum}" font-family="Arial,sans-serif" font-size="29">your courses around</text><text x="482" y="637" fill="${plum}" font-family="Arial,sans-serif" font-size="29">the times you do.</text>
${button(478,710,540,88,26)}
<text x="482" y="858" fill="${plum}" font-family="Arial,sans-serif" font-size="22">One email with the link to try it</text><text x="482" y="893" fill="${plum}" font-family="Arial,sans-serif" font-size="22">when we’re ready.</text><text x="482" y="928" fill="${plum}" font-family="Arial,sans-serif" font-size="22">Your address stays private.</text>`
  },
  {
    name: 'the-fourth-club-ad-16x9', w: 1920, h: 1080,
    markup: `<rect width="1920" height="1080" fill="${cream}"/>${image(0,0,770,1080)}<rect x="770" width="1150" height="1080" fill="${cream}"/>${brand(930,116,1,false)}
<text x="936" y="310" fill="${green}" font-family="Arial,sans-serif" font-size="24" font-weight="700" letter-spacing="3">COMING SOON</text>
${title(930,465,100,105)}
<text x="936" y="655" fill="${plum}" font-family="Arial,sans-serif" font-size="39">Find golfers who play your courses around</text><text x="936" y="710" fill="${plum}" font-family="Arial,sans-serif" font-size="39">the times you do.</text>
${button(930,770,690,108,35)}
<text x="936" y="950" fill="${plum}" font-family="Arial,sans-serif" font-size="27">One email with the link to try it when we’re ready. Your address stays private.</text>`
  }
];

for (const ad of ads) {
  const source = svg(ad.w, ad.h, { markup: ad.markup, photoWidth: ad.w, photoHeight: ad.h });
  const svgPath = path.join(__dirname, `${ad.name}.svg`);
  const pngPath = path.join(__dirname, `${ad.name}.png`);
  fs.writeFileSync(svgPath, source);
  execFileSync('rsvg-convert', ['-o', pngPath, svgPath]);
  console.log(`${ad.name}: ${ad.w}x${ad.h}`);
}
