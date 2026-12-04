const { JSDOM } = require('jsdom');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const dir = path.resolve(__dirname, '..') + path.sep;
let passed = 0;

function app(reducedMotion = false, heroImage, beforeLoad) {
  const dom = new JSDOM('<html class="homescreen-mode"><body></body></html>', {
    runScripts: 'outside-only',
    url: 'https://example.test/?homescreen=1',
  });
  const w = dom.window;
  w.__timers = new Map();
  let timerId = 0;
  w.setTimeout = (fn, delay) => { const id = ++timerId; w.__timers.set(id, { fn, delay }); return id; };
  w.clearTimeout = id => w.__timers.delete(id);
  if (heroImage) w.FOURTH_CLUB_HERO_IMAGE = heroImage;
  if (beforeLoad) beforeLoad(w);
  w.matchMedia = () => ({ matches: reducedMotion, addEventListener() {}, removeEventListener() {} });
  w.structuredClone = structuredClone;
  w.requestAnimationFrame = () => 1;
  w.cancelAnimationFrame = () => {};
  w.Element.prototype.getAnimations = () => [];
  w.Element.prototype.animate = () => ({ finished: Promise.resolve(), cancel() {} });
  for (const file of ['assets/allo-wave.js', 'assets/utah-courses.js', 'assets/course-booking-links.js', 'assets/homescreen.js']) {
    w.eval(fs.readFileSync(path.join(dir, file), 'utf8'));
  }
  return w;
}

function site(homeScreen, rotationStore = {}) {
  const html = `<html${homeScreen ? ' class="homescreen-mode"' : ''}><body>
    <button class="hero-photo-card"><img class="hero-photo" data-src="assets/a.webp"></button>
    <button class="hero-photo-card"><img class="hero-photo" data-src="assets/b.webp"></button>
    <button class="hero-photo-card"><img class="hero-photo" data-src="assets/c.webp"></button>
  </body></html>`;
  const w = new JSDOM(html, { runScripts: 'outside-only', url: `https://example.test/${homeScreen ? '?homescreen=1' : ''}` }).window;
  // Let resolved preview-animation promises finish before disposing of their document.
  w.close = () => {};
  w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  Object.defineProperty(w, 'localStorage', { value: {
    getItem: key => Object.hasOwn(rotationStore, key) ? rotationStore[key] : null,
    setItem: (key, value) => { rotationStore[key] = String(value); },
  } });
  w.ROUNDFOLK_CONFIG = {};
  w.eval(fs.readFileSync(path.join(dir, 'assets/allo-wave.js'), 'utf8'));
  w.eval(fs.readFileSync(path.join(dir, 'site.js'), 'utf8'));
  return w;
}

function previewSite(phone = false, reduce = true) {
  const html = '<html><body><section class="app-preview-stage"><div class="preview-guide"><a class="open-app-link" href="?homescreen=1">Open the full-screen preview<svg aria-hidden="true"></svg></a></div><article class="interactive-round phone-preview"><div id="embedded-app-mount"><button class="app-action">Continue in preview</button></div></article></section><dialog id="focused-preview-dialog"><button class="focused-preview-close">×</button><div class="focused-preview-stage"></div></dialog></body></html>';
  const w = new JSDOM(html, { runScripts: 'outside-only', url: 'https://example.test/#try-round' }).window;
  // Let resolved preview-animation promises finish before disposing of their document.
  w.close = () => {};
  w.matchMedia = query => ({ matches: query.includes('pointer: coarse') ? phone : query.includes('prefers-reduced-motion') ? reduce : false });
  w.__animationCalls = [];
  w.Element.prototype.animate = function (frames, options) {
    w.__animationCalls.push({ frames, options });
    return { finished: Promise.resolve(), cancel() {} };
  };
  w.ROUNDFOLK_CONFIG = {};
  w.HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', ''); };
  w.HTMLDialogElement.prototype.close = function () { this.removeAttribute('open'); };
  w.scrollTo = () => {};
  w.eval(fs.readFileSync(path.join(dir, 'site.js'), 'utf8'));
  return w;
}

function click(w, selector) {
  const element = w.document.querySelector(selector);
  assert(element, `Missing ${selector}`);
  element.click();
}

function input(w, selector, value) {
  const element = w.document.querySelector(selector);
  assert(element, `Missing ${selector}`);
  element.value = value;
  element.dispatchEvent(new w.Event('input', { bubbles: true }));
}

function next(w) { click(w, '[data-action="next"]'); }

function atStep(w, target, { name = 'Sam', city = 'Provo' } = {}) {
  click(w, '[data-action="begin"]');
  input(w, '[data-input="name"]', name);
  if (city) input(w, '[data-input="city"]', city);
  for (let step = 0; step < target; step++) next(w);
}

function finishSetupFrom(w) {
  input(w, '[data-input="name"]', 'Sam');
  for (let step = 0; step < 6; step++) next(w);
}

function finishSetup(w, options = {}) {
  const {
    name = 'Sam', city = 'Provo', skill = 2, courses = [], days = ['Saturday'], times = {},
    party = 'Just me', holes = '18 holes', pace = 'Steady', vibes = [], playWith = [], smoking = false,
  } = options;
  atStep(w, 0, { name, city });
  next(w); // score
  if (skill !== null) click(w, `[data-skill="${skill}"]`);
  next(w); // courses
  for (const course of courses) {
    const search = w.document.querySelector('#course-search');
    if (search && !w.document.querySelector(`[data-course="${course}"]`)) input(w, '#course-search', course);
    click(w, `[data-course="${course}"]`);
  }
  next(w); // availability
  for (const day of days) click(w, `[data-day-toggle="${day}"]`);
  for (const [day, value] of Object.entries(times)) input(w, `[data-day-time="${day}"]`, value);
  next(w); // usual round
  click(w, `[data-single="party"][data-value="${party}"]`);
  click(w, `[data-single="holes"][data-value="${holes}"]`);
  click(w, `[data-single="pace"][data-value="${pace}"]`);
  next(w); // round preferences
  for (const value of vibes) click(w, `[data-value="${value}"]`);
  for (const value of playWith) click(w, `[data-value="${value}"]`);
  if (smoking) {
    const control = w.document.querySelector('[data-smoking]');
    control.checked = true;
    control.dispatchEvent(new w.Event('change', { bubbles: true }));
  }
  next(w); // results: setup ends on example golfer profiles
  if (!options.stayOnGolfers) click(w, '[data-view="home"]');
}

function check(name, fn) {
  fn();
  passed++;
  console.log(`PASS ${name}`);
}

check('homescreen skips loading marketing photos', () => {
  const w = site(true), photos = [...w.document.querySelectorAll('.hero-photo')];
  assert.equal(photos.length, 3);
  assert(photos.every(photo => !photo.hasAttribute('src') && photo.dataset.src));
  w.close();
});

check('marketing rotates its photos on each visit and loads them efficiently', () => {
  const sourceText = fs.readFileSync(path.join(dir, 'site.js'), 'utf8');
  const photoLibrary = [...sourceText.matchAll(/'((?:assets\/pexels-golf\/)[^']+\.webp)'/g)].map(match => match[1]);
  assert.equal(photoLibrary.length, 18);
  assert.equal(new Set(photoLibrary).size, photoLibrary.length);
  for (const src of photoLibrary) assert(fs.existsSync(path.join(dir, src)));
  const rotationStore = {};
  const first = site(false, rotationStore), firstPhotos = [...first.document.querySelectorAll('.hero-photo')];
  const firstSet = firstPhotos.map(photo => photo.getAttribute('src'));
  assert.equal(firstPhotos[0].getAttribute('src'), first.FOURTH_CLUB_HERO_IMAGE);
  assert.equal(new Set(firstSet).size, 3);
  assert(firstSet.every(src => src.startsWith('assets/pexels-golf/')));
  assert.equal(firstPhotos[0].fetchPriority, 'high');
  assert.equal(firstPhotos[0].loading, 'eager');
  assert(firstPhotos.slice(1).every(photo => photo.loading === 'lazy'));
  const second = site(false, rotationStore), secondPhotos = [...second.document.querySelectorAll('.hero-photo')];
  const secondSet = secondPhotos.map(photo => photo.getAttribute('src'));
  assert.notEqual(second.FOURTH_CLUB_HERO_IMAGE, first.FOURTH_CLUB_HERO_IMAGE);
  assert.equal(new Set(secondSet).size, 3);
  assert(secondSet.every(src => !firstSet.includes(src)));
  for (const src of [...firstSet, ...secondSet]) assert(fs.existsSync(path.join(dir, src)));
  const phone = app(false, first.FOURTH_CLUB_HERO_IMAGE);
  assert.equal(phone.document.querySelector('.story-visual img').getAttribute('src'), first.FOURTH_CLUB_HERO_IMAGE);
  phone.close();
  first.close();
  second.close();
});

check('hero photo cards are unique and select only the tapped photo', () => {
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  const w = new JSDOM(html).window;
  const photos = [...w.document.querySelectorAll('.hero-photo-card img')];
  assert.equal(photos.length, 3);
  assert.equal(new Set(photos.map(photo => photo.dataset.src)).size, 3);
  assert(photos.every(photo => photo.closest('button').hasAttribute('aria-label')));
  w.close();
  const preview = site(false), cards = [...preview.document.querySelectorAll('.hero-photo-card')];
  cards[1].click();
  assert.deepEqual(cards.map(card => card.getAttribute('aria-pressed')), ['false', 'true', 'false']);
  preview.close();
});

check('desktop preview opens, animates, closes, and returns the phone', () => {
  const w = previewSite(false, false), link = w.document.querySelector('.open-app-link');
  link.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true }));
  const dialog = w.document.querySelector('#focused-preview-dialog'), phone = w.document.querySelector('.interactive-round');
  assert(dialog.open);
  assert.equal(phone.parentElement, w.document.querySelector('.focused-preview-stage'));
  assert.equal(w.__animationCalls[0].options.duration, 560);
  w.document.querySelector('.focused-preview-close').click();
  assert(!dialog.open);
  assert.equal(phone.parentElement, w.document.querySelector('.app-preview-stage'));
  w.close();
});

check('first tap anywhere on the phone expands it before the app action', () => {
  const w = previewSite(true, true), appAction = w.document.querySelector('.app-action');
  let appActionCount = 0;
  appAction.addEventListener('click', () => appActionCount++);
  const event = new w.MouseEvent('click', { bubbles: true, cancelable: true });
  appAction.dispatchEvent(event);
  assert(event.defaultPrevented);
  const dialog = w.document.querySelector('#focused-preview-dialog');
  assert(dialog.open && dialog.classList.contains('is-mobile-takeover'));
  assert.equal(appActionCount, 0, 'the first tap should only open full screen');
  appAction.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true }));
  assert.equal(appActionCount, 1, 'the next tap should activate the app control');
  w.close();
});

check('reduced motion and focused preview styles are supported', () => {
  const css = fs.readFileSync(path.join(dir, 'styles.css'), 'utf8');
  assert.match(css, /prefers-reduced-motion:reduce/);
  assert.match(css, /focused-preview-dialog/);
  const w = previewSite(false, true);
  w.document.querySelector('.open-app-link').dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true }));
  assert.equal(w.__animationCalls.length, 0);
  w.close();
});

check('profile requires a first name and omits the removed gender choice', () => {
  const w = app();
  click(w, '[data-action="begin"]');
  assert(w.document.querySelector('.step-0 h3').textContent.includes("I'm a:"));
  next(w);
  assert(w.document.querySelector('[aria-invalid="true"]'));
  assert(!w.document.body.textContent.includes('Nonbinary'));
  assert.equal(w.document.querySelectorAll('[data-input="name"]').length, 1);
  w.close();
});

check('handicap is a whole-number text field that accepts plus indexes', () => {
  const w = app(); atStep(w, 0);
  const entry = w.document.querySelector('[data-input="handicap"]');
  assert.equal(w.document.querySelector('[data-handicap-range]'), null);
  assert.equal(entry.type, 'text');
  assert.equal(entry.value, '0');
  input(w, '[data-input="handicap"]', '18');
  assert(!entry.hasAttribute('aria-invalid'));
  input(w, '[data-input="handicap"]', '+2');
  assert(!entry.hasAttribute('aria-invalid'));
  input(w, '[data-input="handicap"]', '18.4');
  assert.equal(entry.getAttribute('aria-invalid'), 'true');
  assert(w.document.querySelector('.handicap-error').textContent.includes('whole number'));
  input(w, '[data-input="handicap"]', '55');
  assert.equal(entry.getAttribute('aria-invalid'), 'true');
  w.close();
});

check('score choices have distinct cues, start unselected, and select one range', () => {
  const w = app(); atStep(w, 1);
  assert.equal(w.document.querySelector('.setup-page h1').textContent, 'What do you usually shoot for 18 holes?');
  const choices = [...w.document.querySelectorAll('[data-skill]')];
  assert.equal(choices.length, 9);
  assert.deepEqual(choices.slice(-3).map(choice => choice.querySelector('b').textContent), ['75–80', '70–75', '65–70'], 'strong golfers can pick 75–80, 70–75 or 65–70');
  assert(choices.every(choice => choice.getAttribute('aria-pressed') === 'false'));
  assert(choices.every(choice => choice.querySelector('small')?.textContent));
  assert(w.document.body.textContent.includes('change it later'));
  click(w, '[data-skill="3"]');
  assert.equal(choices.filter(choice => choice.getAttribute('aria-pressed') === 'true').length, 1);
  assert.equal(choices[3].querySelector('small').textContent, 'Starting to score around 100');
  assert.equal(w.document.querySelector('.partner-score-filter').open, true);
  w.close();
});

check('choosing a usual score scrolls partner choices into the visible phone area', () => {
  const w = app(); atStep(w, 1);
  const content = w.document.querySelector('.preferences-content');
  const originalRect = w.HTMLElement.prototype.getBoundingClientRect;
  Object.defineProperty(w.HTMLElement.prototype, 'clientHeight', { configurable: true, get() { return this === content ? 640 : 0; } });
  Object.defineProperty(w.HTMLElement.prototype, 'scrollHeight', { configurable: true, get() { return this === content ? 1400 : 0; } });
  w.HTMLElement.prototype.getBoundingClientRect = function() {
    if (this === content) return { top: 200, bottom: 840, left: 0, right: 400, width: 400, height: 640 };
    if (this.classList?.contains('setup-actions')) return { top: 840, bottom: 920, left: 0, right: 400, width: 400, height: 80 };
    if (this.matches?.('.partner-score-filter > summary')) {
      const top = 960 - content.scrollTop;
      return { top, bottom: top + 48, left: 0, right: 400, width: 400, height: 48 };
    }
    return originalRect.call(this);
  };
  click(w, '[data-skill="3"]');
  const summary = w.document.querySelector('.partner-score-filter > summary');
  const summaryRect = summary.getBoundingClientRect();
  assert(w.document.querySelector('.partner-score-filter').open);
  assert(content.scrollTop > 0, 'the phone content itself should scroll');
  assert(summaryRect.top >= 200 && summaryRect.top < 240, 'the partner question should move near the top of the visible content');
  assert(summaryRect.bottom < 840, 'the partner question should sit above the fixed Continue button');
  w.close();
});

check('partner score filter opens after choosing a score and supports any score', () => {
  const w = app(); atStep(w, 1);
  const disclosure = w.document.querySelector('.partner-score-filter');
  assert(disclosure && !disclosure.open);
  click(w, '[data-skill="3"]');
  assert.equal(disclosure.open, true);
  assert.equal(w.document.querySelectorAll('[data-playing-level]').length, 9);
  click(w, '[data-playing-level="2"]');
  assert.equal(w.document.querySelector('[data-playing-level="2"]').getAttribute('aria-pressed'), 'true');
  click(w, '[data-any-level]');
  assert.equal(w.document.querySelector('[data-any-level]').getAttribute('aria-pressed'), 'true');
  w.close();
});

check('course picker keeps geographic order and opens near the profile city', () => {
  const w = app(); atStep(w, 1, { city: 'Provo, UT' });
  const originalRect = w.HTMLElement.prototype.getBoundingClientRect;
  Object.defineProperty(w.HTMLElement.prototype, 'clientHeight', { configurable: true, get() { return this.classList?.contains('course-wheel') ? 180 : 0; } });
  w.HTMLElement.prototype.getBoundingClientRect = function() {
    if (this.classList?.contains('course-wheel')) return { top: 100, bottom: 280, left: 0, right: 400, width: 400, height: 180 };
    if (this.matches?.('[data-course]')) {
      const wheel = this.closest('.course-wheel'), index = [...wheel.querySelectorAll('[data-course]')].indexOf(this), top = 100 + index * 60 - wheel.scrollTop;
      return { top, bottom: top + 60, left: 0, right: 400, width: 400, height: 60 };
    }
    return originalRect.call(this);
  };
  next(w);
  const rows = [...w.document.querySelectorAll('[data-course]')];
  assert.equal(rows[0].dataset.course, 'Bear Lake Golf Course');
  assert(rows.every((row, index) => index === 0 || Number(rows[index - 1].dataset.latitude) >= Number(row.dataset.latitude)));
  assert(rows.findIndex(row => row.dataset.course === 'Logan River Golf Course') < rows.findIndex(row => row.dataset.course === 'East Bay Golf Course'));
  assert(rows.findIndex(row => row.dataset.course === 'East Bay Golf Course') < rows.findIndex(row => row.dataset.course === 'Sun River Golf Course'));
  const wheel = w.document.querySelector('.course-wheel'), target = rows.find(row => row.dataset.course === 'East Bay Golf Course');
  assert(wheel.scrollTop > 0);
  assert(target.getBoundingClientRect().top > wheel.getBoundingClientRect().top);
  assert(target.getBoundingClientRect().top < wheel.getBoundingClientRect().bottom);
  assert.equal(w.document.querySelector('.setup-page>.pref-intro'), null);
  input(w, '#course-search', 'Utah County');
  const countyRows = [...w.document.querySelectorAll('[data-course]')];
  assert(countyRows.length > 1);
  assert(countyRows.every(row => row.dataset.county === 'Utah'));
  w.close();
});

check('course map follows the visible list from northern to southern Utah', () => {
  const w = app(); atStep(w, 2, { city: '' });
  const wheel = w.document.querySelector('.course-wheel'), rows = [...wheel.querySelectorAll('[data-course]')];
  wheel.getBoundingClientRect = () => ({ top: 100, bottom: 280, left: 0, right: 400, width: 400, height: 180 });
  rows.forEach((row, index) => { row.getBoundingClientRect = () => { const top = 100 + index * 60 - wheel.scrollTop; return { top, bottom: top + 60, left: 0, right: 400, width: 400, height: 60 }; }; });
  const scroll = amount => { wheel.scrollTop = amount; wheel.dispatchEvent(new w.Event('scroll', { bubbles: true })); };
  scroll(0);
  const band = w.document.querySelector('#course-map-band');
  assert.equal(band.tagName.toLowerCase(), 'circle', 'the highlight is a small circle on one city, not a band across the state');
  assert(Number(band.getAttribute('r')) <= 6);
  const northY = Number(band.getAttribute('cy'));
  assert.equal(w.document.querySelector('#course-map-area').textContent, rows[1].dataset.city + ' · ' + rows[1].dataset.county + ' County');
  assert.equal(w.document.querySelectorAll('.course-locator .is-visible').length, 3);
  scroll((rows.length - 3) * 60);
  const southY = Number(w.document.querySelector('#course-map-band').getAttribute('cy'));
  assert(w.document.querySelector('#course-map-area').textContent.endsWith('Washington County'));
  assert(southY > northY);
  assert.equal(w.document.querySelectorAll('.course-locator .is-visible').length, 3);
  w.close();
});

check('course selection turns its map dot green and removal clears it', () => {
  const w = app(); atStep(w, 2);
  const name = 'East Bay Golf Course';
  click(w, `[data-course="${name}"]`);
  assert(w.document.querySelector(`[data-map-course="${name}"]`).classList.contains('is-selected'));
  click(w, `[data-remove-course="${name}"]`);
  assert(!w.document.querySelector(`[data-map-course="${name}"]`).classList.contains('is-selected'));
  w.close();
});

check('course sorting retains the search screen and shows A to Z order', () => {
  const w = app(); atStep(w, 2);
  click(w, '[data-course-sort="name"]');
  const names = [...w.document.querySelectorAll('[data-course]')].map(row => row.dataset.course);
  assert.deepEqual(names, [...names].sort((a, b) => a.localeCompare(b)));
  assert.equal(w.document.querySelector('.setup-page h1').textContent, 'Where do you play?');
  w.close();
});

check('weekday buttons reveal independent quarter-hour times and preserve them', () => {
  const w = app(); atStep(w, 3);
  assert.equal(w.document.querySelectorAll('[data-day-toggle]').length, 7);
  click(w, '[data-day-toggle="Friday"]');
  click(w, '[data-day-toggle="Sunday"]');
  click(w, '[data-day-toggle="Saturday"]');
  input(w, '[data-day-time="Friday"]', '16:41');
  input(w, '[data-day-time="Sunday"]', '08:00');
  assert.equal(w.document.querySelector('[data-day-time="Friday"]').value, '16:45');
  assert.equal(w.document.querySelector('[data-day-time="Friday"]').step, '900');
  click(w, '[data-day-toggle="Friday"]');
  click(w, '[data-day-toggle="Friday"]');
  assert.equal(w.document.querySelector('[data-day-time="Friday"]').value, '16:45');
  assert.equal(w.document.querySelector('[data-day-time="Sunday"]').value, '08:00');
  let pickerOpens = 0;
  const saturdayInput = w.document.querySelector('[data-day-time="Saturday"]');
  saturdayInput.showPicker = () => { pickerOpens++; };
  w.document.querySelector('[data-day-time="Saturday"]').closest('.day-time-row').querySelector('b').click();
  assert.equal(pickerOpens, 1, 'tapping the day label should open its native time picker');
  w.close();
});

check('matching window explains its range and moves in 15-minute increments', () => {
  const w = app(); atStep(w, 3);
  click(w, '[data-day-toggle="Monday"]');
  const slider = w.document.querySelector('#time-tolerance');
  assert.equal(slider.step, '15');
  slider.value = '15';
  slider.dispatchEvent(new w.Event('input', { bubbles: true }));
  assert(w.document.querySelector('#tolerance-explanation').textContent.includes('7:45 AM–8:15 AM'));
  w.close();
});

check('usual round choices clarify party size, holes, and pace', () => {
  const w = app(); atStep(w, 4);
  assert(w.document.body.textContent.includes('How many golfers do you usually bring with you?'));
  click(w, '[data-single="party"][data-value="Me and 1 other"]');
  click(w, '[data-single="holes"][data-value="9 holes"]');
  click(w, '[data-single="pace"][data-value="Quick"]');
  assert.equal(w.document.querySelector('[data-single="party"][aria-pressed="true"]').dataset.value, 'Me and 1 other');
  assert.equal(w.document.querySelector('[data-single="holes"][aria-pressed="true"]').dataset.value, '9 holes');
  assert.equal(w.document.querySelector('[data-single="pace"][aria-pressed="true"]').dataset.value, 'Quick');
  w.close();
});

check('round-style choices stay paired and playing audience is one exclusive radio choice', () => {
  const w = app(); atStep(w, 5);
  click(w, '[data-value="Music is fine"]');
  click(w, '[data-value="Prefer no music"]');
  assert.equal(w.document.querySelector('[data-value="Music is fine"]').getAttribute('aria-pressed'), 'false');
  assert.equal(w.document.querySelector('[data-value="Prefer no music"]').getAttribute('aria-pressed'), 'true');
  const partners = app(); atStep(partners, 1);
  const disclosure = partners.document.querySelector('.partner-preferences');
  assert(disclosure && !disclosure.open);
  disclosure.open = true;
  const everyone = partners.document.querySelector('input[name=playWith][value="Everyone"]');
  const women = partners.document.querySelector('input[name=playWith][value="Women golfers"]');
  const men = partners.document.querySelector('input[name=playWith][value="Men golfers"]');
  assert(everyone.checked);
  click(partners, 'input[name=playWith][value="Women golfers"]');
  assert(women.checked && !everyone.checked && !men.checked);
  click(partners, 'input[name=playWith][value="Men golfers"]');
  assert(men.checked && !everyone.checked && !women.checked);
  click(partners, 'input[name=playWith][value="Everyone"]');
  assert(everyone.checked && !women.checked && !men.checked);
  w.close(); partners.close();
});

check('Smoking includes smoker matches and hides public rounds from golfers who avoid smoking', () => {
  const w = app(); finishSetup(w, { courses: ['East Bay Golf Course'], days: ['Friday'] });
  assert(!w.document.querySelector('[data-plan="casey"]'));
  click(w, '[data-action="edit"]');
  click(w, '[data-edit-step="5"]');
  const smoking = w.document.querySelector('[data-smoking]');
  assert.equal(w.document.querySelectorAll('[data-field="hideFrom"]').length, 2);
  assert.equal(smoking.closest('label').querySelector('b').textContent, 'Smoking');
  assert(smoking.closest('label').textContent.includes('Include golfers who smoke in matches'));
  smoking.checked = true;
  smoking.dispatchEvent(new w.Event('change', { bubbles: true }));
  assert.equal(w.document.querySelector('.visibility-settings>summary small').textContent, 'Anyone comfortable with smoking');
  assert(smoking.closest('label').textContent.includes('public rounds are visible to golfers comfortable with smoking'));
  next(w);
  click(w, '[data-view="home"]');
  assert(w.document.querySelector('[data-plan="casey"]'));
  click(w, '[data-action="create-round"]');
  click(w, '[data-action="post-round"]');
  assert(w.document.body.textContent.includes('visible to anyone comfortable with smoking'));
  click(w, '[data-action="preview-join"]');
  assert(w.document.body.textContent.includes('Alex asked to join · example'));
  assert(!w.document.body.textContent.includes('Jordan asked to join · example'));
  w.close();
});

check('Women and Men round-visibility choices use two equal columns', () => {
  const stylesheet = fs.readFileSync(path.join(dir, 'assets/homescreen.css'), 'utf8');
  assert.match(stylesheet, /\.step-5 \.visibility-settings>\.pref-chips\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
  assert.match(stylesheet, /\.visibility-settings>summary\{grid-template-columns:minmax\(0,1fr\) 18px;grid-template-rows:auto auto\}/);
});

check('turning Smoking off restores smoke-free visibility and hides smoker matches', () => {
  const w = app(); finishSetup(w, { courses: ['East Bay Golf Course'], days: ['Friday'] });
  click(w, '[data-action="edit"]');
  click(w, '[data-edit-step="5"]');
  const smoking = w.document.querySelector('[data-smoking]');
  smoking.checked = true;
  smoking.dispatchEvent(new w.Event('change', { bubbles: true }));
  smoking.checked = false;
  smoking.dispatchEvent(new w.Event('change', { bubbles: true }));
  next(w);
  assert(w.document.body.textContent.includes('Everyone'));
  click(w, '[data-view="home"]');
  assert(!w.document.querySelector('[data-plan="casey"]'));
  w.close();
});

check('self-rating can be skipped and preferences say not set', () => {
  const w = app(); finishSetup(w, { skill: null, days: [] });
  click(w, '[data-action="edit"]');
  assert(w.document.body.textContent.includes('Usual score: Not set'));
  w.close();
});

check('completed profile leads to clear example groups and capacity copy', () => {
  const w = app(); finishSetup(w, { courses: ['East Bay Golf Course'], days: ['Friday'], smoking: true });
  assert.equal(w.document.querySelector('.preferences-content h1').textContent, 'Groups for your week');
  assert(w.document.querySelector('.clubhouse-title').textContent.includes('These examples use your usual courses and times. They’re sample golfers; no real requests are sent.'));
  assert.equal(w.document.querySelector('.golf-plan-card [data-request]').textContent, 'Ask to play');
  assert(w.document.querySelector('.golf-plan-card').textContent.includes('East Bay Golf Course'));
  assert.equal(w.document.querySelector('.group-seats small').textContent, 'Room for you');
  assert(!w.document.body.textContent.includes('Need room for you'));
  const casey = w.document.querySelector('[data-plan="casey"]');
  assert.equal(casey.querySelectorAll('.group-seats > span').length, 4);
  assert(casey.querySelector('.seat-golfer img').src.endsWith('pexels-19003912.webp'));
  assert.equal(casey.querySelector('.group-seats').getAttribute('aria-label'), '1 golfer, 3 open spots');
  click(w, '[data-request="casey"]');
  click(w, '[data-reply="casey"]');
  const acceptedCasey = w.document.querySelector('[data-plan="casey"]');
  assert.equal(acceptedCasey.querySelector('.seat-you').textContent, 'S');
  assert.equal(acceptedCasey.querySelector('.group-seats').getAttribute('aria-label'), '2 golfers, 2 open spots');
  assert.equal(acceptedCasey.querySelector('.group-seats small').textContent, 'You’re in');
  w.close();
});

check('app screens show a back arrow separate from reset and return to the prior view', () => {
  const w = app(); finishSetup(w);
  const homeBack = w.document.querySelector('[data-action=app-back]');
  assert(homeBack, 'rounds screen should show a back arrow');
  assert.equal(homeBack.getAttribute('aria-label'), 'Back');
  assert(w.document.querySelector('[data-action=reset]'), 'reset remains a separate control');
  click(w, '[data-action=app-back]');
  assert.equal(w.document.querySelector('.setup-page').className, 'setup-page step-5');
  assert.equal(w.document.querySelector('[data-action=app-back]'), null);
  assert(w.document.querySelector('[data-action=back]'));

  click(w, '[data-action=back]');
  assert.equal(w.document.querySelector('.preference-sections') !== null, true);
  assert(w.document.querySelector('[data-action=app-back]'), 'preferences should show a back arrow');
  click(w, '[data-action=app-back]');
  assert.equal(w.document.querySelector('.clubhouse-title h1').textContent, 'Groups for your week');

  click(w, '[data-view=saved]');
  assert(w.document.querySelector('[data-action=app-back]'), 'saved rounds should show a back arrow');
  click(w, '[data-action=app-back]');
  assert.equal(w.document.querySelector('.clubhouse-title h1').textContent, 'Groups for your week');
  w.close();
});

check('sample rounds back arrow returns to the welcome screen', () => {
  const w = app(); click(w, '[data-action=sample]');
  click(w, '[data-action=app-back]');
  assert.equal(w.document.querySelector('.welcome-copy h1').textContent, 'There’s room for one more.');
  w.close();
});

check('two-player preference hides plans without two open spots', () => {
  const w = app(); finishSetup(w, { courses: ['Fox Hollow Golf Course'], days: ['Friday'], party: 'Me and 1 other' });
  assert(w.document.querySelector('[data-plan="jordan"]'));
  assert(!w.document.querySelector('[data-plan="alex"]'));
  w.close();
});

check('no usual days produces a useful empty state rather than invented plans', () => {
  const w = app(); finishSetup(w, { days: [] });
  assert.equal(w.document.querySelectorAll('.golf-plan-card').length, 0);
  assert(w.document.querySelector('.empty-partners').textContent.includes('Choose the days you usually play'));
  w.close();
});

check('saved plans stay available without hiding the listing', () => {
  const w = app(); click(w, '[data-action="sample"]');
  click(w, '[data-save="jordan"]');
  click(w, '[data-view="saved"]');
  assert(w.document.querySelector('[data-plan="jordan"]'));
  click(w, '[data-view="home"]');
  assert(w.document.querySelector('[data-plan="jordan"]'));
  assert(!w.document.querySelector('[data-pass]'));
  w.close();
});

check('a mutual yes links to the selected course homepage', () => {
  const w = app();
  finishSetup(w, { courses: ['Sleepy Ridge Golf Course'], days: ['Saturday'], party: 'Me and 1 other' });
  click(w, '[data-request="jordan"]');
  assert.equal(w.document.querySelector('[data-request="jordan"]').textContent, 'Request sent');
  assert(w.document.body.textContent.includes('Waiting for their answer'));
  assert(!w.document.querySelector('.booking-next p'), 'waiting state should not show the removed explanatory copy');
  assert([...w.__timers.values()].some(timer => timer.delay === 15000));
  assert(!w.document.querySelector('.booking-next a'));
  click(w, '[data-reply="jordan"]');
  assert(![...w.__timers.values()].some(timer => timer.delay === 15000));
  const booking = w.document.querySelector('.booking-next a');
  assert(booking);
  assert.equal(booking.href, 'https://www.sleepyridgegolf.com/');
  assert.equal(booking.textContent.trim(), 'Visit course website');
  assert(w.document.querySelector('.booking-next').textContent.includes('Visit the course website for details.'));
  assert(w.document.querySelector('.booking-summary').textContent.includes('Sleepy Ridge Golf Course'));
  assert(w.document.querySelector('.booking-summary').textContent.includes('Saturday'));
  w.close();
});

check('East Bay links to Provo’s official homepage instead of calling the course', () => {
  const w = app();
  finishSetup(w, { courses: ['East Bay Golf Course'], days: ['Saturday'], smoking: true });
  click(w, '[data-request="casey"]');
  click(w, '[data-reply="casey"]');
  const link = w.document.querySelector('.booking-next a');
  assert.equal(link.href, 'https://www.provo.gov/');
  assert.equal(link.textContent.trim(), 'Visit course website');
  assert(!link.href.startsWith('tel:'));
  w.close();
});

check('asking to play simulates the request and opens the launch email signup', () => {
  const w = app();
  finishSetup(w, { courses: ['East Bay Golf Course'], days: ['Friday'], smoking: true });
  const gate = w.document.createElement('dialog');
  gate.id = 'store-gate';
  gate.innerHTML = '<input id="signup-source">';
  w.document.body.append(gate);
  w.HTMLDialogElement.prototype.showModal = function() { this.setAttribute('open', ''); };
  w.ROUNDFOLK_CONFIG = {};
  w.eval(fs.readFileSync(path.join(dir, 'site.js'), 'utf8'));
  click(w, '[data-request="casey"]');
  assert.equal(w.document.querySelector('[data-request="casey"]').textContent, 'Request sent');
  assert(w.document.body.textContent.includes('Waiting for their answer'));
  assert(!w.document.querySelector('.booking-next p'), 'waiting state should not show the removed explanatory copy');
  assert.equal(gate.open, true);
  assert.equal(w.document.querySelector('#signup-source').value, 'interactive_preview_get_app');
  w.close();
});

check('example request is accepted after 15 seconds with a short celebration', () => {
  const w = app();
  finishSetup(w, { courses: ['East Bay Golf Course'], days: ['Friday'], smoking: true });
  click(w, '[data-request="casey"]');
  const pending = [...w.__timers.entries()].find(([, timer]) => timer.delay === 15000);
  assert(pending);
  w.__timers.delete(pending[0]);
  pending[1].fn();
  const card = w.document.querySelector('[data-plan="casey"]');
  assert(card.textContent.includes('Both agreed to play · example'));
  assert(card.querySelector('.seat-you'));
  assert(card.querySelector('.acceptance-confetti'));
  w.close();
});

check('every public or municipal course links to a website homepage', () => {
  const w = app(), courses = w.FOURTH_COURSES.filter(course => course.access !== 'private');
  assert.equal(courses.length, 94);
  for (const course of courses) {
    const url = w.FOURTH_BOOKING_LINKS[course.name]?.url;
    assert(url && url.startsWith('https://'), `${course.name} needs a website homepage`);
    const destination = new URL(url);
    assert.equal(destination.pathname, '/', `${course.name} link should go to the homepage`);
    assert.equal(destination.search, '', `${course.name} homepage should not have a booking query`);
    assert.equal(destination.hash, '', `${course.name} homepage should not have a booking fragment`);
    assert(!/(foreupsoftware|chronogolf|membersports|golfrev|teeitup|tenfore|quick18|golfscape|golfpay|agilysys)/i.test(destination.hostname), `${course.name} should link to its own or operator website`);
  }
  assert(!w.FOURTH_COURSES.some(course => course.access === 'private' && w.document.querySelector(`[data-course="${course.name}"]`)));
  w.close();
});

check('specific round planning is separate from usual weekly availability', () => {
  const w = app(); finishSetup(w, { days: ['Saturday'] });
  click(w, '[data-action="create-round"]');
  assert(w.document.querySelector('.round-builder'));
  assert.equal(w.document.querySelector('.round-builder h1').textContent, 'Plan a specific round');
  assert(w.document.body.textContent.includes('Your usual playing schedule stays the same.'));
  assert(w.document.querySelector('[data-round-field="date"]'));
  assert(w.document.querySelector('[data-round-field="course"]'));
  assert(w.document.querySelector('[data-round-field="start"]'));
  w.close();
});

check('course booking catalog has no duplicate IDs or private course rows', () => {
  const w = app(); atStep(w, 2);
  const ids = [...w.document.querySelectorAll('[id]')].map(element => element.id);
  assert.equal(new Set(ids).size, ids.length);
  assert(![...w.document.querySelectorAll('[data-course]')].some(row => row.textContent.toLowerCase().includes('private')));
  w.close();
});

check('setup progress matches six screens and the app keeps single interactive views', () => {
  const w = app(); atStep(w, 0);
  assert.equal(w.document.querySelector('.preferences-header>span').textContent, '1 of 6');
  assert.equal(w.document.querySelectorAll('.preferences-content').length, 1);
  next(w);
  assert.equal(w.document.querySelector('.preferences-header>span').textContent, '2 of 6');
  w.close();
});

check('players see their date of birth and last name privately, and can hide their age from the profile', () => {
  const w = app(); finishSetup(w, { name: 'Sam Rivera', stayOnGolfers: true });
  assert(/Maya<\/h2>.*?· \d\d ·/s.test(w.document.querySelector('[data-golfer="g-maya"]').outerHTML), 'example golfers show an age');
  click(w, '[data-action="edit"]');
  assert(w.document.querySelector('.your-profile b').textContent === 'Sam' && !w.document.body.textContent.includes('Rivera'), 'last name is stored but never displayed');
  assert(w.document.querySelector('.profile-age-toggle input').disabled, 'age toggle waits for a date of birth');
  click(w, '[data-edit-step="0"]');
  assert.equal(w.document.querySelector('[data-input="lastName"]').value, 'Rivera', 'last name split into its own field');
  input(w, '[data-input="birthday"]', '2000-01-01');
  next(w);
  const age = new Date().getFullYear() - 2000;
  assert(w.document.body.textContent.includes('Born Jan 1, 2000 (age ' + age + ')'), 'player sees their own date of birth in About you');
  const box = w.document.querySelector('.profile-age-toggle input');
  assert(box.checked && !box.disabled);
  box.checked = false;
  box.dispatchEvent(new w.Event('change', { bubbles: true }));
  assert(w.document.querySelector('.profile-age-toggle').textContent.includes('hidden'), 'profile toggle updates right away');
  assert.equal(w.document.querySelector('.profile-age-toggle input').checked, false);
  w.close();
});

check('handicap helper estimates from recent scores and fills the handicap', () => {
  const w = app(); atStep(w, 0);
  w.document.querySelector('.handicap-helper').open = true;
  input(w, '[data-hcp="scores"]', '95');
  click(w, '[data-hcp-calc]');
  assert(w.document.querySelector('.handicap-result').textContent.includes('at least 3'), 'asks for more scores');
  // 6 rounds, rating 70, slope 113: best 2 differentials are 20 and 22, average 21, minus 1 adjustment = 20
  input(w, '[data-hcp="scores"]', '95, 90, 92, 101, 98, 99');
  input(w, '[data-hcp="rating"]', '70');
  input(w, '[data-hcp="slope"]', '113');
  click(w, '[data-hcp-calc]');
  assert(w.document.querySelector('.handicap-result').textContent.includes('About 20'), w.document.querySelector('.handicap-result').textContent);
  click(w, '[data-hcp-use]');
  assert.equal(w.document.querySelector('[data-input="handicap"]').value, '20');
  next(w);
  assert.equal(w.document.querySelector('.preferences-header>span').textContent, '2 of 6', 'setup continues with the estimated handicap');
  w.close();
});

check('setup ends on example golfer profiles that fit and can be connected with', () => {
  const w = app(); finishSetup(w, { courses: ['East Bay Golf Course'], days: ['Saturday'], stayOnGolfers: true });
  assert.equal(w.document.querySelector('.clubhouse-title h1').textContent, 'Golfers for you');
  const first = w.document.querySelector('.golfer-card');
  assert.equal(first.dataset.golfer, 'rosanna', 'Rosanna is always the first suggested golfer');
  assert(first.textContent.includes('Rosanna') && !first.textContent.includes('Example') && !/· \d\d ·/.test(first.textContent) && first.textContent.includes('Real golfer'));
  assert(!first.querySelector('[data-msg-start]') && first.textContent.includes('Messaging isn’t available right now'), 'without the database, no dead Message button');
  let cards = [...w.document.querySelectorAll('.golfer-card:not(.is-real)')];
  assert(cards.length >= 4, 'shows several example golfers');
  assert(!w.document.querySelector('[data-golfer="g-marcus"]'), 'golfers who smoke are hidden unless smoking is allowed');
  click(w, '[data-action="edit"]');
  click(w, '[data-edit-step="1"]');
  w.document.querySelector('.partner-preferences').open = true;
  click(w, 'input[name=playWith][value="Women golfers"]');
  next(w); // done editing, back to Preferences
  click(w, '[data-view="golfers"]');
  cards = [...w.document.querySelectorAll('.golfer-card:not(.is-real)')];
  assert.equal(w.document.querySelector('.golfer-card').dataset.golfer, 'rosanna', 'Rosanna still shows when filtering to women');
  assert(cards.length >= 2 && cards.every(card => ['g-maya', 'g-sofia', 'g-priya'].includes(card.dataset.golfer)), 'only women golfers when the player chose women');
  assert(cards[0].textContent.includes('Plays East Bay Golf Course'), 'shows shared course');
  assert(w.document.querySelector('[data-golfer="g-maya"]').textContent.includes('Free Saturday'), 'shows shared day');
  assert.equal(w.document.querySelector('button[data-view="golfers"]').getAttribute('aria-current'), 'page');
  click(w, '[data-connect="g-maya"]');
  assert(w.document.querySelector('[data-golfer="g-maya"] .golfer-pending').textContent.includes('Request sent'));
  for (const [id, t] of [...w.__timers]) if (t.delay === 4000) { w.__timers.delete(id); t.fn(); }
  assert(w.document.querySelector('[data-golfer="g-maya"] .golfer-connected').textContent.includes('You and Maya are connected'));
  click(w, '[data-golfer="g-maya"] [data-action="create-round"]');
  assert(w.document.querySelector('.round-builder'), 'connected golfer leads to planning a round');
  w.close();
});


check('competition is pick-any so golfers can be both casual and competitive, and betting is a choice', () => {
  const w = app(); atStep(w, 5);
  click(w, '[data-value="Friendly competition"]');
  click(w, '[data-value="Just for fun"]');
  assert.equal(w.document.querySelector('[data-value="Friendly competition"]').getAttribute('aria-pressed'), 'true', 'both stay selected');
  assert.equal(w.document.querySelector('[data-value="Just for fun"]').getAttribute('aria-pressed'), 'true');
  click(w, '[data-value="Small side bets"]');
  click(w, '[data-value="No betting"]');
  assert.equal(w.document.querySelector('[data-value="Small side bets"]').getAttribute('aria-pressed'), 'false', 'betting is either/or');
  assert.equal(w.document.querySelector('[data-value="No betting"]').getAttribute('aria-pressed'), 'true');
  assert(w.document.body.textContent.includes('Pick one or both'));
  w.close();
});

check('golfers can say they are a professional, and it shows in their preferences', () => {
  const w = app(); atStep(w, 0);
  const box = w.document.querySelector('[data-pro]');
  assert(box && !box.checked);
  box.checked = true;
  box.dispatchEvent(new w.Event('change', { bubbles: true }));
  finishSetupFrom(w);
  click(w, '[data-action="edit"]');
  assert(w.document.querySelector('[data-edit-step="0"]').textContent.includes('Professional golfer'));
  w.close();
});

check('open games: anyone can join an example game and leave it again', () => {
  const w = app(); finishSetup(w, { courses: ['East Bay Golf Course'], stayOnGolfers: true });
  click(w, 'button[data-view="games"]');
  assert.equal(w.document.querySelector('.clubhouse-title h1').textContent, 'Open games');
  assert.equal(w.document.querySelector('button[data-view="games"]').getAttribute('aria-current'), 'page');
  const card = () => w.document.querySelector('[data-game-card="ex-maya"]');
  assert(card().textContent.includes('3 open') && card().textContent.includes('No approval') === false);
  click(w, '[data-game-card="ex-maya"] [data-game="join"]');
  assert(card().textContent.includes('You’re in') && card().textContent.includes('2 open') && card().textContent.includes('Sam'));
  click(w, '[data-game-card="ex-maya"] [data-game="leave"]');
  assert(card().querySelector('[data-game="join"]'), 'left the game');
  assert(w.document.querySelector('[data-game-card="ex-ben"]').textContent.includes('Small side bets'), 'betting games are labelled');
  w.close();
});

check('host a game form needs a course, date and time', () => {
  const w = app(); finishSetup(w, { courses: ['East Bay Golf Course'], days: ['Saturday'], stayOnGolfers: true });
  click(w, 'button[data-view="games"]');
  click(w, '[data-game="host"]');
  assert.equal(w.document.querySelector('.setup-page h1').textContent, 'Host a game');
  assert.equal(w.document.querySelector('[data-host-field="course"]').value, 'East Bay Golf Course', 'starts on your course');
  click(w, '[data-host-pick="styles"][data-value="Just for fun"]');
  click(w, '[data-host-pick="styles"][data-value="Friendly competition"]');
  assert.equal(w.document.querySelectorAll('[data-host-pick="styles"][aria-pressed="true"]').length, 2, 'game type is pick-any');
  w.close();
});


check('players who are not sure can work out their score range from scores or by describing their game', () => {
  const w = app(); atStep(w, 1);
  assert(w.document.querySelector('.score-finder summary').textContent.includes('Not sure?'));
  input(w, '[data-range="scores"]', '72, 74, 76');
  click(w, '[data-range-calc="scores"]');
  assert(w.document.querySelector('.range-result').textContent.includes('70–75'), w.document.querySelector('.range-result').textContent);
  click(w, '[data-range-use]');
  assert.equal(w.document.querySelector('[data-skill="7"]').getAttribute('aria-pressed'), 'true', 'the estimate selects the range');
  click(w, '[data-range-calc="quiz"]');
  assert(w.document.querySelector('.range-result').textContent.includes('at least 3'), 'needs a few answers');
  for (let i = 0; i < 5; i++) w.document.querySelectorAll(`input[name="score-quiz-${i}"]`)[4].checked = true;
  click(w, '[data-range-calc="quiz"]');
  assert(w.document.querySelector('.range-result').textContent.includes('65–70'), 'the strongest answers reach 65–70');
  for (let i = 0; i < 5; i++) w.document.querySelectorAll(`input[name="score-quiz-${i}"]`)[2].checked = true;
  click(w, '[data-range-calc="quiz"]');
  assert(w.document.querySelector('.range-result').textContent.includes('90–99'), w.document.querySelector('.range-result').textContent);
  w.close();
});

// A stand-in for Supabase: one signed-in player, a saved profile, and the featured_golfers row.
function fakeSupabase(db) {
  const from = table => {
    const q = { op: 'select', filters: {} };
    const result = () => {
      if (q.op === 'update') { db.updates.push({ table, row: q.row, filters: q.filters }); if (table === 'featured_golfers') db.card = q.row.card; return { error: null }; }
      if (table === 'profiles') return { data: { data: db.profile }, error: null };
      if (table === 'featured_golfers') return { data: { user_id: db.owner, card: db.card }, error: null };
      if (q.op === 'delete') { (db.deletes ||= []).push({ table, filters: q.filters }); return { error: null }; }
      if (table === 'messages') return { data: db.messages || [], error: null };
      if (table === 'games') return { data: db.games || [], error: null };
      return { data: [], error: null };
    };
    const api = {
      select() { return api; }, eq(k, v) { q.filters[k] = v; return api; }, gte() { return api; }, order() { return api; }, limit() { return api; },
      delete() { q.op = 'delete'; return api; },
      update(row) { q.op = 'update'; q.row = row; return api; },
      upsert(row) { db.profile = row.data; return Promise.resolve({ error: null }); },
      insert(row) { (db.inserts ||= []).push({ table, row }); return Promise.resolve({ error: null }); },
      maybeSingle() { return Promise.resolve(result()); },
      then(ok, fail) { return Promise.resolve(result()).then(ok, fail); },
    };
    return api;
  };
  const rpc = (name, args) => { (db.rpcs ||= []).push({ name, args }); return Promise.resolve({ data: (db.rpcData || {})[name] || null, error: null }); };
  return { createClient: () => ({ from, rpc, auth: {
    onAuthStateChange(fn) { db.auth = fn; },
    signOut() { db.signedOut = true; db.auth('SIGNED_OUT', null); return Promise.resolve({ error: null }); },
    updateUser(change) { db.newPassword = change.password; return Promise.resolve({ data: {}, error: null }); },
  } }) };
}

function signedInApp(db) {
  return app(false, undefined, w => {
    w.ROUNDFOLK_CONFIG = { supabaseUrl: 'https://fake.test', supabaseKey: 'fake' };
    w.supabase = fakeSupabase(db);
  });
}

async function settle(w) {
  for (let round = 0; round < 20; round++) {
    for (const [id, timer] of [...w.__timers]) if (timer.delay <= 600) { w.__timers.delete(id); timer.fn(); }
    await new Promise(resolve => setImmediate(resolve));
  }
}

async function asyncCheck(name, fn) { await fn(); passed++; console.log(`PASS ${name}`); }

(async () => {
  const profile = { name: 'Rosanna Example', city: 'Lehi', birthday: '1990-01-15', showAge: true, skill: 3, courses: ['Sleepy Ridge Golf Course'], days: ['Saturday'], dayTimes: { Saturday: 9 }, pace: 'Steady', bio: 'Saturday golfer.', complete: true };

  await asyncCheck("Rosanna's card is built from her live profile and updates when she hides her age", async () => {
    const db = { owner: 'rosanna-user', card: null, profile: structuredClone(profile), updates: [] };
    const w = signedInApp(db);
    db.auth('INITIAL_SESSION', { user: { id: 'rosanna-user', email: 'r@example.test' } });
    await settle(w);
    const age = new Date().getFullYear() - 1990 - (new Date() < new Date(new Date().getFullYear(), 0, 15) ? 1 : 0);
    let card = w.document.querySelector('[data-golfer="rosanna"]');
    assert(card, 'owner sees her card');
    assert(card.textContent.includes('Lehi · ' + age) && card.textContent.includes('Saturday golfer.') && !card.textContent.includes('Example'), card.textContent);
    assert.equal(db.card.age, age, 'age published for other players');
    assert(!JSON.stringify(db.card).includes('1990'), 'birthday is never published');
    click(w, '[data-action="edit"]');
    click(w, '[data-edit-step="0"]');
    const box = w.document.querySelector('[data-show-age]');
    box.checked = false;
    box.dispatchEvent(new w.Event('change', { bubbles: true }));
    input(w, '[data-input="city"]', 'Provo');
    next(w);
    await settle(w);
    assert.equal(db.card.age, null, 'age removed from the published card');
    assert.equal(db.card.city, 'Provo', 'city change published');
    click(w, '[data-view="golfers"]');
    card = w.document.querySelector('[data-golfer="rosanna"]');
    assert(card.textContent.includes('Provo') && !card.textContent.includes(' ' + age + ' '), card.textContent);
    w.close();
  });

  await asyncCheck("other players see Rosanna's published card, not hardcoded details", async () => {
    const db = { owner: 'rosanna-user', card: { name: 'Rosanna', first: 'Rosanna', city: 'Provo', age: null, skill: 3, days: ['Saturday'], when: 'Saturday 9 AM', pace: 'Steady', courses: ['Sleepy Ridge Golf Course'], vibes: [], bio: 'Saturday golfer.' }, profile: { ...structuredClone(profile), name: 'Sam', birthday: '' }, updates: [] };
    const w = signedInApp(db);
    db.auth('INITIAL_SESSION', { user: { id: 'sam-user', email: 's@example.test' } });
    await settle(w);
    const card = w.document.querySelector('[data-golfer="rosanna"]');
    assert(card.textContent.includes('Provo') && card.textContent.includes('Saturday golfer.') && !/· \d\d ·/.test(card.textContent), card.textContent);
    assert(!db.updates.some(u => u.table === 'featured_golfers'), 'other players cannot change her card');
    w.close();
  });


  await asyncCheck('players can message Rosanna, and Enter on the phone keyboard sends', async () => {
    const db = { owner: 'rosanna-user', card: { name: 'Rosanna', first: 'Rosanna', city: 'Orem', age: null, skill: 3, days: [], when: '', pace: '', courses: [], vibes: [], bio: '' }, profile: { ...structuredClone(profile), name: 'Andrew', birthday: '' }, updates: [] };
    const w = signedInApp(db);
    db.auth('INITIAL_SESSION', { user: { id: 'andrew-user', email: 'a@example.test' } });
    await settle(w);
    click(w, '[data-golfer="rosanna"] [data-msg-start]');
    await settle(w);
    const box = w.document.querySelector('[data-msg-input]');
    assert.equal(box.getAttribute('enterkeyhint'), 'send');
    box.value = 'hello';
    box.dispatchEvent(new w.Event('input', { bubbles: true }));
    w.HTMLFormElement.prototype.requestSubmit ||= function () { this.dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true })); };
    box.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    await settle(w);
    const sent = (db.inserts || []).find(i => i.table === 'messages');
    assert(sent, 'Enter sent the message');
    assert.deepEqual({ golfer: sent.row.golfer, player: sent.row.player, body: sent.row.body, name: sent.row.player_name }, { golfer: 'rosanna', player: 'andrew-user', body: 'hello', name: 'Andrew' });
    w.close();
  });

  await asyncCheck('Rosanna sees how many players are waiting for a reply on the Messages tab', async () => {
    const db = { owner: 'rosanna-user', card: null, profile: structuredClone(profile), updates: [], messages: [
      { player: 'p1', player_name: 'Andrew', sender: 'p1', body: 'hello', created_at: '2026-12-01T10:00:00Z' },
      { player: 'p2', player_name: 'Alex', sender: 'rosanna-user', body: 'see you Saturday', created_at: '2026-12-01T09:00:00Z' },
    ] };
    const w = signedInApp(db);
    db.auth('INITIAL_SESSION', { user: { id: 'rosanna-user', email: 'r@example.test' } });
    await settle(w);
    const badge = w.document.querySelector('[data-msg-open] .nav-badge');
    assert(badge && badge.textContent === '1', 'one player is waiting on her');
    w.close();
  });

  await asyncCheck('signed-in players can join a real game and host their own', async () => {
    const db = { owner: 'rosanna-user', card: null, profile: { ...structuredClone(profile), name: 'Sam', courses: ['East Bay Golf Course'] }, updates: [], games: [
      { id: 'g1', host: 'alex-user', host_name: 'Alex', course: 'East Bay Golf Course', play_date: '2099-06-01', start_time: '08:00', holes: '18 holes', spots: 2, styles: ['Friendly competition', 'Just for fun'], note: 'Walking', game_players: [] },
    ] };
    const w = signedInApp(db);
    db.auth('INITIAL_SESSION', { user: { id: 'sam-user', email: 's@example.test' } });
    await settle(w);
    click(w, 'button[data-view="games"]');
    await settle(w);
    const card = w.document.querySelector('[data-game-card="g1"]');
    assert(card && card.textContent.includes('Real game') && card.textContent.includes('Hosted by Alex'));
    click(w, '[data-game-card="g1"] [data-game="join"]');
    await settle(w);
    assert.equal(JSON.stringify(db.rpcs.find(r => r.name === 'join_game').args), JSON.stringify({ p_game: 'g1', p_name: 'Sam' }));
    click(w, '[data-game="host"]');
    input(w, '[data-host-field="play_date"]', '2099-07-04');
    click(w, '[data-game="post"]');
    await settle(w);
    const posted = db.inserts.find(i => i.table === 'games');
    assert(posted && posted.row.course === 'East Bay Golf Course' && posted.row.play_date === '2099-07-04' && posted.row.host_name === 'Sam' && posted.row.spots === 3);
    assert.equal(w.document.querySelector('.clubhouse-title h1').textContent, 'Open games', 'back on the list after posting');
    w.close();
  });


  await asyncCheck('tapping the Send button sends, for players and for Rosanna', async () => {
    for (const [who, me] of [['player', 'andrew-user'], ['owner', 'rosanna-user']]) {
      const db = { owner: 'rosanna-user', card: null, profile: { ...structuredClone(profile), name: who === 'owner' ? 'Rosanna' : 'Andrew' }, updates: [], messages: [{ player: 'andrew-user', player_name: 'Andrew', sender: 'andrew-user', body: 'hi', created_at: '2026-12-01T10:00:00Z' }] };
      const w = signedInApp(db);
      db.auth('INITIAL_SESSION', { user: { id: me, email: 'x@example.test' } });
      await settle(w);
      if (who === 'owner') { click(w, '[data-msg-open]'); await settle(w); click(w, '[data-msg-thread="andrew-user"]'); }
      else click(w, '[data-golfer="rosanna"] [data-msg-start]');
      await settle(w);
      w.document.querySelector('[data-msg-input]').value = 'tapped send';
      const form = w.document.querySelector('[data-msg-form]'), button = form.querySelector('[type=submit]');
      button.click();
      assert(button.isConnected, `${who}: the Send button is still on the page when the form submits`);
      await settle(w);
      const sent = (db.inserts || []).find(i => i.table === 'messages');
      assert(sent && sent.row.body === 'tapped send' && sent.row.player === 'andrew-user', `${who}: tapping Send sent the message`);
      w.close();
    }
  });


  await asyncCheck("Rosanna can view a player's golf profile from the chat, without private details", async () => {
    const db = { owner: 'rosanna-user', card: null, profile: structuredClone(profile), updates: [],
      messages: [{ player: 'andrew-user', player_name: 'Andrew', sender: 'andrew-user', body: 'hello', created_at: '2026-12-01T10:00:00Z' }],
      rpcData: { player_cards: [{ player: 'andrew-user', card: { name: 'Andrew', city: 'Provo', age: 31, pro: true, skill: 5, handicap: '9', days: ['Saturday'], dayTimes: { Saturday: 7.5 }, courses: ['East Bay Golf Course'], party: 'Just me', holes: '18 holes', pace: 'Quick', vibes: ['Friendly competition', 'Just for fun'], bio: 'I shoot in the 80s.' } }] } };
    const w = signedInApp(db);
    db.auth('INITIAL_SESSION', { user: { id: 'rosanna-user', email: 'r@example.test' } });
    await settle(w);
    click(w, '[data-msg-open]'); await settle(w);
    click(w, '[data-msg-thread="andrew-user"]'); await settle(w);
    const panel = w.document.querySelector('.player-profile');
    assert(panel && panel.querySelector('summary').textContent.includes('View Andrew’s golf profile'));
    const text = panel.textContent;
    for (const want of ['Professional golfer', 'Provo', '31', '80–89', 'Handicap', '9', 'Saturday', 'East Bay Golf Course', 'Quick', 'Friendly competition, Just for fun', 'I shoot in the 80s.']) assert(text.includes(want), `profile shows ${want}: ${text}`);
    assert(db.rpcs.some(r => r.name === 'player_cards' && r.args.p_golfer === 'rosanna'));
    w.close();
  });

  await asyncCheck("players don't see a profile panel in their chat, and are told what Rosanna sees", async () => {
    const db = { owner: 'rosanna-user', card: null, profile: { ...structuredClone(profile), name: 'Andrew' }, updates: [] };
    const w = signedInApp(db);
    db.auth('INITIAL_SESSION', { user: { id: 'andrew-user', email: 'a@example.test' } });
    await settle(w);
    const consent = w.document.querySelector('[data-golfer="rosanna"] .golfer-consent').textContent;
    assert(consent.includes('your golf profile') && consent.includes('Never your last name, email or date of birth'), consent);
    click(w, '[data-golfer="rosanna"] [data-msg-start]'); await settle(w);
    assert(!w.document.querySelector('.player-profile'));
    assert(!(db.rpcs || []).some(r => r.name === 'player_cards'), 'players never ask for profiles');
    w.close();
  });

  await asyncCheck('signing up needs an email and password, with no way to skip it', async () => {
    const db = { owner: 'rosanna-user', card: null, profile: null, updates: [] };
    const w = signedInApp(db);
    db.auth('INITIAL_SESSION', null);
    await settle(w);
    click(w, '[data-auth-open="login"]');
    const page = w.document.querySelector('.auth-page');
    assert(page.querySelector('input[type=email]') && page.querySelector('input[type=password]'), 'email and password fields');
    assert(!w.document.querySelector('[data-auth="later"]'), 'no Not now link');
    assert(!page.textContent.includes('Not now'));
    w.close();
  });

  await asyncCheck('signed-in players can log out from the top bar', async () => {
    const db = { owner: 'rosanna-user', card: null, profile: { ...structuredClone(profile), name: 'Sam', birthday: '' }, updates: [] };
    const w = signedInApp(db);
    w.confirm = () => true;
    db.auth('INITIAL_SESSION', { user: { id: 'sam-user', email: 's@example.test' } });
    await settle(w);
    const button = w.document.querySelector('.preferences-header [data-logout]');
    assert(button && button.textContent === 'Log out', 'Log out in the top bar');
    button.click(); await settle(w);
    assert(db.signedOut, 'signed out of Supabase');
    assert.equal(w.document.getElementById('preferences-app').dataset.view, 'welcome');
    assert(!w.document.querySelector('[data-logout]'), 'no Log out once signed out');
    w.close();
  });

  await asyncCheck('signed-in players can set or change their password from Preferences', async () => {
    const db = { owner: 'rosanna-user', card: null, profile: { ...structuredClone(profile), name: 'Sam', birthday: '' }, updates: [] };
    const w = signedInApp(db);
    db.auth('INITIAL_SESSION', { user: { id: 'sam-user', email: 's@example.test' } });
    await settle(w);
    click(w, '[data-action="edit"]');
    click(w, '[data-auth-open="reset"]');
    assert(w.document.querySelector('[data-auth="later"]').textContent === 'Cancel', 'can cancel');
    const form = w.document.querySelector('[data-auth-form]');
    form.querySelector('[name=password]').value = 'new-password-1';
    form.dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true }));
    await settle(w);
    assert.equal(db.newPassword, 'new-password-1');
    assert.equal(w.document.getElementById('preferences-app').dataset.view, 'preferences', 'back on Preferences');
    w.close();
  });

  await asyncCheck('profiles show the days people play, never their times', async () => {
    const db = { owner: 'rosanna-user', card: null, profile: structuredClone(profile), updates: [] };
    const w = signedInApp(db);
    db.auth('INITIAL_SESSION', { user: { id: 'rosanna-user', email: 'r@example.test' } });
    await settle(w);
    assert.equal(db.card.when, 'Saturday', 'published card has days only');
    const cards = w.document.querySelectorAll('.golfer-card');
    assert(cards.length > 1, 'checked ' + cards.length + ' cards');
    for (const card of cards) {
      const facts = card.querySelector('.golfer-facts')?.textContent || card.textContent;
      assert(!/\d(:\d\d)? ?(AM|PM)|mornings|evenings|afternoons/i.test(facts), 'no times on a card: ' + facts);
    }
    w.close();
  });

  console.log(`${passed} homescreen checks passed`);
})().catch(error => { console.error(error); process.exitCode = 1; });
