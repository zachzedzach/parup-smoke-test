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
  assert.equal(photoLibrary.length, 30);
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

check('homepage presents app actions before asking for an email', () => {
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  const heroStores = html.indexOf('class="hero-store-links"');
  const preview = html.indexOf('id="try-round"');
  assert(heroStores >= 0 && heroStores < preview);
  assert(!html.includes('id="hero-signup-form"'));
  assert(!html.includes('Want the first invite?'));
  assert.equal((html.match(/type="email"/g) || []).length, 1);
  assert(html.includes('The Fourth Club is getting ready for the course.'));
});

check('store badge opens the disclosed launch signup form', () => {
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  const w = new JSDOM(html, { runScripts: 'outside-only', url: 'https://example.test/' }).window;
  w.ROUNDFOLK_CONFIG = { signupEndpoint: 'https://script.google.com/macros/s/test/exec', supabaseUrl: 'https://project.supabase.test/', supabaseKey: 'sb_publishable_test' };
  const supabaseSaves = [];
  w.fetch = (url, init) => { supabaseSaves.push({ url, init }); return Promise.resolve({ ok: true }); };
  let metaLeadCount = 0;
  w.FOURTH_CLUB_TRACK_SIGNUP = () => { metaLeadCount++; };
  w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  w.IntersectionObserver = class { observe() {} };
  w.setInterval = () => 1;
  w.eval(fs.readFileSync(path.join(dir, 'site.js'), 'utf8'));
  const dialog = w.document.querySelector('#signup-form');
  assert.equal(dialog.action, w.ROUNDFOLK_CONFIG.signupEndpoint);
  w.document.querySelector('#store-gate').showModal = function () { this.open = true; };
  w.document.querySelector('[data-store-platform="app_store"]').click();
  assert.equal(w.document.querySelector('#store-gate').open, true);
  assert.equal(dialog.querySelector('[name="source"]').value, 'store_badge_clicked_app_store');
  dialog.querySelector('[type="email"]').value = ' Golfer@Example.test ';
  dialog.dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true }));
  assert.equal(supabaseSaves.length, 1, 'launch signup is also saved to Supabase');
  assert.equal(supabaseSaves[0].url, 'https://project.supabase.test/rest/v1/website_signups');
  assert.equal(supabaseSaves[0].init.headers.apikey, 'sb_publishable_test');
  assert.deepEqual(JSON.parse(supabaseSaves[0].init.body), { email: 'golfer@example.test', source: 'store_badge_clicked_app_store' });
  assert.equal(dialog.querySelector('[type="submit"]').disabled, true);
  assert.equal(dialog.querySelector('.form-status').textContent, 'Sending your signup…');
  const responseToken = dialog.querySelector('[name="response_token"]').value;
  w.dispatchEvent(new w.MessageEvent('message', {
    source: w.document.createElement('iframe').contentWindow,
    origin: 'https://script.google.com',
    data: { type: 'roundfolk-signup', status: 'success', responseToken: 'wrong-token' },
  }));
  assert.equal(dialog.querySelector('.form-status').textContent, 'Sending your signup…');
  const response = new w.MessageEvent('message', {
    source: w.document.querySelector('#signup-response').contentWindow,
    origin: 'https://randomized-script.googleusercontent.com',
    data: { type: 'roundfolk-signup', status: 'success', responseToken },
  });
  w.dispatchEvent(response);
  assert.equal(dialog.querySelector('[type="submit"]').disabled, false);
  assert(dialog.querySelector('.form-status').textContent.includes('You’re on the list'));
  assert.equal(metaLeadCount, 1, 'confirmed launch signup fires one Meta Lead event');
  w.dispatchEvent(new w.MessageEvent('message', { source: w.document.querySelector('#signup-response').contentWindow, origin: 'https://script.google.com', data: { type: 'roundfolk-signup', status: 'duplicate', responseToken } }));
  assert.equal(metaLeadCount, 1, 'duplicate signup does not fire a conversion event');
  assert.match(fs.readFileSync(path.join(dir, 'site.js'), 'utf8'), /host\.endsWith\('-script\.googleusercontent\.com'\)/);
  w.close();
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
  assert.equal(choices.length, 7);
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
  assert.equal(w.document.querySelectorAll('[data-playing-level]').length, 7);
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
  const northY = Number(w.document.querySelector('#course-map-band').getAttribute('y'));
  assert.equal(w.document.querySelector('#course-map-area').textContent, rows[1].dataset.county + ' County');
  assert.equal(w.document.querySelectorAll('.course-locator .is-visible').length, 3);
  scroll((rows.length - 3) * 60);
  const southY = Number(w.document.querySelector('#course-map-band').getAttribute('y'));
  assert.equal(w.document.querySelector('#course-map-area').textContent, 'Washington County');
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
  w.close();
});

check('self-rating can be skipped and preferences say not set', () => {
  const w = app(); finishSetup(w, { skill: null, days: [] });
  click(w, '[data-action="edit"]');
  assert(w.document.body.textContent.includes('Usual score: Not set'));
  w.close();
});

check('app screens show a back arrow separate from reset and return to the prior view', () => {
  const w = app(); finishSetup(w);
  const homeBack = w.document.querySelector('[data-action=app-back]');
  assert(homeBack, 'golfers screen should show a back arrow');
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
  assert.equal(w.document.querySelector('.clubhouse-title h1').textContent, 'Golfers for you');

  click(w, '[data-view=saved]');
  assert(w.document.querySelector('[data-action=app-back]'), 'saved rounds should show a back arrow');
  click(w, '[data-action=app-back]');
  assert.equal(w.document.querySelector('.clubhouse-title h1').textContent, 'Golfers for you');
  w.close();
});

check('the tab bar has Games and no Rounds tab', () => {
  const w = app(); finishSetup(w);
  const tabs = [...w.document.querySelectorAll('.preferences-tabs button')].map(b => b.textContent.trim());
  assert(tabs.includes('Games'));
  assert(!tabs.includes('Rounds'));
  assert.equal(w.document.querySelector('[data-view="home"]'), null);
  w.close();
});

check('sample rounds back arrow returns to the welcome screen', () => {
  const w = app(); click(w, '[data-action=sample]');
  click(w, '[data-action=app-back]');
  assert.equal(w.document.querySelector('.welcome-copy h1').textContent, 'There’s room for one more.');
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
  assert(first.textContent.includes('Rosanna') && !first.textContent.includes('Murray') && !/· \d\d ·/.test(first.textContent) && first.textContent.includes('Real golfer'));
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
  click(w, '[data-golfer="g-maya"] [data-game="host"]');
  assert(w.document.querySelector('.host-game'), 'connected golfer leads to hosting a game');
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
      if (table === 'player_cards') return { data: (db.players || []).filter(p => p.user_id !== q.filters.not_user_id), error: null };
      if (table === 'friendships') return { data: db.friends || [], error: null };
      if (table === 'message_reads') return { data: db.reads || [], error: null };
      if (table === 'direct_messages') {
        const rows = (db.dms || []).filter(m => m.sender === db.me || m.recipient === db.me);
        const other = q.filters.or_other;
        return { data: other ? rows.filter(m => m.sender === other || m.recipient === other).slice().reverse() : rows, error: null };
      }
      return { data: [], error: null };
    };
    const api = {
      select() { return api; }, eq(k, v) { q.filters[k] = v; return api; }, neq(k, v) { q.filters['not_' + k] = v; return api; }, or(expr) { q.filters.or_other = (expr.match(/sender\.eq\.([^,]+)/) || [])[1]; return api; }, gte() { return api; }, order() { return api; }, limit() { return api; },
      delete() { q.op = 'delete'; return api; },
      update(row) { q.op = 'update'; q.row = row; return api; },
      upsert(row, options) { (db.upserts ||= []).push({ table, row, options }); if (table === 'profiles') db.profile = row.data; if (table === 'message_reads') { db.reads = (db.reads || []).filter(r => r.thread !== row.thread); db.reads.push({ thread: row.thread, seen_at: row.seen_at }); } return Promise.resolve({ error: null }); },
      insert(row) {
        if (db.failInsert) return Promise.resolve({ error: { code: '42501', message: 'new row violates row-level security policy' } });
        (db.inserts ||= []).push({ table, row });
        if (table === 'direct_messages') (db.dms ||= []).unshift({ ...row, sender: db.me, created_at: new Date().toISOString() });
        return Promise.resolve({ error: null });
      },
      maybeSingle() { return Promise.resolve(result()); },
      then(ok, fail) { return Promise.resolve(result()).then(ok, fail); },
    };
    return api;
  };
  const rpc = (name, args) => { (db.rpcs ||= []).push({ name, args }); return Promise.resolve({ error: null }); };
  const storage = { from: bucket => ({
    upload(path, blob, options) { (db.uploads ||= []).push({ bucket, path, options }); return Promise.resolve({ error: null }); },
    getPublicUrl(path) { return { data: { publicUrl: `https://fake.test/storage/${bucket}/${path}` } }; },
  }) };
  return { createClient: () => ({ from, rpc, storage, auth: { onAuthStateChange(fn) { db.auth = fn; }, signOut() { db.signOuts = (db.signOuts || 0) + 1; db.auth('SIGNED_OUT', null); return Promise.resolve({ error: null }); } } }) };
}

function signedInApp(db, setupBrowser) {
  return app(false, undefined, w => {
    w.ROUNDFOLK_CONFIG = { supabaseUrl: 'https://fake.test', supabaseKey: 'fake', webPushPublicKey: 'BKQMDUM1Ku9UE2LlswtV-hywJJVWtgeCNrky8ENObjPQlGspj9N6au2RfgOTz3HmPevtd3wXLKwcr60sYxyZSVo' };
    w.supabase = fakeSupabase(db);
    w.__intervals = [];
    w.setInterval = fn => { w.__intervals.push(fn); return w.__intervals.length; };
    w.clearInterval = () => {};
    setupBrowser?.(w);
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
  const profile = { name: 'Rosanna Murray', city: 'Lehi', birthday: '1998-06-23', showAge: true, skill: 3, courses: ['Sleepy Ridge Golf Course'], days: ['Saturday'], dayTimes: { Saturday: 9 }, pace: 'Steady', bio: 'Saturday golfer.', complete: true };

  await asyncCheck("Rosanna's card is built from her live profile and updates when she hides her age", async () => {
    const db = { owner: 'rosanna-user', card: null, profile: structuredClone(profile), updates: [] };
    const w = signedInApp(db);
    db.auth('INITIAL_SESSION', { user: { id: 'rosanna-user', email: 'r@example.test' } });
    await settle(w);
    const age = new Date().getFullYear() - 1998 - (new Date() < new Date(new Date().getFullYear(), 5, 23) ? 1 : 0);
    let card = w.document.querySelector('[data-golfer="rosanna"]');
    assert(card, 'owner sees her card');
    assert(card.textContent.includes('Lehi · ' + age) && card.textContent.includes('Saturday golfer.') && !card.textContent.includes('Murray'), card.textContent);
    assert.equal(db.card.age, age, 'age published for other players');
    assert(!JSON.stringify(db.card).includes('1998'), 'birthday is never published');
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
      { player: 'p2', player_name: 'Zach', sender: 'rosanna-user', body: 'see you Saturday', created_at: '2026-12-01T09:00:00Z' },
    ] };
    const w = signedInApp(db);
    db.auth('INITIAL_SESSION', { user: { id: 'rosanna-user', email: 'r@example.test' } });
    await settle(w);
    const badge = w.document.querySelector('[data-msg-open] .nav-badge');
    assert(badge && badge.textContent === '1', 'one player is waiting on her');
    w.close();
  });

  await asyncCheck('Rosanna can enable push on an installed iPhone web app', async () => {
    const db = { owner: 'rosanna-user', card: null, profile: structuredClone(profile), updates: [], messages: [] };
    let subscription = null, subscribeOptions = null;
    const registration = { pushManager: {
      async getSubscription() { return subscription; },
      async subscribe(options) { subscribeOptions = options; subscription = { endpoint: 'https://push.example/subscription', toJSON: () => ({ endpoint: 'https://push.example/subscription', keys: { p256dh: 'client-key', auth: 'client-auth' } }), async unsubscribe() { return true; } }; return subscription; },
    } };
    const w = signedInApp(db, win => {
      Object.defineProperty(win.navigator, 'standalone', { value: true });
      Object.defineProperty(win.navigator, 'serviceWorker', { value: { register: async () => registration, addEventListener() {} } });
      win.PushManager = function PushManager() {};
      win.Notification = { permission: 'default', async requestPermission() { win.Notification.permission = 'granted'; return 'granted'; } };
    });
    db.auth('INITIAL_SESSION', { user: { id: 'rosanna-user', email: 'r@example.test' } });
    await settle(w);
    click(w, '[data-msg-open]');
    await settle(w);
    assert(w.document.querySelector('.push-settings')?.textContent.includes('Get an alert on this iPhone'));
    click(w, '[data-push-enable]');
    await settle(w);
    assert(w.document.querySelector('.push-settings')?.textContent.includes('Notifications on'));
    assert.deepEqual({ userVisibleOnly: subscribeOptions.userVisibleOnly, keyLength: subscribeOptions.applicationServerKey.length }, { userVisibleOnly: true, keyLength: 65 });
    assert(db.upserts.some(item => item.table === 'push_subscriptions' && item.row.user_id === 'rosanna-user' && item.row.endpoint === subscription.endpoint));
    w.close();
  });

  await asyncCheck('a password reset link keeps players on Choose a new password, even after their profile loads', async () => {
    const db = { owner: 'someone-else', card: null, profile: structuredClone(profile), updates: [] };
    const w = signedInApp(db, w => w.history.replaceState(null, '', '/?homescreen=1#access_token=x&type=recovery'));
    const session = { user: { id: 'player-1', email: 'player@example.test' } };
    db.auth('INITIAL_SESSION', session);
    db.auth('PASSWORD_RECOVERY', session);
    await settle(w);
    const text = w.document.getElementById('preferences-app').textContent;
    assert.match(text, /Choose a new password/);
    assert.doesNotMatch(text, /Golfers for you/);
  });

  await asyncCheck('an expired reset link says so and points players to Forgot your password', async () => {
    const db = { owner: 'someone-else', card: null, profile: null, updates: [] };
    const w = signedInApp(db, w => w.history.replaceState(null, '', '/?homescreen=1#error=access_denied&error_code=otp_expired'));
    db.auth('INITIAL_SESSION', null);
    await settle(w);
    assert.match(w.document.getElementById('preferences-app').textContent, /expired or was already used/);
    assert.equal(w.location.hash, '');
  });

  await asyncCheck('Log out asks with in-app buttons (no browser pop-up): Stay logged in keeps you in, Log out signs you out', async () => {
    const db = { owner: 'someone-else', card: null, profile: structuredClone(profile), updates: [] };
    const w = signedInApp(db, w => { w.confirm = () => { throw new Error('browser confirm should not be used'); }; });
    db.auth('SIGNED_IN', { user: { id: 'player-1', email: 'player@example.test' } });
    await settle(w);
    click(w, '[data-action="edit"]');
    await settle(w);
    click(w, '[data-logout]');
    const sheet = w.document.querySelector('[data-logout-sheet] [role="alertdialog"]');
    assert.ok(sheet, 'the in-app confirmation appears');
    assert.match(sheet.textContent, /Log out of The Fourth Club on this device?/);
    assert.equal(w.document.activeElement, w.document.querySelector('[data-logout-cancel]'));
    click(w, '[data-logout-cancel]');
    await settle(w);
    assert.equal(w.document.querySelector('[data-logout-sheet]'), null);
    assert.equal(db.signOuts || 0, 0);
    click(w, '[data-logout]');
    click(w, '[data-logout-confirm]');
    await settle(w);
    assert.equal(db.signOuts, 1);
    assert.equal(w.document.querySelector('[data-logout-sheet]'), null);
  });

  await asyncCheck('every signed-in player appears as a real golfer card with photo, and players can add and accept friends', async () => {
    const db = { owner: 'rosanna-user', card: null, profile: structuredClone(profile), updates: [] };
    db.players = [
      { user_id: 'zach-user', card: { first: 'Zach', city: 'Provo', skill: 2, courses: ['Sleepy Ridge Golf Course'], days: ['Saturday'], bio: 'Weekend golfer.', photo: 'https://fake.test/storage/avatars/zach-user/1.jpg' } },
      { user_id: 'maya-user', card: { first: 'Maya', city: 'Orem', courses: [], days: [] } },
      { user_id: 'nina-user', card: { first: 'Nina', city: 'Lehi', courses: [], days: [] } },
    ];
    db.friends = [{ requester: 'nina-user', addressee: 'player-1', status: 'pending' }];
    const w = signedInApp(db);
    db.auth('SIGNED_IN', { user: { id: 'player-1', email: 'player@example.test' } });
    await settle(w);
    const zach = w.document.querySelector('[data-player="zach-user"]');
    assert.ok(zach, 'Zach has a card');
    assert.ok(zach.classList.contains('is-real'));
    assert.match(zach.textContent, /Real golfer/);
    assert.match(zach.textContent, /Weekend golfer\./);
    assert.match(zach.textContent, /Plays Sleepy Ridge Golf Course/);
    assert.equal(zach.querySelector('img.golfer-photo').getAttribute('src'), 'https://fake.test/storage/avatars/zach-user/1.jpg');
    assert.equal(w.document.querySelector('[data-player="maya-user"] .golfer-initial').textContent, 'M', 'no photo shows an initial');
    assert.equal(w.document.querySelector('[data-golfer="rosanna"]').nextElementSibling.dataset.player, 'zach-user', 'Rosanna first, then real players');
    click(w, '[data-friend-add="zach-user"]');
    await settle(w);
    assert.deepEqual({ ...db.inserts.find(i => i.table === 'friendships').row }, { requester: 'player-1', addressee: 'zach-user' });
    assert.match(w.document.querySelector('[data-player="zach-user"]').textContent, /Friend request sent · waiting for Zach/);
    click(w, '[data-friend-accept="nina-user"]');
    await settle(w);
    const accept = db.updates.find(u => u.table === 'friendships');
    assert.deepEqual({ ...accept.row }, { status: 'accepted' });
    assert.deepEqual({ ...accept.filters }, { requester: 'nina-user', addressee: 'player-1' });
    assert.match(w.document.querySelector('[data-player="nina-user"]').textContent, /You and Nina are friends/);
  });

  await asyncCheck('players can message each other: Message button on every card, one inbox, unread badge, replies', async () => {
    const db = { owner: 'rosanna-user', card: null, profile: structuredClone(profile), updates: [], me: 'player-1' };
    db.players = [{ user_id: 'zach-user', card: { first: 'Zach', city: 'Provo', courses: [], days: [], photo: 'https://fake.test/zach.jpg' } }];
    db.dms = [{ sender: 'zach-user', recipient: 'player-1', sender_name: 'Zach', recipient_name: 'Rosanna', body: 'Hey, golf Saturday?', created_at: '2026-12-05T10:00:00Z' }];
    const w = signedInApp(db);
    db.auth('SIGNED_IN', { user: { id: 'player-1', email: 'player@example.test' } });
    await settle(w);
    const badge = () => w.document.querySelector('.preferences-tabs [data-msg-open] .nav-badge');
    assert.equal(badge()?.textContent, '1', 'a new message from another player shows on the Messages tab');
    assert.match(w.document.querySelector('[data-player="zach-user"] [data-dm-open]').textContent, /Message Zach/);
    click(w, '.preferences-tabs [data-msg-open]');
    await settle(w);
    assert.ok(w.document.querySelector('[data-msg-featured]'), 'the chat with Rosanna is still in the inbox');
    const row = w.document.querySelector('[data-dm-open="zach-user"]');
    assert.match(row.textContent, /Zach/);
    assert.match(row.textContent, /Hey, golf Saturday\?/);
    assert.equal(row.querySelector('.nav-badge').textContent, '1');
    click(w, '[data-dm-open="zach-user"]');
    await settle(w);
    assert.equal(w.document.querySelector('.chat-head h1').textContent, 'Zach');
    assert.match(w.document.querySelector('.chat-list').textContent, /Hey, golf Saturday\?/);
    input(w, '[data-msg-input]', 'Yes! 9am at Sleepy Ridge?');
    w.document.querySelector('.chat-form').dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true }));
    await settle(w);
    const sent = db.inserts.find(i => i.table === 'direct_messages');
    assert.deepEqual({ ...sent.row }, { recipient: 'zach-user', sender_name: 'Rosanna', recipient_name: 'Zach', body: 'Yes! 9am at Sleepy Ridge?' });
    assert.match(w.document.querySelector('.chat-list').textContent, /Yes! 9am at Sleepy Ridge\?/);
    click(w, '[data-msg-back]');
    await settle(w);
    assert.equal(badge(), null, 'reading the chat clears the badge');
    assert.match(w.document.querySelector('[data-dm-open="zach-user"]').textContent, /You: Yes! 9am/);
  });

  await asyncCheck('analytics track whether players can message each other: sent, two-way replies, and failures with the reason', async () => {
    const db = { owner: 'rosanna-user', card: null, profile: structuredClone(profile), updates: [], me: 'player-1' };
    db.players = [{ user_id: 'zach-user', card: { first: 'Zach', courses: [], days: [] } }];
    db.dms = [{ sender: 'zach-user', recipient: 'player-1', sender_name: 'Zach', recipient_name: 'Rosanna', body: 'Golf Saturday?', created_at: '2026-12-05T10:00:00Z' }];
    const events = [];
    const w = signedInApp(db, w => { w.gtag = (type, name, params) => events.push({ name, params: { ...params } }); w.FOURTH_CLUB_ANALYTICS_ALLOWED = () => true; });
    db.auth('SIGNED_IN', { user: { id: 'player-1', email: 'player@example.test' } });
    await settle(w);
    click(w, '[data-player="zach-user"] [data-dm-open]');
    await settle(w);
    const send = text => { input(w, '[data-msg-input]', text); w.document.querySelector('.chat-form').dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true })); };
    send('Yes, 9am!');
    await settle(w);
    assert.deepEqual(events.find(e => e.name === 'message_sent').params, { conversation: 'player', role: 'player', reply: true });
    assert.deepEqual(events.find(e => e.name === 'conversation_two_way').params, { conversation: 'player', role: 'player' });
    db.failInsert = true;
    send('This one fails');
    await settle(w);
    assert.deepEqual(events.find(e => e.name === 'message_failed').params, { conversation: 'player', role: 'player', reason: '42501' });
    const shown = w.document.querySelector('.chat-error');
    assert.equal(shown.hidden, false);
    assert.match(shown.textContent, /didn’t send \(new row violates row-level security policy\)/);
    assert.equal(w.document.querySelector('[data-msg-input]').value, 'This one fails', 'the draft stays so it can be resent');
  });

  await asyncCheck('Enter sends a message on older iPhones without requestSubmit, and the owner never publishes a duplicate player card', async () => {
    const db = { owner: 'rosanna-user', card: null, profile: structuredClone(profile), updates: [], me: 'rosanna-user' };
    db.messages = [{ sender: 'chs-user', player: 'chs-user', player_name: 'chs', body: 'no', created_at: '2026-12-02T06:51:08Z' }];
    const w = signedInApp(db, w => { w.HTMLFormElement.prototype.requestSubmit = undefined; });
    db.auth('SIGNED_IN', { user: { id: 'rosanna-user', email: 'r@example.test' } });
    await settle(w);
    assert.ok((db.deletes || []).some(d => d.table === 'player_cards' && d.filters.user_id === 'rosanna-user'), 'owner card is removed, not published');
    assert.ok(!(db.upserts || []).some(u => u.table === 'player_cards'));
    click(w, '.preferences-tabs [data-msg-open]');
    await settle(w);
    click(w, '[data-msg-thread="chs-user"]');
    await settle(w);
    input(w, '[data-msg-input]', 'Hi chs!');
    w.document.querySelector('[data-msg-input]').dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    await settle(w);
    const sent = (db.inserts || []).find(i => i.table === 'messages');
    assert.ok(sent, 'Enter sent the reply');
    assert.deepEqual({ player: sent.row.player, body: sent.row.body, name: sent.row.player_name }, { player: 'chs-user', body: 'Hi chs!', name: 'chs' });
  });

  await asyncCheck('tapping the Send button sends in every chat and in feedback (the page is not redrawn first)', async () => {
    const db = { owner: 'rosanna-user', card: null, profile: structuredClone(profile), updates: [], me: 'rosanna-user' };
    db.messages = [{ sender: 'chs-user', player: 'chs-user', player_name: 'chs', body: 'no', created_at: '2026-12-02T06:51:08Z' }];
    const w = signedInApp(db);
    db.auth('SIGNED_IN', { user: { id: 'rosanna-user', email: 'r@example.test' } });
    await settle(w);
    click(w, '.preferences-tabs [data-msg-open]');
    await settle(w);
    click(w, '[data-msg-thread="chs-user"]');
    await settle(w);
    input(w, '[data-msg-input]', 'Tapped Send');
    click(w, '.chat-form [type="submit"]');
    await settle(w);
    assert.ok((db.inserts || []).some(i => i.table === 'messages' && i.row.body === 'Tapped Send'), 'chat Send button sent the message');
    click(w, '[data-action="edit"]');
    await settle(w);
    input(w, '[data-feedback-input]', 'Tapped Send on feedback');
    click(w, '.feedback-box [type="submit"]');
    await settle(w);
    assert.ok((db.inserts || []).some(i => i.table === 'feedback' && i.row.message === 'Tapped Send on feedback'), 'feedback Send button sent it');
  });

  await asyncCheck('Preferences has Report a problem or give feedback; pressing Enter sends it with no email step', async () => {
    const db = { owner: 'rosanna-user', card: null, profile: structuredClone(profile), updates: [] };
    const w = signedInApp(db);
    db.auth('SIGNED_IN', { user: { id: 'player-1', email: 'player@example.test' } });
    await settle(w);
    click(w, '[data-action="edit"]');
    const section = w.document.querySelector('.feedback-box');
    assert.equal(section.querySelector('h2').textContent, 'Report a problem or give feedback to make the app better');
    const problem = section.querySelector('[data-feedback-kind][value="problem"]');
    problem.checked = true;
    problem.dispatchEvent(new w.Event('change', { bubbles: true }));
    await settle(w);
    input(w, '[data-feedback-input]', '  The map would not load on Saturday.  ');
    w.HTMLFormElement.prototype.requestSubmit ||= function () { this.dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true })); };
    w.document.querySelector('[data-feedback-input]').dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    await settle(w);
    const sent = db.inserts.find(i => i.table === 'feedback');
    assert.deepEqual({ ...sent.row }, { user_id: 'player-1', kind: 'problem', message: 'The map would not load on Saturday.', first_name: 'Rosanna', page: 'preferences' });
    assert.match(w.document.querySelector('.feedback-note').textContent, /Thank you! Your message was sent/);
    assert.equal(w.document.querySelector('[data-feedback-input]').value, '', 'the box clears after sending');
    assert.equal(w.document.querySelector('.feedback-box a[href^="mailto:"]'), null, 'no email app step');
  });

  await asyncCheck('typing on the iPhone app hides the tab bar and scrolls the text box into view above the keyboard', async () => {
    const db = { owner: 'rosanna-user', card: null, profile: structuredClone(profile), updates: [] };
    const scrolled = [];
    const w = signedInApp(db, w => { w.Element.prototype.scrollIntoView = function (options) { scrolled.push([this, options]); }; });
    db.auth('SIGNED_IN', { user: { id: 'player-1', email: 'player@example.test' } });
    await settle(w);
    click(w, '[data-action="edit"]');
    const app = w.document.getElementById('preferences-app');
    const box = w.document.querySelector('[data-feedback-input]');
    box.focus();
    assert.ok(app.classList.contains('is-typing'), 'the tab bar hides while typing');
    await settle(w);
    assert.ok(scrolled.some(([el, options]) => el === box && options.block === 'center'), 'the text box scrolls into view');
    box.blur();
    await settle(w);
    assert.ok(!app.classList.contains('is-typing'), 'the tab bar comes back after typing');
    const stylesheet = fs.readFileSync(path.join(dir, 'assets/homescreen.css'), 'utf8');
    assert.match(stylesheet, /#preferences-app\.is-typing \.preferences-tabs\{display:none\}/);
  });

  await asyncCheck('players can add a profile photo from Preferences, and it goes on their card', async () => {
    const db = { owner: 'rosanna-user', card: null, profile: structuredClone(profile), updates: [] };
    const w = signedInApp(db, w => { w.FOURTH_SHRINK_PHOTO = file => Promise.resolve(file); });
    db.auth('SIGNED_IN', { user: { id: 'player-1', email: 'player@example.test' } });
    await settle(w);
    click(w, '[data-action="edit"]');
    const input = w.document.querySelector('[data-photo-input]');
    assert.ok(input, 'Preferences has a photo upload');
    assert.match(input.closest('label').textContent, /Add a profile photo/);
    Object.defineProperty(input, 'files', { value: [new w.File(['x'], 'me.jpg', { type: 'image/jpeg' })] });
    input.dispatchEvent(new w.Event('change', { bubbles: true }));
    await settle(w);
    assert.equal(db.uploads.length, 1);
    assert.equal(db.uploads[0].bucket, 'avatars');
    assert.match(db.uploads[0].path, /^player-1\/\d+\.jpg$/, 'photos go in the player’s own folder');
    const url = `https://fake.test/storage/avatars/${db.uploads[0].path}`;
    assert.equal(db.profile.photo, url);
    const card = db.upserts.filter(u => u.table === 'player_cards').pop();
    assert.equal(card.row.user_id, 'player-1');
    assert.equal(card.row.card.photo, url);
    assert.equal(card.row.card.birthday, undefined, 'cards never include the birthday');
    assert.equal(w.document.querySelector('.your-profile img').getAttribute('src'), url);
    assert.match(w.document.querySelector('.photo-note').textContent, /Photo saved/);
  });

  await asyncCheck('setup asks for the bio once', async () => {
    const w = app();
    atStep(w, 0);
    assert.equal(w.document.querySelectorAll('[data-input="bio"]').length, 1);
  });

  await asyncCheck('Rosanna’s Messages badge clears once she opens a chat, even before she replies', async () => {
    const db = { owner: 'rosanna-user', card: null, profile: structuredClone(profile), updates: [], messages: [
      { player: 'p1', player_name: 'Andrew', sender: 'p1', body: 'hello', created_at: '2026-12-01T10:00:00Z' },
    ] };
    const w = signedInApp(db);
    db.auth('INITIAL_SESSION', { user: { id: 'rosanna-user', email: 'r@example.test' } });
    await settle(w);
    const badge = () => w.document.querySelector('.preferences-tabs [data-msg-open] .nav-badge');
    assert.equal(badge()?.textContent, '1');
    click(w, '.preferences-tabs [data-msg-open]');
    await settle(w);
    assert.equal(w.document.querySelector('[data-msg-thread="p1"] .nav-badge')?.textContent, '1', 'the unread chat is marked in her inbox');
    click(w, '[data-msg-thread="p1"]');
    await settle(w);
    click(w, '[data-msg-back]');
    await settle(w);
    assert.equal(badge(), null, 'opening the chat clears the badge');
    assert.equal(w.document.querySelector('[data-msg-thread="p1"] .nav-badge'), null);
    db.messages.unshift({ player: 'p1', player_name: 'Andrew', sender: 'p1', body: 'still on?', created_at: '2026-12-01T11:00:00Z' });
    w.__intervals.forEach(fn => fn());
    await settle(w);
    assert.equal(badge()?.textContent, '1', 'a newer message shows again');
    w.close();
  });

  await asyncCheck('opening a chat on one device clears the badge on her other devices', async () => {
    const db = { owner: 'rosanna-user', card: null, profile: structuredClone(profile), updates: [], me: 'rosanna-user', messages: [
      { player: 'p1', player_name: 'Andrew', sender: 'p1', body: 'hello', created_at: '2026-12-01T10:00:00Z' },
    ], dms: [{ sender: 'zach-user', recipient: 'rosanna-user', sender_name: 'Zach', recipient_name: 'Rosanna', body: 'golf?', created_at: '2026-12-02T10:00:00Z' }] };
    const signIn = () => db.auth('INITIAL_SESSION', { user: { id: 'rosanna-user', email: 'r@example.test' } });
    const phone = signedInApp(db); signIn(); await settle(phone);
    const computer = signedInApp(db); signIn(); await settle(computer);
    const badge = w => w.document.querySelector('.preferences-tabs [data-msg-open] .nav-badge');
    assert.equal(badge(computer)?.textContent, '2');
    click(phone, '.preferences-tabs [data-msg-open]');
    await settle(phone);
    click(phone, '[data-msg-thread="p1"]');
    await settle(phone);
    click(phone, '[data-msg-back]');
    await settle(phone);
    click(phone, '[data-dm-open="zach-user"]');
    await settle(phone);
    assert.deepEqual(db.reads.map(r => r.thread).sort(), ['dm:zach-user', 'owner:p1'], 'both chats are saved as read');
    computer.document.dispatchEvent(new computer.Event('visibilitychange'));
    await settle(computer);
    assert.equal(badge(computer), null, 'the computer’s badge clears too');
    phone.close(); computer.close();
  });

  await asyncCheck('tapping the name circle in a chat opens that golfer’s profile, and Back returns to the chat', async () => {
    const db = { owner: 'rosanna-user', card: null, profile: structuredClone(profile), updates: [], me: 'player-1' };
    db.players = [{ user_id: 'zach-user', card: { first: 'Zach', name: 'Zach', city: 'Provo', bio: 'Weekend nine holes.', courses: [], days: [], photo: 'https://fake.test/zach.jpg' } }];
    db.dms = [{ sender: 'zach-user', recipient: 'player-1', sender_name: 'Zach', recipient_name: 'Rosanna', body: 'Hey, golf Saturday?', created_at: '2026-12-05T10:00:00Z' }];
    const w = signedInApp(db);
    db.auth('SIGNED_IN', { user: { id: 'player-1', email: 'player@example.test' } });
    await settle(w);
    click(w, '.preferences-tabs [data-msg-open]');
    await settle(w);
    click(w, '[data-dm-open="zach-user"]');
    await settle(w);
    click(w, '[data-chat-profile]');
    await settle(w);
    const card = w.document.querySelector('[data-player="zach-user"]');
    assert.ok(card, 'Zach’s card shows');
    assert.match(card.textContent, /Weekend nine holes\./);
    click(w, '[data-profile-back]');
    await settle(w);
    assert.equal(w.document.querySelector('.chat-head h1').textContent, 'Zach');
    assert.match(w.document.querySelector('.chat-list').textContent, /Hey, golf Saturday\?/);
    click(w, '.preferences-tabs [data-msg-open]');
    await settle(w);
    click(w, '[data-msg-featured]');
    await settle(w);
    click(w, '[data-chat-profile]');
    await settle(w);
    assert.match(w.document.querySelector('.golfer-card.is-real h2').textContent, /Rosanna/, 'the chat with Rosanna opens her card');
    w.close();
  });

  await asyncCheck('players see a red badge on Messages for replies they have not opened, and it clears when they read them', async () => {
    const db = { owner: 'rosanna-user', card: null, profile: structuredClone(profile), updates: [] };
    db.messages = [
      { sender: 'rosanna-user', player: 'player-1', body: 'Saturday works!', created_at: '2026-12-05T10:00:00Z' },
      { sender: 'player-1', player: 'player-1', body: 'Want to play?', created_at: '2026-12-05T09:00:00Z' },
    ];
    const w = signedInApp(db);
    db.auth('SIGNED_IN', { user: { id: 'player-1', email: 'player@example.test' } });
    await settle(w);
    const badge = () => w.document.querySelector('.preferences-tabs [data-msg-open] .nav-badge');
    assert.equal(badge()?.textContent, '1');
    assert.equal(badge().getAttribute('aria-label'), '1 new message');
    click(w, '.preferences-tabs [data-msg-open]');
    await settle(w);
    click(w, '[data-msg-featured]');
    await settle(w);
    click(w, '[data-msg-back]');
    await settle(w);
    assert.equal(badge(), null);
    db.messages.unshift({ sender: 'rosanna-user', player: 'player-1', body: 'See you at 9', created_at: '2026-12-05T11:00:00Z' });
    w.__intervals.forEach(fn => fn());
    await settle(w);
    assert.equal(badge()?.textContent, '1');
  });

  await asyncCheck('signed-in players can join a real game and host their own', async () => {
    const db = { owner: 'rosanna-user', card: null, profile: { ...structuredClone(profile), name: 'Sam', courses: ['East Bay Golf Course'] }, updates: [], games: [
      { id: 'g1', host: 'zach-user', host_name: 'Zach', course: 'East Bay Golf Course', play_date: '2099-06-01', start_time: '08:00', holes: '18 holes', spots: 2, styles: ['Friendly competition', 'Just for fun'], note: 'Walking', game_players: [] },
    ] };
    const w = signedInApp(db);
    db.auth('INITIAL_SESSION', { user: { id: 'sam-user', email: 's@example.test' } });
    await settle(w);
    click(w, 'button[data-view="games"]');
    await settle(w);
    const card = w.document.querySelector('[data-game-card="g1"]');
    assert(card && card.textContent.includes('Real game') && card.textContent.includes('Hosted by Zach'));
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

  console.log(`${passed} homescreen checks passed`);
})().catch(error => { console.error(error); process.exitCode = 1; });
