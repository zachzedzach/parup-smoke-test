const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const root = path.resolve(__dirname, '../..');
const out = __dirname;
const enc = (file) => fs.readFileSync(path.join(root, file)).toString('base64');
const logo = enc('assets/the-fourth-club-icon.png');
const photos = {
  foursome: enc('assets/pexels-golf/pexels-5044298.webp'),
  swing: enc('assets/pexels-golf/pexels-23697954.webp'),
  golfCart: enc('assets/pexels-golf/pexels-9366561.webp'),
};
const C = { ink: '#17141f', cream: '#fff9e9', pink: '#ff5f87', green: '#176b50', yellow: '#ffd447', lilac: '#c9b6ff', blue: '#4387f5', white: '#fffdf8', muted: '#5e596b' };

function text(x, y, content, size, color = C.ink, weight = 600, family = 'Allo,Arial,sans-serif', extra = '') {
  return `<text x="${x}" y="${y}" fill="${color}" font-family="${family}" font-size="${size}" font-weight="${weight}" ${extra}>${content}</text>`;
}
function logoAt(x, y, dark = false, scale = 1) {
  const fg = dark ? C.ink : C.white;
  return `<image href="data:image/png;base64,${logo}" x="${x}" y="${y}" width="54" height="54"/><text x="${x+68}" y="${y+37}" fill="${fg}" font-family="Allo,Arial,sans-serif" font-size="31" font-weight="650" letter-spacing="-1">the fourth club</text>`;
}
function image(name, x, y, w, h, position = 'xMidYMid slice') {
  return `<image href="data:image/webp;base64,${photos[name]}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="${position}"/>`;
}
function cta(y, story = false, label = 'Find your round') {
  const h = story ? 102 : 86, x = 68, w = 944;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h/2}" fill="${C.green}"/><text x="540" y="${y+h*.66}" text-anchor="middle" fill="${C.white}" font-family="Allo,Arial,sans-serif" font-size="${story?40:35}" font-weight="700">${label}</text>`;
}
function wrapSvg(w,h,markup) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>
<linearGradient id="shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#101b1b" stop-opacity=".40"/><stop offset="48%" stop-color="#101b1b" stop-opacity=".04"/><stop offset="100%" stop-color="#101b1b" stop-opacity=".62"/></linearGradient>
<filter id="shadow" x="-20%" y="-25%" width="145%" height="160%"><feDropShadow dx="0" dy="12" stdDeviation="14" flood-color="#211729" flood-opacity=".18"/></filter>
<pattern id="dots" width="28" height="28" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.4" fill="#17141f" opacity=".09"/></pattern>
</defs>${markup}</svg>`;
}

function teeTime(w,h) {
  const story=h===1920, photoH=story?735:525;
  const y=story?850:650, size=story?94:82, lead=story?94:82;
  const bodyY=y+lead*2+25, ctaY=story?1530:1120;
  return wrapSvg(w,h,`<rect width="${w}" height="${h}" fill="${C.cream}"/>
${image('golfCart',0,0,w,photoH)}<rect width="${w}" height="${photoH}" fill="url(#shade)"/>
${logoAt(66,60)}
${text(64,y,'Your weekend tee time',size,C.ink,690,'Allo,Arial,sans-serif','letter-spacing="-5"')}
${text(64,y+lead,'is half the plan.',size,C.pink,690,'Allo,Arial,sans-serif','letter-spacing="-5"')}
${text(70,bodyY,'Find golfers who play your courses',story?34:31,C.ink,450,'Arial,sans-serif')}
${text(70,bodyY+44,'around the times you do.',story?34:31,C.ink,450,'Arial,sans-serif')}
${cta(ctaY,story)}
${text(70,ctaY+(story?153:130),'Choose your course and time. See who’s around.',story?24:22,C.muted,450,'Arial,sans-serif')}`);
}

function scheduleMatch(w,h) {
  const story=h===1920, cardY=story?650:510, cardH=story?590:465;
  const titleY=story?335:270, titleSize=story?100:88;
  const cardW=story?860:872, cardX=(w-cardW)/2;
  const ctaY=story?1480:1110;
  const days = [
    {x:cardX+42,d:'FRI',time:'8:30 AM',active:true},
    {x:cardX+cardW/2-95,d:'SAT',time:'ANY TIME'},
    {x:cardX+cardW-230,d:'SUN',time:'10:00 AM'},
  ];
  const dayRows=days.map(a=>`<rect x="${a.x}" y="${cardY+132}" width="188" height="170" rx="23" fill="${a.active?C.green:C.cream}"/><text x="${a.x+20}" y="${cardY+172}" fill="${a.active?C.white:C.muted}" font-family="Arial,sans-serif" font-size="22" font-weight="800" letter-spacing="2">${a.d}</text><text x="${a.x+20}" y="${cardY+230}" fill="${a.active?C.white:C.ink}" font-family="Allo,Arial,sans-serif" font-size="${story?25:23}" font-weight="700">${a.time}</text><circle cx="${a.x+157}" cy="${cardY+272}" r="8" fill="${a.active?C.yellow:C.pink}"/>`).join('');
  return wrapSvg(w,h,`<rect width="${w}" height="${h}" fill="${C.yellow}"/><rect width="${w}" height="${h}" fill="url(#dots)"/>
${logoAt(68,64,true)}
${text(64,titleY,'Play around',titleSize,C.ink,690,'Allo,Arial,sans-serif','letter-spacing="-5"')}
${text(64,titleY+titleSize*.95,'your schedule.',titleSize,C.pink,690,'Allo,Arial,sans-serif','letter-spacing="-5"')}
<rect x="${cardX}" y="${cardY}" width="${cardW}" height="${cardH}" rx="32" fill="${C.white}" filter="url(#shadow)"/>
<text x="${cardX+42}" y="${cardY+68}" fill="${C.muted}" font-family="Arial,sans-serif" font-size="${story?22:19}" font-weight="800" letter-spacing="3">YOUR USUAL DAYS &amp; TIMES</text>
${dayRows}
<text x="${cardX+44}" y="${cardY+370}" fill="${C.ink}" font-family="Allo,Arial,sans-serif" font-size="${story?33:30}" font-weight="650">Your time. Your courses.</text>
<text x="${cardX+44}" y="${cardY+415}" fill="${C.muted}" font-family="Arial,sans-serif" font-size="${story?24:21}">See golfers looking to play around then.</text>
${text(70,story?1320:1030,'A better way to find your foursome.',story?36:32,C.ink,600,'Allo,Arial,sans-serif')}
${cta(ctaY,story)}`);
}

function groupChat(w,h) {
  const story=h===1920, titleY=story?320:255, titleSize=story?91:78;
  const x=story?115:128, cardY=story?600:475, cardW=story?850:824, cardH=story?625:540;
  const bubble=(bx,by,bw,bh,fill,content,color=C.ink)=>`<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="24" fill="${fill}"/><text x="${bx+24}" y="${by+bh*.66}" fill="${color}" font-family="Arial,sans-serif" font-size="${story?28:25}" font-weight="600">${content}</text>`;
  const ctaY=story?1530:1125;
  return wrapSvg(w,h,`<rect width="${w}" height="${h}" fill="${C.pink}"/><rect width="${w}" height="${h}" fill="url(#dots)"/>
${logoAt(68,62,true)}
${text(64,titleY,'Golf texts go',titleSize,C.ink,690,'Allo,Arial,sans-serif','letter-spacing="-5"')}
${text(64,titleY+titleSize*.94,'in circles.',titleSize,C.white,690,'Allo,Arial,sans-serif','letter-spacing="-5"')}
<g filter="url(#shadow)"><rect x="${x}" y="${cardY}" width="${cardW}" height="${cardH}" rx="34" fill="${C.white}"/>
<text x="${x+36}" y="${cardY+56}" fill="${C.muted}" font-family="Arial,sans-serif" font-size="18" font-weight="800" letter-spacing="2">THE GROUP CHAT</text>
${bubble(x+36,cardY+86,cardW*.62,72,'#f1eef4','Saturday?')}
${bubble(x+cardW*.34,cardY+176,cardW*.60,72,'#dff3e8','Where are we playing?')}
${bubble(x+36,cardY+266,cardW*.68,72,'#f1eef4','Who’s free that early?')}
${bubble(x+cardW*.25,cardY+356,cardW*.69,72,'#dff3e8','Let’s just pick a time.')}
<line x1="${x+36}" y1="${cardY+458}" x2="${x+cardW-36}" y2="${cardY+458}" stroke="#e8e2ea" stroke-width="2"/>
<text x="${x+36}" y="${cardY+505}" fill="${C.green}" font-family="Allo,Arial,sans-serif" font-size="${story?29:27}" font-weight="700">Try a simpler way to find your group.</text></g>
${text(70,story?1350:1042,'Set your course and times. Find golfers who fit.',story?31:28,C.ink,500,'Arial,sans-serif')}
${cta(ctaY,story)}`);
}

const concepts = [
  ['new-ad-01-tee-time', teeTime],
  ['new-ad-02-your-schedule', scheduleMatch],
  ['new-ad-03-group-chat', groupChat],
];
for (const [name, make] of concepts) {
  for (const [suffix, height] of [['4x5',1350],['9x16',1920]]) {
    const source = make(1080,height);
    const svgPath = path.join(out,`${name}-${suffix}.svg`);
    const pngPath = path.join(out,`${name}-${suffix}.png`);
    fs.writeFileSync(svgPath,source);
    execFileSync('rsvg-convert',['-o',pngPath,svgPath]);
    console.log(`${name}-${suffix}: 1080x${height}`);
  }
}
