// Privacy-friendly analytics with Umami Cloud: no cookies, no form contents, no email addresses.
// To switch on, paste the Website ID from Umami (Settings > Websites > Edit) below. Leave it empty to switch off.
(() => {
  const UMAMI_ID = 'd8995529-8797-4bec-9e6a-f2ea91d69cde';
  const ok = UMAMI_ID && /(^|\.)amyanand\.com$/.test(location.hostname);
  if (ok) {
    const s = document.createElement('script');
    s.defer = true; s.src = 'https://cloud.umami.is/script.js';
    s.dataset.websiteId = UMAMI_ID;
    s.dataset.domains = 'amyanand.com,www.amyanand.com';
    s.dataset.excludeHash = 'true';      // opening a Thread changes the #hash; count it as an event, not a page view
    s.dataset.excludeSearch = 'true';
    s.dataset.doNotTrack = 'true';       // respect browsers that ask not to be tracked
    document.head.appendChild(s);
  }
  const queue = [];
  const send = (name, data) => {
    if (window.__amyTrack) window.__amyTrack(name, data);   // test hook only
    if (window.umami && umami.track) umami.track(name, data); else if (ok) queue.push([name, data]);
  };
  if (ok) { const t = setInterval(() => { if (window.umami && umami.track) { clearInterval(t); queue.splice(0).forEach(q => umami.track(...q)); } }, 500); setTimeout(() => clearInterval(t), 15000); }

  const BUILDS = { 'the4thwallapp.com': 'The 4th Wall', 'myhousekind.com': 'housekind', 'oculet.ai': 'Oculet', 'cecile-onboarding-joy.lovable.app': 'Cecile' };
  const WORKSHOP_CAL = () => document.querySelector('[data-workshop-follow]')?.getAttribute('href');

  document.addEventListener('amy:thread', e => send('Thread open', { thread: e.detail.thread }));
  document.addEventListener('amy:waitlist', e => send('Waitlist signup', { mode: e.detail.mode }));

  document.addEventListener('click', e => {
    const a = e.target.closest('a'); if (!a) return;
    const thread = a.closest('.ch')?.id || (a.closest('#contact') ? 'contact' : 'top');
    if (a.hasAttribute('data-workshop-follow')) return send('Workshop follow click', { from: thread });
    if (a.dataset.m) return send('Contact option click', { topic: (a.dataset.m.split('|')[1] || 'Email').trim(), from: thread });
    let u; try { u = new URL(a.href, location.href); } catch { return; }
    if (u.origin === location.origin) return;
    const host = u.hostname.replace(/^www\./, '');
    if (BUILDS[host]) return send('Build click', { build: BUILDS[host], from: thread });
    if (host === 'luma.com' || host === 'lu.ma') return send('Workshop event click', { from: thread });
    if (host.endsWith('substack.com') || /linkedin\.com\/(newsletters|pulse)/.test(u.href)) return send('Writing click', { to: host.endsWith('substack.com') ? 'The Human ARC' : 'The Work ReWrite', from: thread });
    if (host === 'linkedin.com' && /\/in\/amybenneranand/.test(u.pathname)) return send('LinkedIn click', { from: thread });
    send('Outbound click', { to: host, from: thread });
  }, true);
})();
