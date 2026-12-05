const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const root = path.resolve(__dirname, '../..');
const out = __dirname;
const enc = (file) => fs.readFileSync(path.join(root, file)).toString('base64');
const frame = enc('assets/iphone-17-pro-cosmic-orange-frame.png');
const photo = enc('assets/pexels-golf/pexels-20739659.webp');
const logo = enc('assets/the-fourth-club-icon.png');

function hexRgb(hex) { return hex.match(/[\da-f]{2}/gi).map(v => parseInt(v, 16) / 255); }
function srgbLinear(v) { return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }
function rgbToOklch(hex) {
  const [r0,g0,b0] = hexRgb(hex).map(srgbLinear);
  const l = .4122214708*r0 + .5363325363*g0 + .0514459929*b0;
  const m = .2119034982*r0 + .6806995451*g0 + .1073969566*b0;
  const s = .0883024619*r0 + .2817188376*g0 + .6299787005*b0;
  const L = .2104542553*Math.cbrt(l) + .7936177850*Math.cbrt(m) - .0040720468*Math.cbrt(s);
  const a = 1.9779984951*Math.cbrt(l) - 2.4285922050*Math.cbrt(m) + .4505937099*Math.cbrt(s);
  const b = .0259040371*Math.cbrt(l) + .7827717662*Math.cbrt(m) - .8086757660*Math.cbrt(s);
  return { L, C: Math.hypot(a,b), H: Math.atan2(b,a) * 180 / Math.PI };
}
function oklchRgb({L,C,H}) {
  const h = H*Math.PI/180, a = C*Math.cos(h), b = C*Math.sin(h);
  const lp = L + .3963377774*a + .2158037573*b;
  const mp = L - .1055613458*a - .0638541728*b;
  const sp = L - .0894841775*a - 1.2914855480*b;
  const l = lp**3, m = mp**3, s = sp**3;
  const lin = [4.0767416621*l - 3.3077115913*m + .2309699292*s,
    -1.2684380046*l + 2.6097574011*m - .3413193965*s,
    -.0041960863*l - .7034186147*m + 1.7076147010*s];
  return lin.map(v => v <= .0031308 ? 12.92*v : 1.055*Math.max(0,v)**(1/2.4)-.055);
}
function gamutHex(color) {
  let lo=0, hi=color.C, rgb;
  for(let n=0;n<28;n++) { const C=(lo+hi)/2; const probe=oklchRgb({...color,C});
    if(probe.every(v=>v>=-1e-6&&v<=1.000001)){lo=C;rgb=probe}else hi=C;
  }
  rgb=rgb||oklchRgb({...color,C:lo});
  return '#'+rgb.map(v=>Math.round(Math.min(1,Math.max(0,v))*255).toString(16).padStart(2,'0')).join('');
}
const pink = rgbToOklch('#ff5f87');
const yellow = rgbToOklch('#ffd447');
let hueDelta = ((yellow.H-pink.H+540)%360)-180;
const stops = Array.from({length:61},(_,i)=>{
  const t=i/60;
  return `<stop offset="${(t*100).toFixed(2)}%" stop-color="${gamutHex({L:pink.L+(yellow.L-pink.L)*t,C:pink.C+(yellow.C-pink.C)*t,H:pink.H+hueDelta*t})}"/>`;
}).join('');

const W=1080,H=1350;
const screen = `
<g id="app-screen">
<rect x="30" y="34" width="1290" height="2690" rx="122" fill="#fffdf8"/>
<image href="data:image/png;base64,${logo}" x="90" y="197" width="72" height="72"/><text x="184" y="247" font-family="Allo, sans-serif" font-size="54" font-weight="650" fill="#17141f" letter-spacing="-2">the fourth club</text>
<image href="data:image/webp;base64,${photo}" x="82" y="337" width="1186" height="820" preserveAspectRatio="xMidYMid slice"/>
<rect x="82" y="337" width="1186" height="820" rx="38" fill="none" stroke="#eee9e4" stroke-width="4"/>
<text x="92" y="1288" font-family="Allo,sans-serif" font-size="93" font-weight="650" fill="#17141f" letter-spacing="-3">There’s room</text>
<text x="92" y="1390" font-family="Allo,sans-serif" font-size="93" font-weight="650" fill="#17141f" letter-spacing="-3">for one more.</text>
<text x="96" y="1485" font-family="Arial,sans-serif" font-size="43" fill="#5e596b">Meet golfers who play your courses</text>
<text x="96" y="1544" font-family="Arial,sans-serif" font-size="43" fill="#5e596b">around the times you do.</text>
<text x="95" y="1682" font-family="Arial,sans-serif" font-size="35" font-weight="700" letter-spacing="2" fill="#6f6a72">THE FOURTH CLUB</text>
<rect x="92" y="1730" width="1095" height="144" rx="72" fill="#26bd88"/>
<text x="640" y="1820" font-family="Allo,sans-serif" font-size="49" font-weight="700" fill="#fffdf8" text-anchor="middle">Set up my playing profile</text>
<text x="640" y="1964" font-family="Arial,sans-serif" font-size="40" fill="#176b50" text-anchor="middle">See an example</text>
<text x="640" y="2510" font-family="Arial,sans-serif" font-size="39" fill="#176b50" text-anchor="middle">Already have an account? Log in</text>
<rect x="30" y="2640" width="1290" height="50" rx="25" fill="#17141f"/>
</g>`;
const markup = `<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">${stops}</linearGradient>
  <filter id="shadow" x="-35%" y="-20%" width="170%" height="155%"><feDropShadow dx="0" dy="24" stdDeviation="24" flood-color="#582334" flood-opacity=".24"/></filter>
  <clipPath id="screenClip"><rect x="30" y="34" width="1290" height="2690" rx="122"/></clipPath>
</defs>
<rect width="1080" height="1350" fill="url(#bg)"/>
<g opacity=".10"><circle cx="120" cy="260" r="200" fill="#fff"/><circle cx="1010" cy="1180" r="270" fill="#fff"/></g>
<text x="70" y="145" font-family="Arial,sans-serif" font-size="22" font-weight="800" letter-spacing="5" fill="#17141f">THE FOURTH CLUB</text>
<text x="62" y="262" font-family="Allo,sans-serif" font-size="110" font-weight="700" letter-spacing="-6" fill="#17141f">There’s room</text>
<text x="62" y="370" font-family="Allo,sans-serif" font-size="110" font-weight="700" letter-spacing="-6" fill="#17141f">for one more.</text>
<text x="68" y="431" font-family="Arial,sans-serif" font-size="27" fill="#17141f">Find golfers who play your courses around the</text>
<text x="68" y="470" font-family="Arial,sans-serif" font-size="27" fill="#17141f">times you do.</text>
<g transform="translate(346 494) rotate(4 202 413)" filter="url(#shadow)">
  <svg x="0" y="0" width="404" height="826" viewBox="0 0 1350 2760" preserveAspectRatio="none">
    <g clip-path="url(#screenClip)" transform="translate(52 40) scale(.92 .967)">${screen}</g>
    <image href="data:image/png;base64,${frame}" x="0" y="0" width="1350" height="2760"/>
  </svg>
</g>
<g filter="url(#shadow)">
  <rect x="58" y="1043" width="384" height="134" rx="29" fill="#fffdf8"/>
  <rect x="78" y="1063" width="344" height="62" rx="31" fill="#17141f"/>
  <text x="250" y="1105" text-anchor="middle" font-family="Allo,sans-serif" font-size="29" font-weight="700" fill="#fffdf8">Get the first invite</text>
  <text x="79" y="1157" font-family="Arial,sans-serif" font-size="15" fill="#17141f">One launch email. Your address stays private.</text>
</g>`;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${markup}</svg>`;
const svgPath=path.join(out,'the-fourth-club-ad-iphone-gradient.svg');
const pngPath=path.join(out,'the-fourth-club-ad-iphone-gradient.png');
fs.writeFileSync(svgPath,svg);
execFileSync('rsvg-convert',['-o',pngPath,svgPath]);
console.log(`Wrote ${pngPath} (${W}x${H}); OKLCH pink ${pink.L.toFixed(3)} ${pink.C.toFixed(3)} ${pink.H.toFixed(1)} to yellow ${yellow.L.toFixed(3)} ${yellow.C.toFixed(3)} ${yellow.H.toFixed(1)} via ${hueDelta.toFixed(1)}° hue path.`);
