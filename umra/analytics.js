(function () {
  'use strict';
  if (window.UmraAnalytics) return;
  const consentKey = 'umra-ad-consent-v1';
  const attributionKey = 'umra-attribution-v1';
  const sent = new Set(), visible = new Set(), viewed = new WeakSet(), pending = new Map();
  const keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'placement', 'fbclid'];
  let consent = false, initialized = false, pageSeen = false, pixelId = '';
  let attribution = {};
  try { consent = localStorage.getItem(consentKey) === 'granted'; } catch (_) {}
  function capture() {
    if (!consent) return;
    try {
      attribution = JSON.parse(sessionStorage.getItem(attributionKey) || '{}');
      const params = new URLSearchParams(location.search);
      keys.forEach(key => {
        const value = params.get(key);
        if (value && /^[a-zA-Z0-9_.{} -]{1,200}$/.test(value)) attribution[key] = value;
      });
      sessionStorage.setItem(attributionKey, JSON.stringify(attribution));
      const click = params.get('fbclid');
      if (/^[A-Za-z0-9_-]{1,200}$/.test(click || '')) {
        document.cookie = '_fbc=fb.1.' + Date.now() + '.' + click + '; Max-Age=7776000; path=/; SameSite=Lax; Secure';
      }
    } catch (_) { attribution = {}; }
  }
  function init() {
    if (!consent || !/^\d{5,20}$/.test(pixelId)) return;
    // Meta also reads the browser URL itself; options alone do not sanitize it.
    const safeHash = ['#top','#why','#how','#tariffs','#faq','#lead','#hot','#prep','#trip','#choose','#problem'].includes(location.hash) ? location.hash : '';
    if (location.search || safeHash !== location.hash) history.replaceState(history.state, '', location.pathname + safeHash);
    if (!initialized) {
      // Official asynchronous Meta loader. Nothing is fetched before opt-in.
      !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
        n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
        n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
        t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s);
      }(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
      window.fbq('consent', 'grant');
      window.fbq('set', 'autoConfig', false, pixelId);
      window.fbq('init', pixelId);
      initialized = true;
    } else window.fbq('consent', 'grant');
    if (!pageSeen) { pageSeen = true; track('PageView'); }
    visible.forEach(viewContent);
    pending.forEach(result => lead(result, true));
  }
  function track(name, data = {}, eventId) {
    if (!consent || !initialized || typeof window.fbq !== 'function') return false;
    try {
      if (eventId) window.fbq('track', name, data, {eventID: eventId});
      else window.fbq('track', name, data);
      return true;
    } catch (_) { return false; }
  }
  function lead(result, consentAtSubmit) {
    if (!consentAtSubmit || !consent || result?.ok !== true || result.saved !== true || result.tracking_allowed !== true ||
        !/^[0-9a-f-]{36}$/.test(result.event_id || '')) return;
    if (!initialized) { pending.set(result.event_id, result); return; }
    const key = 'umra-lead-sent:' + result.event_id;
    try { if (sessionStorage.getItem(key)) return; } catch (_) {}
    if (sent.has(result.event_id)) return;
    if (track('Lead', {}, result.event_id)) {
      pending.delete(result.event_id);
      sent.add(result.event_id);
      try { sessionStorage.setItem(key, '1'); } catch (_) {}
    }
  }
  function setConsent(granted) {
    consent = granted === true;
    try { localStorage.setItem(consentKey, consent ? 'granted' : 'denied'); } catch (_) {}
    if (consent) { capture(); init(); }
    else {
      attribution = {};
      pending.clear();
      try { sessionStorage.removeItem(attributionKey); } catch (_) {}
      if (initialized) {
        try { window.fbq('consent', 'revoke'); } catch (_) {}
        // Drop events still waiting for a blocked SDK; never replay on re-grant.
        if (Array.isArray(window.fbq.queue)) {
          window.fbq.queue.length = 0;
          if (!window.fbq.callMethod) initialized = false;
        }
      }
      ['_fbp', '_fbc'].forEach(name => {
        document.cookie = name + '=; Max-Age=0; path=/; SameSite=Lax';
        const parts = location.hostname.split('.');
        for (let i = 0; i < parts.length - 1; i++) document.cookie = name + '=; Max-Age=0; path=/; domain=.' + parts.slice(i).join('.') + '; SameSite=Lax';
      });
    }
    const input = document.querySelector('#adConsent');
    if (input) input.checked = consent;
  }
  function cookie(name) {
    if (!consent) return undefined;
    const value = document.cookie.split('; ').find(row => row.startsWith(name + '='))?.slice(name.length + 1);
    return /^fb\.\d+\.\d{10,13}\.[A-Za-z0-9_-]{1,200}$/.test(value || '') ? value : undefined;
  }
  window.UmraAnalytics = {
    lead, setConsent, track,
    context() { return consent ? {consent: true, attribution: {...attribution}, fbp: cookie('_fbp'), fbc: cookie('_fbc')} : {consent: false}; }
  };
  const input = document.querySelector('#adConsent');
  if (input) { input.checked = consent; input.addEventListener('change', () => setConsent(input.checked)); }
  window.addEventListener?.('storage', event => {
    if (event.key === consentKey) setConsent(event.newValue === 'granted');
  });
  capture();
  fetch('/api/analytics-config', {credentials: 'same-origin'})
    .then(r => r.ok ? r.json() : {})
    .then(config => { pixelId = String(config.pixelId || ''); init(); })
    .catch(() => {});
  document.addEventListener('click', event => {
    const link = event.target.closest?.('[data-phone-link],[data-phone-link2],[data-tg-link]');
    if (link) track('Contact', {channel: link.hasAttribute('data-tg-link') ? 'telegram' : 'phone'});
  });
  function viewContent(element) {
    if (!viewed.has(element) && track('ViewContent')) viewed.add(element);
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
        visible.add(entry.target); viewContent(entry.target);
      } else visible.delete(entry.target);
    }), {threshold: [0.5]});
    document.querySelectorAll('.tariff,.pkg').forEach(el => observer.observe(el));
  }
  // This landing navigates via anchors, not SPA pages. Anchor and language changes
  // deliberately do not create additional PageViews.
})();
