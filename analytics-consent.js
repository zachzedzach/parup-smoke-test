(() => {
  const choiceKey = 'fourth_club_measurement_choice_v2';
  const panel = document.getElementById('analytics-consent');
  const acceptButton = document.getElementById('analytics-accept');
  const declineButton = document.getElementById('analytics-decline');
  const config = window.ROUNDFOLK_CONFIG || window.PARUP_CONFIG || {};
  const campaignStorageKey = 'fourth_club_campaign_params_v1';
  const campaignParams = {};
  const allowedCampaignValue = /^[A-Za-z0-9_.-]{1,80}$/;
  const campaignKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'];

  for (const key of campaignKeys) {
    const value = new URLSearchParams(window.location.search).get(key) || '';
    if (allowedCampaignValue.test(value)) campaignParams[key] = value;
  }
  try {
    const saved = JSON.parse(window.sessionStorage.getItem(campaignStorageKey) || '{}');
    for (const key of campaignKeys) {
      if (!campaignParams[key] && allowedCampaignValue.test(saved[key] || '')) campaignParams[key] = saved[key];
    }
    if (Object.keys(campaignParams).length) window.sessionStorage.setItem(campaignStorageKey, JSON.stringify(campaignParams));
  } catch {}
  window.FOURTH_CLUB_CAMPAIGN_PARAMS = campaignParams;

  function preserveCampaignParams(link) {
    if (!Object.keys(campaignParams).length || !link?.href) return;
    try {
      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      for (const [key, value] of Object.entries(campaignParams)) if (!url.searchParams.has(key)) url.searchParams.set(key, value);
      link.href = `${url.pathname}${url.search}${url.hash}`;
    } catch {}
  }
  document.querySelectorAll('a[href]').forEach(preserveCampaignParams);
  document.addEventListener('click', event => preserveCampaignParams(event.target.closest?.('a[href]')));

  let choice = null;
  let analyticsStarted = false;
  try { choice = window.localStorage.getItem(choiceKey); } catch {}
  window.FOURTH_CLUB_ANALYTICS_ALLOWED = () => choice === 'granted';

  function cleanPageLocation() {
    const query = new URLSearchParams(campaignParams).toString();
    return `${window.location.origin}${window.location.pathname}${query ? `?${query}` : ''}`;
  }

  function removeMeasurementCookies() {
    if (!window.location.hostname.endsWith('thefourth.club')) return;
    const names = document.cookie.split(';').map(cookie => cookie.trim().split('=')[0]);
    const measurementCookies = names.filter(name => /^_(?:ga(?:_|$)|gid$|gat(?:_|$)|clck$|clsk$|fbp$|fbc$)/.test(name));
    for (const name of measurementCookies) {
      document.cookie = `${name}=; Max-Age=0; Path=/; SameSite=Lax; Secure`;
      document.cookie = `${name}=; Max-Age=0; Path=/; Domain=.thefourth.club; SameSite=Lax; Secure`;
    }
  }

  function updateLoadedConsent(granted) {
    if (typeof window.gtag === 'function') {
      window.gtag('consent', 'update', {
        analytics_storage: granted ? 'granted' : 'denied',
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied',
      });
    }
    if (typeof window.clarity === 'function') window.clarity('consentv2', {
      analytics_Storage: granted ? 'granted' : 'denied',
      ad_Storage: 'denied',
    });
    if (typeof window.fbq === 'function') window.fbq('consent', granted ? 'grant' : 'revoke');
    if (!granted) removeMeasurementCookies();
  }

  function startMetaPixel() {
    if (!window.FOURTH_CLUB_ANALYTICS_ALLOWED() || !config.metaPixelId || window.fbq) return;
    (function (f, b, e, v, n, t, s) {
      if (f.fbq) return;
      n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n;
      n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
      t = b.createElement(e); t.async = true; t.src = v;
      s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('consent', 'grant');
    window.fbq('init', String(config.metaPixelId));
    window.fbq('track', 'PageView');
  }
  window.FOURTH_CLUB_TRACK_SIGNUP = () => {
    if (window.FOURTH_CLUB_ANALYTICS_ALLOWED() && typeof window.fbq === 'function') window.fbq('track', 'Lead');
  };

  function startAnalytics() {
    if (!window.FOURTH_CLUB_ANALYTICS_ALLOWED()) return;
    if (!analyticsStarted) {
      analyticsStarted = true;
      if (config.googleAnalyticsId) {
        window.dataLayer = window.dataLayer || [];
        window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
        window.gtag('consent', 'default', {
          analytics_storage: 'denied',
          ad_storage: 'denied',
          ad_user_data: 'denied',
          ad_personalization: 'denied',
        });
        const ga = document.createElement('script');
        ga.async = true;
        ga.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(config.googleAnalyticsId)}`;
        document.head.appendChild(ga);
        window.gtag('consent', 'update', {
          analytics_storage: 'granted',
          ad_storage: 'denied',
          ad_user_data: 'denied',
          ad_personalization: 'denied',
        });
        window.gtag('js', new Date());
        window.gtag('config', config.googleAnalyticsId, {
          send_page_view: false,
          page_location: cleanPageLocation(),
          page_title: document.title,
          allow_google_signals: false,
          allow_ad_personalization_signals: false,
        });
        window.gtag('event', 'page_view', {
          page_location: cleanPageLocation(),
          page_title: document.title,
        });
      }

      if (config.clarityProjectId) {
        (function (c, l, a, r, i, t, y) {
          c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
          t = l.createElement(r);
          t.async = 1;
          t.src = `https://www.clarity.ms/tag/${i}`;
          y = l.getElementsByTagName(r)[0];
          y.parentNode.insertBefore(t, y);
        })(window, document, 'clarity', 'script', config.clarityProjectId);
      }
    }
    updateLoadedConsent(true);
    startMetaPixel();
    if (typeof window.clarity === 'function') {
      for (const [key, value] of Object.entries(campaignParams)) window.clarity('set', key, value);
    }
  }

  function chooseAnalytics(nextChoice) {
    choice = nextChoice;
    try { window.localStorage.setItem(choiceKey, nextChoice); } catch {}
    if (panel) panel.hidden = true;
    if (nextChoice === 'granted') startAnalytics();
    else updateLoadedConsent(false);
  }

  acceptButton?.addEventListener('click', () => chooseAnalytics('granted'));
  declineButton?.addEventListener('click', () => chooseAnalytics('denied'));
  document.addEventListener('click', event => {
    const settingsTrigger = event.target.closest('#privacy-choices, [data-privacy-choices]');
    if (!settingsTrigger) return;
    event.preventDefault();
    if (panel) panel.hidden = false;
    acceptButton?.focus();
  });

  if (window.location.search) {
    const query = new URLSearchParams(campaignParams).toString();
    const cleanUrl = `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`;
    window.history.replaceState(window.history.state, '', cleanUrl);
  }

  if (choice === 'granted') {
    const startAfterPageSetup = () => startAnalytics();
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startAfterPageSetup, { once: true });
    else startAfterPageSetup();
  } else {
    removeMeasurementCookies();
    if (!choice && panel) panel.hidden = false;
  }
})();
