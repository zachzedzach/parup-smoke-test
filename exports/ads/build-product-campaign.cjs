const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const root = path.resolve(__dirname, '../..');
const suppliedAssets = path.resolve(root, '../../assets');
const out = __dirname;
const b64 = (file) => fs.readFileSync(file).toString('base64');
const phoneFrame = b64(path.join(root, 'assets/iphone-17-pro-cosmic-orange-frame.png'));
const applePreview = b64(path.join(suppliedAssets, 'iphone-17-pro-web-viewer/iphone-17-pro-product-viewer-preview.jpg'));
const brandMark = b64(path.join(root, 'assets/the-fourth-club-icon-512.png'));
const photos = {
  group: b64(path.join(root, 'assets/roundfolk-group.webp')),
  golfers: b64(path.join(root, 'assets/pexels-golf/pexels-20739659.webp')),
};

const C = { ink: '#17141f', paper: '#fffdf8', cream: '#fff9e9', pink: '#ff5f87', green: '#176b50', lime: '#bde353', yellow: '#ffd447', muted: '#5e596b', orange: '#ff7c32' };

function brand(x=68, y=72, dark=false) {
  const text = dark ? C.paper : C.ink;
  return `<image href="data:image/png;base64,${brandMark}" x="${x}" y="${y}" width="52" height="52"/><text x="${x+66}" y="${y+36}" fill="${text}" font-family="Allo,Arial,sans-serif" font-size="30" font-weight="700" letter-spacing="-1">the fourth club</text>`;
}

function phoneScreen(kind, x, y, scale) {
  const screenX=x+72*scale, screenY=y+250*scale, sw=1206*scale, sh=2200*scale, rr=175*scale;
  const u=(n)=>Math.round(n*scale*100)/100;
  const t=(x1,y1,s,size,color=C.ink,weight=600,family='Allo,Arial,sans-serif')=>`<text x="${screenX+u(x1)}" y="${screenY+u(y1)}" fill="${color}" font-family="${family}" font-size="${u(size)}" font-weight="${weight}">${String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')}</text>`;
  const img=(key,x1,y1,w,h,rx=20)=>`<image href="data:image/${key==='group'||key==='rosanna'?'webp':'webp'};base64,${photos[key]}" x="${screenX+u(x1)}" y="${screenY+u(y1)}" width="${u(w)}" height="${u(h)}" preserveAspectRatio="xMidYMid slice" clip-path="inset(0 round ${u(rx)})"/>`;
  const bg=`<rect x="${screenX}" y="${screenY}" width="${sw}" height="${sh}" rx="${rr}" fill="${C.paper}"/>`;
  let ui='';
  if (kind==='availability') {
    ui=`<rect x="${screenX}" y="${screenY+u(160)}" width="${sw}" height="${u(660)}" fill="${C.cream}"/>
      ${t(70,260,'Set up your playing profile',74,C.ink,700)}${t(70,340,'Choose the courses and times that work for you.',38,C.muted,400,'Arial,sans-serif')}
      <rect x="${screenX+u(60)}" y="${screenY+u(435)}" width="${u(1134)}" height="${u(230)}" rx="${u(34)}" fill="white" stroke="#e5deec" stroke-width="${u(3)}"/>
      ${t(100,520,'YOUR COURSES',30,C.green,800,'Arial,sans-serif')}${t(100,600,'Thanksgiving Point',54,C.ink,650)}
      <rect x="${screenX+u(60)}" y="${screenY+u(720)}" width="${u(1134)}" height="${u(540)}" rx="${u(34)}" fill="white" stroke="#e5deec" stroke-width="${u(3)}"/>
      ${t(100,820,'USUAL DAYS & TIMES',30,C.green,800,'Arial,sans-serif')}
      ${['FRI','SAT','SUN'].map((d,i)=>`<rect x="${screenX+u(96+i*354)}" y="${screenY+u(885)}" width="${u(308)}" height="${u(265)}" rx="${u(26)}" fill="${i===1?C.green:C.cream}"/><text x="${screenX+u(120+i*354)}" y="${screenY+u(950)}" fill="${i===1?'white':C.muted}" font-family="Arial,sans-serif" font-size="${u(28)}" font-weight="800">${d}</text><text x="${screenX+u(120+i*354)}" y="${screenY+u(1040)}" fill="${i===1?'white':C.ink}" font-family="Allo,Arial,sans-serif" font-size="${u(38)}" font-weight="700">${i===0?'—':i===1?'8:30 AM':'Any time'}</text>`).join('')}
      ${t(78,1420,'A schedule that fits real life.',52,C.ink,650)}
      <rect x="${screenX+u(65)}" y="${screenY+u(1940)}" width="${u(1125)}" height="${u(130)}" rx="${u(65)}" fill="${C.green}"/><text x="${screenX+sw/2}" y="${screenY+u(2025)}" text-anchor="middle" fill="white" font-family="Allo,Arial,sans-serif" font-size="${u(46)}" font-weight="700">Continue</text>`;
  } else if (kind==='match') {
    ui=`<rect x="${screenX}" y="${screenY+u(150)}" width="${sw}" height="${u(420)}" fill="${C.cream}"/>
      ${t(70,270,'Your next round',72,C.ink,700)}${t(70,350,'A few golfers fit your usual times.',38,C.muted,400,'Arial,sans-serif')}
      <rect x="${screenX+u(60)}" y="${screenY+u(475)}" width="${u(1134)}" height="${u(1430)}" rx="${u(42)}" fill="white" stroke="#e5deec" stroke-width="${u(3)}"/>
      ${img('golfers',84,510,1085,700,32)}
      ${t(100,1290,'MATCH FIT',28,C.green,800,'Arial,sans-serif')}${t(100,1385,'A round that fits your day.',62,C.ink,700)}
      ${t(100,1470,'Your courses · Your usual times',34,C.muted,400,'Arial,sans-serif')}
      <rect x="${screenX+u(95)}" y="${screenY+u(1565)}" width="${u(1028)}" height="${u(3)}" fill="#e5deec"/>
      ${t(100,1680,'Room for your group',38,C.ink,650)}${t(100,1760,'Both golfers decide before booking.',32,C.muted,400,'Arial,sans-serif')}
      <rect x="${screenX+u(65)}" y="${screenY+u(1940)}" width="${u(1125)}" height="${u(130)}" rx="${u(65)}" fill="${C.green}"/><text x="${screenX+sw/2}" y="${screenY+u(2025)}" text-anchor="middle" fill="white" font-family="Allo,Arial,sans-serif" font-size="${u(46)}" font-weight="700">See this golfer</text>`;
  } else {
    ui=`<rect x="${screenX}" y="${screenY+u(150)}" width="${sw}" height="${u(630)}" fill="${C.cream}"/>
      ${t(70,270,'Find your kind of round',71,C.ink,700)}${t(70,350,'Set your pace, then meet your people.',38,C.muted,400,'Arial,sans-serif')}
      ${img('group',65,480,1125,800,34)}
      <rect x="${screenX+u(60)}" y="${screenY+u(1350)}" width="${u(1134)}" height="${u(460)}" rx="${u(34)}" fill="white" stroke="#e5deec" stroke-width="${u(3)}"/>
      ${t(100,1460,'YOUR ROUND',30,C.green,800,'Arial,sans-serif')}
      ${['Good conversation','Friendly competition','Play at your pace'].map((s,i)=>`<rect x="${screenX+u(96)}" y="${screenY+u(1510+i*95)}" width="${u(31)}" height="${u(31)}" rx="${u(16)}" fill="${C.green}"/><path d="M${screenX+u(104)} ${screenY+u(1524+i*95)} l${u(8)} ${u(8)} l${u(14)} -${u(17)}" fill="none" stroke="white" stroke-width="${u(4)}"/>${t(155,1540+i*95,s,32,C.ink,500,'Arial,sans-serif')}`).join('')}
      <rect x="${screenX+u(65)}" y="${screenY+u(1940)}" width="${u(1125)}" height="${u(130)}" rx="${u(65)}" fill="${C.green}"/><text x="${screenX+sw/2}" y="${screenY+u(2025)}" text-anchor="middle" fill="white" font-family="Allo,Arial,sans-serif" font-size="${u(46)}" font-weight="700">Set up my profile</text>`;
  }
  return `<defs><clipPath id="phone-screen-${kind}"><rect x="${screenX}" y="${screenY}" width="${sw}" height="${sh}" rx="${rr}"/></clipPath></defs><g clip-path="url(#phone-screen-${kind})">${bg}${ui}</g><image href="data:image/png;base64,${phoneFrame}" x="${x}" y="${y}" width="${1350*scale}" height="${2760*scale}"/>`;
}

function cta(y, label='Get the app') {
  return `<rect x="74" y="${y}" width="932" height="92" rx="46" fill="${C.green}"/><text x="540" y="${y+61}" text-anchor="middle" fill="white" font-family="Allo,Arial,sans-serif" font-size="36" font-weight="700">${label}</text>`;
}

function art(name, w, h) {
  const story=h===1920;
  const isMatch=name==='match';
  const bg=name==='round'?C.pink:name==='availability'?C.yellow:C.ink;
  const phoneH=story?1055:760;
  const phoneW=phoneH*1350/2760;
  const phoneX=name==='match'?(story?550:w-phoneW-70):(w-phoneW)/2;
  const phoneY=story?518:442;
  const headline=name==='availability'?['Your course.','Your time.']:name==='match'?['Meet your','next golf group.']:['Golf, with','your kind of people.'];
  const top=story?210:148;
  const titleSize=story?89:77;
  const titleColor=name==='match'?C.paper:C.ink;
  const accent=name==='match'?C.pink:C.green;
  const productImageY=story?510:400;
  const bgArtwork=name==='match'?`<rect x="0" y="${productImageY-24}" width="1080" height="594" fill="#08090b"/><image href="data:image/jpeg;base64,${applePreview}" x="0" y="${productImageY}" width="1080" height="570" preserveAspectRatio="xMidYMid meet"/>`:'';
  const support=name==='availability'?'Find golfers who play around the times you do.':name==='match'?'See golfers who fit your courses and schedule.':'Choose the pace, people, and rounds that feel like you.';
  const ty=story?1680:1130;
  const subY=story?455:340;
  const supportColor=name==='match'?C.paper:C.muted;
  const supportMarkup=`<text x="540" y="${subY}" text-anchor="middle" fill="${supportColor}" font-family="Arial,sans-serif" font-size="${story?29:25}" font-weight="500">${support}</text>`;
  const headlineMarkup=`<text x="540" y="${top+titleSize}" text-anchor="middle" fill="${titleColor}" font-family="Allo,Arial,sans-serif" font-size="${titleSize}" font-weight="700" letter-spacing="-4">${headline[0]}</text><text x="540" y="${top+titleSize*1.94}" text-anchor="middle" fill="${accent}" font-family="Allo,Arial,sans-serif" font-size="${titleSize}" font-weight="700" letter-spacing="-4">${headline[1]}</text>`;
  const screenKind=name==='availability'?'availability':name==='match'?'match':'round';
  const bottomCta=story?1770:1210;
  const markY=story?58:45;
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="${h}" viewBox="0 0 1080 ${h}"><defs><pattern id="paper" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.3" fill="${C.ink}" opacity=".08"/></pattern><filter id="shadow" x="-20%" y="-15%" width="140%" height="135%"><feDropShadow dx="0" dy="22" stdDeviation="24" flood-color="#17141f" flood-opacity=".24"/></filter></defs><rect width="1080" height="${h}" fill="${bg}"/>${bgArtwork}${name!=='match'?'<rect width="1080" height="'+h+'" fill="url(#paper)"/>':''}${brand(68,markY,name==='match')}${headlineMarkup}${supportMarkup}<g filter="url(#shadow)">${phoneScreen(screenKind,phoneX,phoneY,phoneH/2760)}</g>${cta(bottomCta)}<text x="540" y="${bottomCta+127}" text-anchor="middle" fill="${name==='match'?C.paper:C.muted}" font-family="Arial,sans-serif" font-size="21">${name==='match'?'The Fourth Club':'Find a round that fits you.'}</text></svg>`;
  const file=`new-product-${name}-${story?'9x16':'4x5'}`;
  const svgPath=path.join(out,`${file}.svg`);
  const pngPath=path.join(out,`${file}.png`);
  fs.writeFileSync(svgPath,svg);
  execFileSync('rsvg-convert',['-o',pngPath,svgPath]);
  console.log(`${file}: 1080x${h}`);
}

for(const concept of ['availability','match','round']) for(const h of [1350,1920]) art(concept,1080,h);
