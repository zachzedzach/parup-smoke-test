(() => {
  const heroPhotos = [
    'assets/pexels-golf/pexels-5044298.webp',
    'assets/pexels-golf/pexels-23697954.webp',
    'assets/pexels-golf/pexels-35320710.webp',
    'assets/pexels-golf/pexels-20739659.webp',
    'assets/pexels-golf/pexels-5644644.webp',
    'assets/pexels-golf/pexels-1409004.webp',
    'assets/pexels-golf/pexels-13181047.webp',
    'assets/pexels-golf/pexels-9366573.webp',
    'assets/pexels-golf/pexels-19003911.webp',
    'assets/pexels-golf/pexels-18637322.webp',
    'assets/pexels-golf/pexels-17768939.webp',
    'assets/pexels-golf/pexels-9366512.webp',
    'assets/pexels-golf/pexels-9366561.webp',
    'assets/pexels-golf/pexels-9366517.webp',
    'assets/pexels-golf/pexels-9207390.webp',
    'assets/pexels-golf/pexels-40558711.webp',
    'assets/pexels-golf/pexels-6542471.webp',
    'assets/pexels-golf/pexels-19003912.webp',
    'assets/pexels-golf/pexels-36818362.webp',
    'assets/pexels-golf/pexels-32031154.webp',
    'assets/pexels-golf/pexels-20762260.webp',
    'assets/pexels-golf/pexels-2891910.webp',
    'assets/pexels-golf/pexels-10463465.webp',
    'assets/pexels-golf/pexels-32031151.webp',
    'assets/pexels-golf/pexels-15686437.webp',
    'assets/pexels-golf/pexels-1325668.webp',
    'assets/pexels-golf/pexels-8218726.webp',
    'assets/pexels-golf/pexels-28907788.webp',
    'assets/pexels-golf/pexels-38890587.webp',
    'assets/pexels-golf/pexels-38728231.webp',
  ];
  const photoRotationKey = 'fourth-club-photo-rotation';
  let photoStart = Math.floor(Math.random() * heroPhotos.length);
  try {
    const savedStart = Number.parseInt(localStorage.getItem(photoRotationKey) || '0', 10);
    photoStart = Number.isFinite(savedStart) && savedStart >= 0 ? savedStart % heroPhotos.length : 0;
    localStorage.setItem(photoRotationKey, String((photoStart + 3) % heroPhotos.length));
  } catch {}
  const visitPhotos = Array.from({ length: heroPhotos.length }, (_, index) => heroPhotos[(photoStart + index) % heroPhotos.length]);
  window.FOURTH_CLUB_HERO_IMAGE = visitPhotos[0];

  // The installed preview hides the marketing page, so don't download its hero photo there.
  if (!document.documentElement.classList.contains('homescreen-mode')) {
    document.querySelectorAll('.hero-photo[data-src]').forEach((photo, index) => {
      photo.dataset.src = visitPhotos[index];
      photo.src = photo.dataset.src;
      if (index === 0) {
        photo.fetchPriority = 'high';
        photo.loading = 'eager';
      } else {
        photo.loading = 'lazy';
      }
    });
  }

  const heroCards = [...document.querySelectorAll('.hero-photo-card')];
  heroCards.forEach(card => card.addEventListener('click', () => {
    heroCards.forEach(other => other.setAttribute('aria-pressed', String(other === card)));
  }));

  const openPreviewLink = document.querySelector('.open-app-link');
  const previewDialog = document.getElementById('focused-preview-dialog');
  const previewStage = previewDialog?.querySelector('.focused-preview-stage');
  const previewClose = previewDialog?.querySelector('.focused-preview-close');
  const previewPhone = document.querySelector('.app-preview-stage > .interactive-round');
  const coarsePointer = window.matchMedia('(pointer: coarse)');
  let previewReturnPoint = null;
  let previewScrollY = 0;

  function animatePreview(phone, fromRect, toRect) {
    if (!phone?.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return Promise.resolve();
    const dx = fromRect.left - toRect.left;
    const dy = fromRect.top - toRect.top;
    const sx = fromRect.width / Math.max(toRect.width, 1);
    const sy = fromRect.height / Math.max(toRect.height, 1);
    const start = `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`;
    const frames = [{ transformOrigin: 'top left', transform: start }, { transformOrigin: 'top left', transform: 'none' }];
    const animation = phone.animate(frames, { duration: 560, easing: 'cubic-bezier(.2,.7,.2,1)' });
    return animation.finished.catch(() => {});
  }

  function openFocusedPreview({ mobileTakeover = false } = {}) {
    if (!previewDialog?.showModal || !previewStage || !previewPhone) {
      if (mobileTakeover) window.location.href = '?homescreen=1';
      return;
    }
    const fromRect = previewPhone.getBoundingClientRect();
    previewScrollY = window.scrollY;
    previewReturnPoint = document.createComment('app-preview-return');
    previewPhone.before(previewReturnPoint);
    previewStage.append(previewPhone);
    previewDialog.classList.toggle('is-mobile-takeover', mobileTakeover);
    previewDialog.showModal();
    const toRect = previewPhone.getBoundingClientRect();
    previewDialog.classList.remove('is-taking-over');
    animatePreview(previewPhone, fromRect, toRect).then(() => {
      if (!previewDialog.open) return;
      previewDialog.classList.add('is-taking-over');
      if (mobileTakeover) {
        document.documentElement.classList.add('fullscreen-preview');
        const appHeader = previewPhone.querySelector('.preferences-header');
        if (appHeader && !appHeader.querySelector('.app-exit-preview')) {
          appHeader.insertAdjacentHTML('beforeend', '<button class="app-exit-preview" type="button" data-preview-exit aria-label="Exit full-screen preview">Done</button>');
        }
      }
    });
    if (!mobileTakeover) previewClose?.focus({ preventScroll: true });
  }

  openPreviewLink?.addEventListener('click', event => {
    event.preventDefault();
    openFocusedPreview({ mobileTakeover: coarsePointer.matches });
  });

  previewPhone?.addEventListener('click', event => {
    if (!coarsePointer.matches || previewDialog?.open) return;
    event.preventDefault();
    event.stopPropagation();
    openFocusedPreview({ mobileTakeover: true });
  }, { capture: true });

  function closeFocusedPreview() {
    if (!previewDialog?.open || !previewPhone || !previewReturnPoint?.parentNode) return;
    const fromRect = previewPhone.getBoundingClientRect();
    previewDialog.close();
    document.documentElement.classList.remove('fullscreen-preview');
    previewDialog.classList.remove('is-mobile-takeover', 'is-taking-over');
    previewPhone.querySelector('.app-exit-preview')?.remove();
    previewReturnPoint.parentNode.insertBefore(previewPhone, previewReturnPoint);
    previewReturnPoint.remove();
    previewReturnPoint = null;
    window.scrollTo(0, previewScrollY);
    const toRect = previewPhone.getBoundingClientRect();
    animatePreview(previewPhone, fromRect, toRect);
    openPreviewLink?.focus({ preventScroll: true });
  }

  previewClose?.addEventListener('click', closeFocusedPreview);
  document.addEventListener('click', event => {
    if (event.target.closest('[data-preview-exit]')) {
      closeFocusedPreview();
      return;
    }
    const cta = event.target.closest('[data-preview-download]');
    if (!cta) return;
    event.preventDefault();
    sessionStorage.setItem(ctaClickedKey, 'yes');
    if (sourceField) sourceField.value = 'interactive_preview_get_app';
    track('roundfolk_preview_get_app_clicked', { placement: cta.dataset.previewPlacement || 'profile_or_results' });
    if (storeGate && !storeGate.open) {
      storeGate.showModal();
      track('roundfolk_store_gate_shown', { source: 'interactive_preview_get_app' });
    }
  });
  previewDialog?.addEventListener('cancel', event => { event.preventDefault(); closeFocusedPreview(); });
  previewDialog?.addEventListener('click', event => { if (event.target === previewDialog) closeFocusedPreview(); });

  const heroCopy = document.querySelector('.hero-copy');
  if (heroCopy && window.startAlloWave) window.startAlloWave(heroCopy, '.hero-wave-line');

  const config = window.ROUNDFOLK_CONFIG || window.PARUP_CONFIG || {};
  const forms = [...document.querySelectorAll('.signup-form')];
  const endpoint = String(config.signupEndpoint || '').trim();
  const supabaseUrl = String(config.supabaseUrl || '').trim().replace(/\/+$/, '');
  const supabaseKey = String(config.supabaseKey || '').trim();
  // Also keep each launch signup in Supabase (table website_signups) so the whole team can see the list.
  // Visitors can only insert; a duplicate or failed save never changes what the form shows.
  function saveSignupToSupabase(form) {
    if (!supabaseUrl || !supabaseKey || typeof fetch !== 'function') return;
    if (String(form.querySelector('[name="website"]')?.value || '').trim()) return;
    const email = String(form.querySelector('[name="email"]')?.value || '').trim().toLowerCase();
    if (!email) return;
    const source = String(form.querySelector('[name="source"]')?.value || 'direct').slice(0, 200);
    try {
      fetch(`${supabaseUrl}/rest/v1/website_signups`, {
        method: 'POST',
        keepalive: true,
        headers: { apikey: supabaseKey, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify({ email, source }),
      }).catch(() => {});
    } catch {}
  }
  const sourceField = document.getElementById('signup-source');
  const responseToken = Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, '0')).join('');
  const ctaClickedKey = 'roundfolk_early_access_cta_clicked';
  const olderCtaClickedKey = 'roundfolk_download_cta_clicked';
  const legacyCtaClickedKey = 'parup_download_cta_clicked';
  const storePlatformKey = 'roundfolk_store_badge_platform_clicked';
  const campaignParams = window.FOURTH_CLUB_CAMPAIGN_PARAMS || {};
  const viewedSections = new Set();
  const sentScrollDepths = new Set();
  let visibleSeconds = 0;
  function signupSource(form) {
    const platform = sessionStorage.getItem(storePlatformKey);
    const source = platform ? `store_badge_clicked_${platform}` : sessionStorage.getItem(ctaClickedKey) === 'yes' || sessionStorage.getItem(olderCtaClickedKey) === 'yes' || sessionStorage.getItem(legacyCtaClickedKey) === 'yes' ? 'early_access_button_clicked' : 'direct';
    return [source, ...Object.entries(campaignParams).map(([key, value]) => `${key}=${value}`)].join(';').slice(0, 180);
  }

  function track(name, details = {}) {
    if (typeof window.FOURTH_CLUB_ANALYTICS_ALLOWED === 'function' && !window.FOURTH_CLUB_ANALYTICS_ALLOWED()) return;
    const params = { method: 'The Fourth Club smoke test', early_access_cta_clicked: sessionStorage.getItem(ctaClickedKey) === 'yes' || sessionStorage.getItem(olderCtaClickedKey) === 'yes' || sessionStorage.getItem(legacyCtaClickedKey) === 'yes', ...details, ...campaignParams };
    if (typeof window.gtag === 'function') {
      const gaEvents = {
        roundfolk_preview_get_app_clicked: ['launch_cta_click', { button_placement: 'interactive_preview', content_type: 'launch_cta' }],
        roundfolk_store_badge_clicked: ['launch_cta_click', { button_placement: 'store_badge', content_type: 'launch_cta', store_platform: details.store_platform || 'unknown' }],
        roundfolk_early_access_cta_clicked: ['launch_cta_click', { button_placement: 'early_access', content_type: 'launch_cta' }],
        roundfolk_signup_started: ['launch_signup_start', { form_location: details.signup_location || 'unknown' }],
        roundfolk_signup_completed: ['generate_lead', { form_location: details.signup_location || 'unknown', method: 'email' }],
        roundfolk_signup_duplicate: ['launch_signup_duplicate', {}],
        roundfolk_signup_failed: ['launch_signup_failed', {}],
        roundfolk_section_viewed: ['section_view', { section_id: details.section_id || '' }],
        roundfolk_scroll_depth: ['scroll_depth', { percent_scrolled: details.percent || 0 }],
        roundfolk_visible_time: ['engaged_time', { seconds_visible: details.seconds || 0 }],
      };
      const [eventName, eventParams] = gaEvents[name] || [name, {}];
      window.gtag('event', eventName, { ...eventParams, ...campaignParams });
    }
    if (typeof window.clarity === 'function') window.clarity('event', name);
  }

  const storeGate = document.getElementById('store-gate');
  document.querySelectorAll('[data-store-platform]').forEach(button => button.addEventListener('click', () => {
    const platform = button.dataset.storePlatform || 'unknown';
    sessionStorage.setItem(`roundfolk_store_badge_clicked_${platform}`, 'yes');
    sessionStorage.setItem(storePlatformKey, platform);
    forms.forEach(form => { const field = form.querySelector('[name="source"]'); if (field) field.value = signupSource(form); });
    track('roundfolk_store_badge_clicked', { store_platform: platform });
    if (storeGate && !storeGate.open) { storeGate.showModal(); track('roundfolk_store_gate_shown', { store_platform: platform }); }
  }));
  storeGate?.querySelector('.gate-close')?.addEventListener('click', () => storeGate.close());

  if (!forms.length) return;
  forms.forEach(form => {
    const source = form.querySelector('[name="source"]');
    const status = form.querySelector('.form-status');
    const submit = form.querySelector('button[type="submit"]');
    const frame = document.getElementById(form.getAttribute('target'));
    const tokenField = form.querySelector('[name="response_token"]');
    let responseTimer;
    if (source) source.value = signupSource(form);
    if (tokenField) tokenField.value = responseToken;
    if (endpoint) { form.action = endpoint; if (submit) submit.disabled = false; if (status) status.textContent = ''; }
    else if (submit) submit.disabled = true;
    form.addEventListener('submit', event => {
      if (!endpoint) { event.preventDefault(); if (status) status.textContent = 'The signup form is being connected.'; return; }
      if (!form.reportValidity()) { event.preventDefault(); return; }
      saveSignupToSupabase(form);
      if (submit) submit.disabled = true;
      if (status) status.textContent = 'Sending your signup…';
      window.clearTimeout(responseTimer);
      responseTimer = window.setTimeout(() => {
        if (submit) submit.disabled = false;
        if (status) status.textContent = 'We couldn’t confirm the response. If you submitted, your email may already be on the list. Please wait a moment before trying again.';
      }, 20000);
      track('roundfolk_signup_started', { signup_location: 'launch_dialog' });
    });
    if (!frame) return;
    window.addEventListener('message', event => {
      // Apps Script posts from an internal response frame, which can differ from the named form iframe.
      // Accept only its known hosts, this page's one-time response token, and the narrow signup schema.
      const host = (() => { try { return new URL(event.origin).hostname; } catch { return ''; } })();
      const trustedOrigin = host === 'script.google.com' || host === 'script.googleusercontent.com' || host.endsWith('-script.googleusercontent.com');
      if (!trustedOrigin || event.data?.responseToken !== responseToken || !['parup-signup', 'roundfolk-signup'].includes(event.data?.type) || !['success', 'duplicate', 'error', 'ignored'].includes(event.data?.status)) return;
      window.clearTimeout(responseTimer);
      if (event.data.status === 'success') { form.reset(); if (submit) submit.disabled = false; if (status) status.textContent = 'You’re on the list. We’ll be in touch when The Fourth Club is ready.'; track('roundfolk_signup_completed', { signup_location: 'launch_dialog' }); window.FOURTH_CLUB_TRACK_SIGNUP?.(); }
      else if (event.data.status === 'duplicate') { if (submit) submit.disabled = false; if (status) status.textContent = 'You’re already on the list. We’ll be in touch when The Fourth Club is ready.'; track('roundfolk_signup_duplicate'); }
      else if (event.data.status === 'ignored') { if (submit) submit.disabled = false; if (status) status.textContent = 'Please try again.'; }
      else { if (submit) submit.disabled = false; if (status) status.textContent = 'We could not save that signup. Please check your connection and try again.'; track('roundfolk_signup_failed'); }
    });
  });
  document.querySelectorAll('[data-early-access-cta]').forEach(link => link.addEventListener('click', () => {
    sessionStorage.setItem(ctaClickedKey, 'yes');
    forms.forEach(form => { const field = form.querySelector('[name="source"]'); if (field) field.value = signupSource(form); });
    track('roundfolk_early_access_cta_clicked');
  }));
  const sectionObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting || viewedSections.has(entry.target.id)) return;
    viewedSections.add(entry.target.id);
    track('roundfolk_section_viewed', { section_id: entry.target.id, section_name: entry.target.dataset.analyticsName || entry.target.id });
  }), { threshold: 0.5 });
  document.querySelectorAll('main > section[id]').forEach(section => sectionObserver.observe(section));
  window.addEventListener('scroll', () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollable <= 0) return;
    const depth = Math.min(100, Math.round((window.scrollY / scrollable) * 100));
    [25, 50, 75, 90].forEach(threshold => { if (depth >= threshold && !sentScrollDepths.has(threshold)) { sentScrollDepths.add(threshold); track('roundfolk_scroll_depth', { percent: threshold }); } });
  }, { passive: true });
  window.setInterval(() => { if (document.visibilityState === 'visible') { visibleSeconds++; if ([10, 30, 60].includes(visibleSeconds)) track('roundfolk_visible_time', { seconds: visibleSeconds }); } }, 1000);
})();
