// Email shield: the address is assembled in the browser, so it never appears as plain text in the page
const amyMail = (subject, body) => {
  const a = ['ycheree', 'am'].reverse().join('') + String.fromCharCode(64) + ['gmail', 'com'].join('.');
  let q = 'subject=' + encodeURIComponent(subject || 'AmyAnand.com Inquiry | A question');
  if (body) q += '&body=' + encodeURIComponent(body);
  return 'mai' + 'lto:' + a + '?' + q;
};
document.querySelectorAll('a[data-m]').forEach(a => { a.href = amyMail(a.dataset.m, a.dataset.b); });

(() => {
  const BIO = "Amy Benner Anand is a Senior Agentic Solutions Global Black Belt at Microsoft, guiding leaders at some of the world's largest retailers as they make AI transformation real. Her focus extends beyond the decision makers and the shiny demos to the people who actually have to incorporate AI into their everyday work. She writes The Work ReWrite, a LinkedIn series exploring the shift from asking AI to delegating work at scale and the role human judgment plays along the way. amyanand.com";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const chapters = $$('.ch');

  function setOpen(ch, open) {
    const btn = $('.ch-btn', ch), p = $('.ch-p', ch);
    btn.setAttribute('aria-expanded', String(open));
    if (open) p.removeAttribute('hidden'); else p.setAttribute('hidden', 'until-found');
    const sw = $(`.bar-swatches a[href="#${ch.id}"]`);
    if (sw) sw.setAttribute('aria-current', String(open));
  }
  function openOnly(ch, scroll) {
    if (ch.querySelector('.ch-btn').getAttribute('aria-expanded') !== 'true') document.dispatchEvent(new CustomEvent('amy:thread', { detail: { thread: ch.id } }));
    chapters.forEach(c => setOpen(c, c === ch));
    if (scroll) requestAnimationFrame(() => ch.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }));
    try { history.replaceState(null, '', '#' + ch.id); } catch {}
  }
  chapters.forEach(ch => {
    const btn = $('.ch-btn', ch);
    btn.addEventListener('click', () => {
      if (btn.getAttribute('aria-expanded') === 'true') { setOpen(ch, false); try { history.replaceState(null, '', '#index'); } catch {} }
      else openOnly(ch, true);
    });
    $('.ch-p', ch).addEventListener('beforematch', () => openOnly(ch, false));
  });
  function fromHash() {
    const ALIAS = { '#education': '#ai-literacy', '#crew': '#how-i-work', '#how': '#how-i-work', '#agents': '#how-i-work' };
    const h = ALIAS[location.hash] || location.hash;
    const ch = chapters.find(c => '#' + c.id === h);
    if (ch) openOnly(ch, true);
  }
  addEventListener('hashchange', fromHash);
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    const ch = chapters.find(c => '#' + c.id === a.getAttribute('href'));
    if (ch) { e.preventDefault(); openOnly(ch, true); }
  });
  fromHash();

  // hover peek on closed chapters
  const peek = $('#peek');
  if (matchMedia('(hover: hover) and (min-width: 901px)').matches && !reduce) {
    chapters.forEach(ch => {
      const btn = $('.ch-btn', ch);
      btn.addEventListener('pointerenter', () => { if (btn.getAttribute('aria-expanded') === 'true' || !ch.dataset.peek) return; peek.src = ch.dataset.peek; peek.classList.add('on'); });
      btn.addEventListener('pointermove', e => { peek.style.left = e.clientX + 'px'; peek.style.top = e.clientY + 'px'; });
      btn.addEventListener('pointerleave', () => peek.classList.remove('on'));
      btn.addEventListener('click', () => peek.classList.remove('on'));
    });
  }

  async function copyText(t) {
    try { await navigator.clipboard.writeText(t); return true; }
    catch { const ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); const ok = document.execCommand('copy'); ta.remove(); return ok; }
  }
  $('#copyBio').addEventListener('click', async () => {
    const ok = await copyText(BIO);
    $('#bioNote').textContent = ok ? 'Bio copied, ready to paste.' : BIO;
  });

  
  new IntersectionObserver(([e]) => document.body.classList.toggle('scrolled', !e.isIntersecting)).observe($('#h1'));

  // Write to Amy: each topic is a mailto link built by amyMail. The agent stack button elsewhere lands on its row.
  $$('[data-about]').forEach(a => a.addEventListener('click', () => {
    const t = $('#cx-agent'); if (t) setTimeout(() => t.focus({ preventScroll: true }), 450);
  }));
})();

// Woven hero: the ink Eye draws itself, then eight named silk pieces spiral in and settle onto the rim
(() => {
  const root = document.documentElement;
  const svg = document.getElementById('eye');
  if (!svg || !root.classList.contains('pre') || !svg.animate) { root.classList.remove('pre'); return; }
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const E = 'cubic-bezier(.22,.7,.18,1)';
  const draw = (el, delay, duration, easing = E) => el.animate([{ strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDasharray: 1, strokeDashoffset: 0 }], { delay, duration, easing, fill: 'backwards' });
  // eight silk pieces, each carrying its chapter name, drift in on a slow spiral and ease into the rim
  const HUB = [400, 330], ORDER = [6, 1, 2, 3, 0, 4, 7, 5]; // WORK, TALKS, AI LITERACY, WRITING, PRODUCTS, RECOGNITION, HOW I WORK, COMMUNITY
  const BOX = [80, 70, 820, 650], N = 96, DUR = 3800, GAP = 320, START = 500;
  // one continuous ease: a soft start, then a long unhurried settle (no change of speed partway through)
  const bez = (p1x, p1y, p2x, p2y) => x => { let lo = 0, hi = 1, t = x; for (let n = 0; n < 24; n++) { t = (lo + hi) / 2; const bx = 3 * (1 - t) * (1 - t) * t * p1x + 3 * (1 - t) * t * t * p2x + t * t * t; if (bx < x) lo = t; else hi = t; } return 3 * (1 - t) * (1 - t) * t * p1y + 3 * (1 - t) * t * t * p2y + t * t * t; };
  const prog = bez(.38, .04, .16, 1);
  function path(cx, cy, k) {
    const dx0 = cx - HUB[0], dy0 = cy - HUB[1], rr = Math.hypot(dx0, dy0), a0 = Math.atan2(dy0, dx0);
    const S = (44 + k * 4) * Math.PI / 180;
    let X = 200;
    const at = (s, X) => { const th = a0 - S * s, r = rr + X * Math.pow(s, 1.15); return [HUB[0] + r * Math.cos(th), HUB[1] + r * Math.sin(th), th]; };
    for (; X > -.42 * rr; X -= 8) { const [x, y] = at(1, X); if (x > BOX[0] && x < BOX[2] && y > BOX[1] && y < BOX[3]) break; }
    return t => { const s = 1 - prog(t), [x, y] = at(s, X); return { tx: x - cx, ty: y - cy, rot: -S * s * 180 / Math.PI, s }; };
  }
  const centre = el => el.style.transformOrigin.split(' ').map(parseFloat);
  // the silk pieces move on their own layer above the drawing, so the browser glides them instead of redrawing the whole Eye each frame
  const NS = 'http://www.w3.org/2000/svg', VB = svg.viewBox.baseVal, art = svg.parentElement;
  const ov = document.createElement('div'); ov.className = 'silk-ov'; ov.setAttribute('aria-hidden', 'true');
  const pieces = [];
  $$('.frag', svg).forEach(g => {
    const im = g.querySelector('image'), x = +im.getAttribute('x'), y = +im.getAttribute('y'), w = +im.getAttribute('width'), h = +im.getAttribute('height'), [cx, cy] = centre(g);
    // carry over any placement inside the piece (the emerald is a mirrored, rotated copy)
    let m = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
    const inner = im.parentNode !== g ? im.parentNode : null, t = inner && inner.transform && inner.transform.baseVal.consolidate();
    if (t) { const q = t.matrix; m = { a: q.a, b: q.b, c: q.c, d: q.d, e: q.e, f: q.f }; }
    const fr = document.createElement('div'); fr.className = 'frag';
    Object.assign(fr.dataset, { i: g.dataset.i, cx, cy });
    const el = new Image(); el.src = im.getAttribute('href'); el.alt = ''; el.decoding = 'async';
    fr.appendChild(el); ov.appendChild(fr); g.remove();
    pieces.push({ fr, el, x, y, w, h, cx, cy, m });
  });
  const top = document.createElementNS(NS, 'svg'); top.setAttribute('class', 'silk-top'); top.setAttribute('viewBox', `${VB.x} ${VB.y} ${VB.width} ${VB.height}`);
  ['.l-words', '.l-caps', '.hub'].forEach(q => { const n = svg.querySelector(q); if (n) top.appendChild(n); });
  ov.appendChild(top); art.appendChild(ov);
  let K = 1;
  // pieces are laid out at their real on-screen size, so the silk stays as sharp as the drawing
  const fit = () => {
    const r = svg.getBoundingClientRect(), ra = art.getBoundingClientRect(), k = Math.min(r.width / VB.width, r.height / VB.height) || 0;
    if (!k) return; K = k;
    ov.style.transform = `translate(${(r.left - ra.left + (r.width - VB.width * k) / 2).toFixed(2)}px,${(r.top - ra.top + (r.height - VB.height * k) / 2).toFixed(2)}px)`;
    ov.style.width = VB.width * k + 'px'; ov.style.height = VB.height * k + 'px';
    top.setAttribute('width', VB.width * k); top.setAttribute('height', VB.height * k);
    pieces.forEach(({ fr, el, x, y, w, h, cx, cy, m }) => {
      fr.style.transformOrigin = `${((cx - VB.x) * k).toFixed(2)}px ${((cy - VB.y) * k).toFixed(2)}px`;
      Object.assign(el.style, { width: w * k + 'px', height: h * k + 'px', transform: `translate(${-VB.x * k}px,${-VB.y * k}px) matrix(${m.a},${m.b},${m.c},${m.d},${m.e * k},${m.f * k}) translate(${x * k}px,${y * k}px)` });
    });
  };
  fit(); if (window.ResizeObserver) new ResizeObserver(fit).observe(svg); else addEventListener('resize', fit);
  function play() {
    svg.querySelector('.ink-w').animate([{ transform: 'translateX(-1320px)' }, { transform: 'none' }], { delay: 0, duration: 1900, easing: 'cubic-bezier(.3,.1,.3,1)', fill: 'backwards' });
    $$('.l-legs path', svg).forEach((p, i) => draw(p, 200 + i * 90, 1000));
    $$('.ring', svg).forEach((p, i) => draw(p, 300 + i * 120, 1300));
    $$('.spokes path', svg).forEach((p, i) => draw(p, 450 + (i % 10) * 40 + Math.floor(i / 10) * 25, 900));
    ov.querySelector('.hub').animate([{ opacity: 0 }, { opacity: 1 }], { delay: 400, duration: 500, fill: 'backwards' });
    $$('.frag', ov).forEach(g => {
      const i = +g.dataset.i, k = ORDER.indexOf(i), cx = +g.dataset.cx, cy = +g.dataset.cy, f = path(cx, cy, k), delay = START + k * GAP;
      const kf = [], kw = [];
      for (let n = 0; n <= N; n++) {
        const t = n / N, { tx, ty, rot, s } = f(t);
        kf.push({ offset: t, opacity: Math.min(1, t / .1), transform: `translate3d(${(tx * K).toFixed(2)}px,${(ty * K).toFixed(2)}px,0) rotate(${rot.toFixed(3)}deg) scale(${(1 - .2 * Math.pow(s, 1.4)).toFixed(4)})` });
        kw.push({ offset: t, opacity: t < .08 ? t / .08 : t < .6 ? 1 : Math.max(0, 1 - (t - .6) / .28), transform: `translate(${tx.toFixed(2)}px,${ty.toFixed(2)}px)` });
      }
      g.style.willChange = 'transform,opacity';
      g.animate(kf, { delay, duration: DUR, easing: 'linear', fill: 'backwards' }).finished.then(() => { g.style.willChange = 'auto'; }).catch(() => {});
      const w = ov.querySelector(`.w[data-i="${i}"]`);
      if (w) w.animate(kw, { delay, duration: DUR, easing: 'linear', fill: 'backwards' });
    });
    $$('.cap', ov).forEach((c, i) => c.animate([{ opacity: 0 }, { opacity: 1 }], { delay: START + (ORDER.length - 1) * GAP + DUR - 500 + i * 30, duration: 500, fill: 'backwards' }));
    const end = START + (ORDER.length - 1) * GAP + DUR;
    // the sky fades in gently while the last pieces settle into the rim
    const sky = document.querySelector('.hero-sky');
    if (sky) sky.animate([{ opacity: 0 }, { opacity: 1 }], { delay: START + 3 * GAP + DUR * .45, duration: 3400, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'backwards' });
    const q = document.querySelector('.motto blockquote'), sg = document.querySelector('.motto .sig');
    // quote, signature and portrait fade in as the thread reaches them (see thread script)
    document.dispatchEvent(new CustomEvent('silk:play', { detail: { end } }));
    requestAnimationFrame(() => root.classList.remove('pre'));
  }
  let started = false;
  const ready = Promise.all($$('.frag img', ov).map(i => i.decode().catch(() => {})));
  const go = () => { if (!started) { started = true; ready.then(play); } };
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); setTimeout(go, 150); } }, { threshold: .35 });
  io.observe(svg);
})();

// Waitlist and updates: sends in place, no page change
(() => {
  const f = document.getElementById('wl');
  if (!f) return;
  const msg = f.querySelector('#wl-msg'), btn = f.querySelector('.wl-b'), email = f.elements.email;
  const ENDPOINT = 'https://formsubmit.co/ajax/' + amyMail('').slice(7).split('?')[0];
  f.addEventListener('submit', async e => {
    e.preventDefault();
    msg.classList.remove('err');
    if (f.elements._honey.value) return;
    if (!email.value.trim() || !email.checkValidity()) {
      email.setAttribute('aria-invalid', 'true'); msg.classList.add('err');
      msg.textContent = 'Please add a valid email address.'; email.focus(); return;
    }
    email.removeAttribute('aria-invalid');
    const tools = [...f.querySelectorAll('input[name=tools]:checked')].map(i => i.value);
    const mode = f.querySelector('input[name=mode]:checked').value;
    const beta = f.elements.beta && f.elements.beta.checked;
    const list = tools.length ? tools.join(', ') : 'Any';
    const data = { email: email.value.trim(), request: mode, beta_tester: beta ? 'Yes, open to early versions and feedback' : 'No', tools: list, comment: f.elements.comment.value.trim() || '(none)', _subject: `${beta ? 'Beta tester · ' : ''}${mode}: ${tools.join(', ') || 'any tool'}`, _template: 'table', _captcha: 'false' };
    btn.disabled = true; msg.textContent = 'Sending…';
    try {
      const ac = new AbortController(), to = setTimeout(() => ac.abort(), 20000);
      const r = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data), signal: ac.signal }).finally(() => clearTimeout(to));
      const j = await r.json().catch(() => ({}));
      if (!r.ok || String(j.success) !== 'true') throw new Error(j.message || r.status);
      f.classList.add('done');
      document.dispatchEvent(new CustomEvent('amy:waitlist', { detail: { mode } }));
      msg.textContent = (mode === 'Join the waitlist' ? 'Thank you. You’re on the list, and I’ll be in touch when there’s something to try.' : 'Thank you. I’ll send updates on the tools you picked.') + (beta ? ' I may also reach out about testing early versions.' : '');
    } catch (err) {
      msg.classList.add('err');
      msg.innerHTML = 'That didn’t go through. Please try again, or <a href="' + amyMail('AmyAnand.com Inquiry | Waitlist') + '">email me</a>.';
      btn.disabled = false;
    }
  });
})();

// Pull-up threads: the hero holds still once it is fully in view, and the threads panel rises over it with ordinary scrolling
(() => {
  const root = document.documentElement, hero = document.querySelector('.hero'), bar = document.querySelector('.bar'), idx = document.getElementById('index'), tab = idx && idx.querySelector('.pull-tab');
  if (!hero || !idx || !tab || !window.CSS || !CSS.supports('position', 'sticky')) return;
  root.classList.add('pullup');
  const set = () => {
    const b = bar ? bar.offsetHeight : 0, vh = window.innerHeight;
    root.style.setProperty('--bar-h', b + 'px');
    root.style.setProperty('--hero-top', Math.min(b, vh - hero.offsetHeight) + 'px');
  };
  let raf = 0;
  const peek = () => { raf = 0; tab.classList.toggle('is-peek', idx.getBoundingClientRect().top > window.innerHeight); };
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(peek); };
  set(); peek();
  addEventListener('resize', () => { set(); onScroll(); }, { passive: true });
  addEventListener('scroll', onScroll, { passive: true });
  if (window.ResizeObserver) new ResizeObserver(() => { set(); onScroll(); }).observe(hero);
  tab.addEventListener('click', e => { e.preventDefault(); const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; window.scrollTo({ top: idx.getBoundingClientRect().top + scrollY - (bar ? bar.offsetHeight : 0), behavior: reduce ? 'auto' : 'smooth' }); });
})();

// Sky reaches up to the header: tell it how far the drawing sits below the top of the hero
(() => {
  const hero = document.querySelector('.hero'), art = document.querySelector('.hero-art');
  if (!hero || !art) return;
  const set = () => art.style.setProperty('--art-dy', Math.max(0, art.getBoundingClientRect().top - hero.getBoundingClientRect().top) + 'px');
  set(); if (window.ResizeObserver) new ResizeObserver(set).observe(hero); else addEventListener('resize', set);
})();

// The divider beneath the portrait is a fine silk thread that unwinds from the finished wheel
(() => {
  const NS = 'http://www.w3.org/2000/svg', root = document.documentElement;
  const hero = document.querySelector('.hero'), sign = document.querySelector('.hero-sign'), eye = document.getElementById('eye');
  if (!hero || !sign || !eye || !eye.getScreenCTM) { root.classList.add('no-thread'); root.classList.remove('thr-wait'); return; }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'thread'); svg.setAttribute('aria-hidden', 'true');
  hero.insertBefore(svg, hero.firstChild);
  let waiting = root.classList.contains('pre') && !reduce, mpath = null;
  if (!waiting) root.classList.remove('thr-wait');
  const qEl = sign.querySelector('.motto blockquote'), sgEl = sign.querySelector('.motto .sig'), imEl = sign.querySelector('.hero-img');
  let fr = { q: 0, im: .8 };
  const EASE = 'cubic-bezier(.4,0,.2,1)';
  const reveal = el => { if (!el || el.dataset.shown) return; el.dataset.shown = '1'; el.style.opacity = '1'; el.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 900, easing: EASE }); };
  const writeSig = () => { if (!sgEl || sgEl.dataset.shown) return; sgEl.dataset.shown = '1'; sgEl.style.opacity = '1'; sgEl.animate([{ opacity: 0, clipPath: 'inset(0 100% 0 0)' }, { opacity: 1, clipPath: 'inset(0 0 0 0)' }], { delay: 350, duration: 900, easing: 'cubic-bezier(.45,.05,.35,1)', fill: 'backwards' }); };
  const showAll = () => root.classList.remove('thr-wait');
  // a small, repeatable irregularity so the thread looks spun rather than ruled
  const rnd = (n => () => (n = (n * 16807) % 2147483647) / 2147483647)(7);
  const noise = []; for (let i = 0; i < 64; i++) noise.push(rnd() * 2 - 1);
  const nz = t => { const x = t * 63, i = Math.floor(x), f = x - i, a = noise[i], b = noise[Math.min(63, i + 1)]; return a + (b - a) * (f * f * (3 - 2 * f)); };
  function build() {
    const H = hero.getBoundingClientRect(), S = sign.getBoundingClientRect();
    svg.setAttribute('viewBox', `0 0 ${H.width} ${H.height}`);
    const y = S.bottom - H.top - .5, xl = S.left - H.left, xr = S.right - H.left;
    const stacked = matchMedia('(max-width: 900px)').matches;
    const pts = [];
    if (!stacked) {
      // leave the silk rim a little below three o'clock, drape down past the river and settle along the divider
      const m = eye.getScreenCTM(), a = 52 * Math.PI / 180;
      const p = new DOMPoint(400 + 232 * Math.cos(a), 330 + 232 * Math.sin(a)).matrixTransform(m);
      const x0 = p.x - H.left, y0 = p.y - H.top;
      const c1 = [x0 + (xl - x0) * .06, y0 + (y - y0) * .8], c2 = [x0 + (xl - x0) * .38, y + 1.2], e = [xl + 6, y];
      for (let i = 0; i <= 90; i++) { const t = i / 90, u = 1 - t; pts.push([u*u*u*x0 + 3*u*u*t*c1[0] + 3*u*t*t*c2[0] + t*t*t*e[0], u*u*u*y0 + 3*u*u*t*c1[1] + 3*u*t*t*c2[1] + t*t*t*e[1]]); }
    } else pts.push([xl - 2, y + .6]);
    for (let i = 1; i <= 110; i++) { const t = i / 110, x = xl + 6 + (xr - xl - 6) * t; pts.push([x, y + Math.sin(t * 7.3) * .35 + nz(t) * .45]); }
    // arc length for the taper
    const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = L[L.length - 1], tl = stacked ? 40 : 70;
    const width = (s) => { const k = s / total, head = Math.min(1, s / tl), tail = Math.min(1, (total - s) / (total * .22)); return (stacked ? 1.5 : 1.65) * (.35 + .65 * Math.pow(head, .8)) * Math.pow(Math.max(0, tail), .7) * (1 + .18 * nz(k * .9 + .05)); };
    const off = (sgn, amp, ph) => pts.map((q, i) => { const j = Math.max(1, Math.min(pts.length - 2, i)), dx = pts[j + 1][0] - pts[j - 1][0], dy = pts[j + 1][1] - pts[j - 1][1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, w = width(L[i]) / 2; const o = sgn * w + amp * Math.sin(L[i] / 9 + ph) * w; return [q[0] + nx * o, q[1] + ny * o]; });
    const up = off(1, 0, 0), dn = off(-1, 0, 0).reverse();
    const P = a => a.map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('');
    const center = P(pts);
    const g1 = P(off(0, .8, 0)), g2 = P(off(0, -.75, 2.1));
    // a few frayed fibres where the thread ends beneath the portrait
    const end = pts[pts.length - 1];
    { const T = L[L.length - 1] || 1, base = pts.length - 111, H0 = H.left;
      const at = (el, k) => { if (!el) return 0; const r = el.getBoundingClientRect(), x = r.left - H0 + r.width * k; for (let i = Math.max(0, base); i < pts.length; i++) if (pts[i][0] >= x) return L[i] / T; return 1; };
      fr = { q: at(qEl, .15), im: at(imEl, .2) }; }
    let fray = ''; [[-14, -1.6], [-9, 1.4], [-20, .4]].forEach(([dx, dy]) => { fray += `M${(end[0] + dx).toFixed(1)} ${(end[1]).toFixed(1)}q${(-dx * .5).toFixed(1)} ${(dy * .3).toFixed(1)} ${(-dx + 5).toFixed(1)} ${dy.toFixed(1)}`; });
    svg.innerHTML = `<defs><mask id="thr-m" maskUnits="userSpaceOnUse" x="0" y="0" width="${H.width}" height="${H.height}"><path class="thr-draw" d="${center}" fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1"/></mask></defs>
      <g mask="url(#thr-m)">
        <path d="${P(up)}${P(dn).replace('M', 'L')}Z" fill="#7d9fb8"/>
        <path d="${P(up)}" fill="none" stroke="#5f8099" stroke-width=".35" opacity=".55"/>
        <path d="${g1}" fill="none" stroke="#c9a456" stroke-width=".45" stroke-dasharray="14 9 5 12" opacity=".75"/>
        <path d="${g2}" fill="none" stroke="#d8b766" stroke-width=".35" stroke-dasharray="6 15 11 8" opacity=".6"/>
        <path d="${fray}" fill="none" stroke="#7d9fb8" stroke-width=".4" opacity=".7"/>
        <path d="${fray}" fill="none" stroke="#c9a456" stroke-width=".3" opacity=".5" transform="translate(0 .6)"/>
      </g>`;
    mpath = svg.querySelector('.thr-draw');
    mpath.style.strokeDashoffset = waiting ? '1' : '0';
  }
  build();
  let raf = 0; const rebuild = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(build); };
  if (window.ResizeObserver) { const ro = new ResizeObserver(rebuild); ro.observe(hero); ro.observe(eye); } else addEventListener('resize', rebuild);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(rebuild);
  const stacked = matchMedia('(max-width:900px)');
  let queued = false;
  const drawIn = delay => { if (!waiting || queued) return; queued = true; setTimeout(() => { waiting = false; if (!mpath) { showAll(); return; } const a = mpath.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 1700, easing: 'cubic-bezier(.4,.1,.3,1)', fill: 'forwards' }); const tick = () => { const p = a.effect.getComputedTiming().progress; const done = p == null || a.playState === 'finished'; if (done || p >= fr.q) { reveal(qEl); writeSig(); } if (done || p >= fr.im) reveal(imEl); if (!done && !(imEl && imEl.dataset.shown && qEl && qEl.dataset.shown)) requestAnimationFrame(tick); }; requestAnimationFrame(tick); a.finished.then(() => { if (mpath) mpath.style.strokeDashoffset = '0'; }).catch(() => {}); }, delay); };
  // desktop: the thread leaves the wheel as it completes. Mobile: the quote sits above the wheel, so it starts soon after load
  if (waiting && stacked.matches) { const kick = () => drawIn(700); if (document.readyState === 'complete') kick(); else addEventListener('load', kick, { once: true }); }
  document.addEventListener('silk:play', e => { if (stacked.matches) return; const d = (e.detail && e.detail.end) || 6500; drawIn(Math.max(0, d - 2600)); });
  // if the wheel never plays (hidden tab, older browser), show the thread after a while anyway
  setTimeout(() => { if (waiting) { waiting = false; if (mpath) mpath.style.strokeDashoffset = '0'; showAll(); } }, 15000);
})();
