const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

const root = path.resolve(__dirname, '..');
const script = fs.readFileSync(path.join(root, 'analytics-consent.js'), 'utf8');
const privacyPage = fs.readFileSync(path.join(root, 'privacy.html'), 'utf8');
const workflow = fs.readFileSync(path.join(root, '.github/workflows/pages.yml'), 'utf8');
const signupClient = fs.readFileSync(path.join(root, 'site.js'), 'utf8');
const signupBackend = fs.readFileSync(path.join(root, 'backend/Code.gs'), 'utf8');
const html = `<!doctype html><html><head><title>The Fourth Club</title></head><body>
  <footer><a id="privacy-choices" href="#privacy-choices">Privacy choices</a></footer>
  <aside id="analytics-consent" hidden><h2 id="analytics-consent-title">Your choice on analytics</h2>
    <p>Session replays are optional. <a href="privacy.html">Privacy details</a></p>
    <button id="analytics-decline" type="button">Decline optional</button>
    <button id="analytics-accept" type="button">Allow analytics and ad measurement</button>
  </aside>
</body></html>`;

function makePage(url = 'https://www.thefourth.club/?utm_source=meta&utm_medium=paid_social&utm_campaign=fourth_club_smoke_test&utm_content=wrong_crowd&email=person%40example.com#try-round', initialChoice = null) {
  const dom = new JSDOM(html, { runScripts: 'outside-only', url });
  const { window } = dom;
  window.ROUNDFOLK_CONFIG = { googleAnalyticsId: 'G-TEST12345', clarityProjectId: 'test-project', metaPixelId: '123456789' };
  if (initialChoice) window.localStorage.setItem('fourth_club_measurement_choice_v2', initialChoice);
  window.eval(script);
  return window;
}

function commands(dataLayer) {
  return Array.from(dataLayer || [], command => Array.from(command));
}

// A first visit presents a real choice and does not contact analytics vendors.
const fresh = makePage();
assert.equal(fresh.document.getElementById('analytics-consent').hidden, false);
assert.equal(fresh.FOURTH_CLUB_ANALYTICS_ALLOWED(), false);
assert.equal(fresh.document.querySelectorAll('script[src*="googletagmanager.com"], script[src*="clarity.ms/tag"], script[src*="connect.facebook.net"]').length, 0);
assert.equal(fresh.localStorage.getItem('fourth_club_measurement_choice_v2'), null);

// The page URL drops arbitrary query data and keeps only safe campaign tags.
fresh.document.dispatchEvent(new fresh.Event('DOMContentLoaded'));
assert.equal(fresh.location.search, '?utm_source=meta&utm_medium=paid_social&utm_campaign=fourth_club_smoke_test&utm_content=wrong_crowd');
assert.equal(fresh.location.hash, '#try-round');
assert.equal(JSON.stringify(fresh.FOURTH_CLUB_CAMPAIGN_PARAMS), JSON.stringify({ utm_source: 'meta', utm_medium: 'paid_social', utm_campaign: 'fourth_club_smoke_test', utm_content: 'wrong_crowd' }));
assert.equal(fresh.sessionStorage.getItem('fourth_club_campaign_params_v1'), JSON.stringify(fresh.FOURTH_CLUB_CAMPAIGN_PARAMS));
assert.match(fresh.document.querySelector('#privacy-choices').href, /utm_content=wrong_crowd/);
for (const concept of ['golf_girls','golf_crew','golf_connection','wrong_crowd','golf_schedule']) {
  const campaignPage = makePage(`https://www.thefourth.club/?utm_source=meta&utm_medium=paid_social&utm_campaign=fourth_club_smoke_test&utm_content=${concept}`);
  campaignPage.document.dispatchEvent(new campaignPage.Event('DOMContentLoaded'));
  assert.equal(campaignPage.FOURTH_CLUB_CAMPAIGN_PARAMS.utm_content, concept);
  assert.match(campaignPage.location.search, new RegExp(`utm_content=${concept}`));
  assert.match(campaignPage.document.querySelector('#privacy-choices').href, new RegExp(`utm_content=${concept}`));
  campaignPage.close();
}
assert.match(signupClient, /field\.value = signupSource\(form\)/);
assert.match(signupClient, /status === 'success'.*FOURTH_CLUB_TRACK_SIGNUP/);
assert.match(signupClient, /Object\.entries\(campaignParams\)/);
// The homepage's inline Supabase key must be the full publishable key from config.js; a cut-off key breaks sign-in, password reset and launch signups.
{
  const inlineKey = (fs.readFileSync(path.join(root, 'index.html'), 'utf8').match(/supabaseKey: "([^"]+)"/) || [])[1];
  const configKey = (fs.readFileSync(path.join(root, 'config.js'), 'utf8').match(/supabaseKey: "([^"]+)"/) || [])[1];
  assert.ok(inlineKey && inlineKey === configKey, 'index.html supabaseKey matches config.js');
}
assert.match(signupBackend, /clean_\(values\.source\)/);
assert.match(signupBackend, /'Source'\]/);

// Accepting loads both services, starts GA with consent signals, and uses a clean URL.
fresh.document.getElementById('analytics-accept').click();
assert.equal(fresh.FOURTH_CLUB_ANALYTICS_ALLOWED(), true);
assert.equal(fresh.localStorage.getItem('fourth_club_measurement_choice_v2'), 'granted');
assert.equal(fresh.document.getElementById('analytics-consent').hidden, true);
assert.equal(fresh.document.querySelectorAll('script[src*="googletagmanager.com/gtag/js"]').length, 1);
assert.equal(fresh.document.querySelectorAll('script[src*="clarity.ms/tag/"]').length, 1);
assert.equal(fresh.document.querySelectorAll('script[src="https://connect.facebook.net/en_US/fbevents.js"]').length, 1);
assert.deepEqual(commands(fresh.fbq.queue).slice(0, 3), [['consent', 'grant'], ['init', '123456789'], ['track', 'PageView']]);
fresh.FOURTH_CLUB_TRACK_SIGNUP();
assert.deepEqual(commands(fresh.fbq.queue).at(-1), ['track', 'Lead']);
const gaCommands = commands(fresh.dataLayer);
assert.equal(JSON.stringify(gaCommands.find(command => command[0] === 'consent' && command[1] === 'default')?.[2]), JSON.stringify({
  analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied',
}));
assert.equal(JSON.stringify(gaCommands.find(command => command[0] === 'consent' && command[1] === 'update')?.[2]), JSON.stringify({
  analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied',
}));
const pageView = gaCommands.find(command => command[0] === 'event' && command[1] === 'page_view');
assert.equal(pageView?.[2]?.page_location, 'https://www.thefourth.club/?utm_source=meta&utm_medium=paid_social&utm_campaign=fourth_club_smoke_test&utm_content=wrong_crowd');
assert.equal(pageView?.[2]?.page_location.includes('person'), false);
assert(fresh.clarity.q.some(command => command[0] === 'consentv2' && command[1]?.analytics_Storage === 'granted' && command[1]?.ad_Storage === 'denied'));

// The footer preference link reopens the choice; declining revokes both services.
fresh.document.getElementById('privacy-choices').click();
assert.equal(fresh.document.getElementById('analytics-consent').hidden, false);
fresh.document.getElementById('analytics-decline').click();
assert.equal(fresh.FOURTH_CLUB_ANALYTICS_ALLOWED(), false);
assert.equal(fresh.localStorage.getItem('fourth_club_measurement_choice_v2'), 'denied');
assert.deepEqual(commands(fresh.fbq.queue).at(-1), ['consent', 'revoke']);
const revokedPixelQueueLength = fresh.fbq.queue.length;
fresh.FOURTH_CLUB_TRACK_SIGNUP();
assert.equal(fresh.fbq.queue.length, revokedPixelQueueLength);
const finalGaCommand = commands(fresh.dataLayer).filter(command => command[0] === 'consent' && command[1] === 'update').at(-1);
assert.equal(finalGaCommand?.[2]?.analytics_storage, 'denied');
assert(fresh.clarity.q.some(command => command[0] === 'consentv2' && command[1]?.analytics_Storage === 'denied' && command[1]?.ad_Storage === 'denied'));

// Declined visitors keep the choice on later visits and the privacy page is published.
const declined = makePage('https://www.thefourth.club/', 'denied');
assert.equal(declined.document.getElementById('analytics-consent').hidden, true);
assert.equal(declined.document.querySelectorAll('script[src*="googletagmanager.com"], script[src*="clarity.ms/tag"], script[src*="connect.facebook.net"]').length, 0);
const returning = makePage('https://www.thefourth.club/', 'granted');
returning.document.dispatchEvent(new returning.Event('DOMContentLoaded'));
assert.equal(returning.document.getElementById('analytics-consent').hidden, true);
assert.equal(returning.FOURTH_CLUB_ANALYTICS_ALLOWED(), true);
assert.equal(returning.document.querySelectorAll('script[src*="googletagmanager.com/gtag/js"], script[src*="clarity.ms/tag/"]').length, 2);
assert(returning.clarity.q.some(command => command[0] === 'consentv2' && command[1]?.analytics_Storage === 'granted' && command[1]?.ad_Storage === 'denied'));
assert.equal(returning.document.querySelectorAll('script[src="https://connect.facebook.net/en_US/fbevents.js"]').length, 1);
assert.match(privacyPage, /session replays/i);
assert.match(privacyPage, /Meta Pixel/i);
assert.match(privacyPage, /do not send signup email addresses/i);
assert.match(fs.readFileSync(path.join(root, 'assets/homescreen.js'), 'utf8'), /record\('fourth_account_created'\);window\.FOURTH_CLUB_TRACK_SIGNUP/);
assert.match(privacyPage, /hello@thefourth\.club/i);
assert.match(workflow, /cp index\.html privacy\.html styles\.css analytics-consent\.js/);

fresh.close();
declined.close();
returning.close();
console.log('Analytics consent checks passed.');
