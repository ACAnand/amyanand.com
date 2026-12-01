(() => {
  const BIO = "Amy Benner Anand is a Senior Agentic Solutions Global Black Belt at Microsoft, guiding leaders at some of the world's largest retailers as they make AI transformation real. Her focus extends beyond the decision makers and the shiny demos to the people who actually have to incorporate AI into their everyday work. She writes The Work Rewrite, a LinkedIn series exploring the shift from asking AI to delegating work at scale and the role human judgment plays along the way. amyanand.com";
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
    const ALIAS = { '#education': '#ai-literacy', '#crew': '#community' };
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

  const mail = $('#mail');
  const BODY = { 'Speaking': 'Hi Amy,\n\nEvent:\nDate:\nAudience:\n', 'Writing': 'Hi Amy,\n\nI read your piece on:\n', 'Press': 'Hi Amy,\n\nOutlet:\nDeadline:\nThe question:\n', 'Agent stack': 'Hi Amy,\n\nThe assistants I use now:\nWhat I want them to handle:\nWhere my context lives:\n', 'A question': 'Hi Amy,\n\n' };
  $$('input[name="about"]').forEach(i => i.addEventListener('change', () => {
    const v = i.value;
    mail.href = `mailto:amycheree@gmail.com?subject=${encodeURIComponent(v)}&body=${encodeURIComponent(BODY[v])}`;
    mail.textContent = v === 'A question' ? 'Email a question' : `Email about ${v.toLowerCase()}`;
  }));
  $$('[data-about]').forEach(a => a.addEventListener('click', () => {
    const r = $(`input[name="about"][value="${a.dataset.about}"]`);
    if (r) { r.checked = true; r.dispatchEvent(new Event('change')); }
  }));
})();

// Woven hero: the ink Eye draws itself, then seven named silk pieces spiral in and settle onto the rim
(() => {
  const root = document.documentElement;
  const svg = document.getElementById('eye');
  if (!svg || !root.classList.contains('pre') || !svg.animate) { root.classList.remove('pre'); return; }
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const E = 'cubic-bezier(.22,.7,.18,1)';
  const draw = (el, delay, duration, easing = E) => el.animate([{ strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDasharray: 1, strokeDashoffset: 0 }], { delay, duration, easing, fill: 'backwards' });
  // seven silk pieces, each carrying its chapter name, drift in on a slow spiral and ease into the rim
  const HUB = [400, 330], ORDER = [6, 1, 2, 3, 0, 4, 5]; // WORK, TALKS, AI LITERACY, WRITING, PRODUCTS, RECOGNITION, COMMUNITY
  const BOX = [80, 70, 820, 650], N = 26, DUR = 3800, GAP = 320, START = 500;
  const prog = t => t < .22 ? .06 * (t / .22) : .06 + .94 * (1 - Math.pow(1 - (t - .22) / .78, 2.6));
  function path(cx, cy, k) {
    const dx0 = cx - HUB[0], dy0 = cy - HUB[1], rr = Math.hypot(dx0, dy0), a0 = Math.atan2(dy0, dx0);
    const S = (44 + k * 4) * Math.PI / 180;
    let X = 200;
    const at = (s, X) => { const th = a0 - S * s, r = rr + X * Math.pow(s, 1.15); return [HUB[0] + r * Math.cos(th), HUB[1] + r * Math.sin(th), th]; };
    for (; X > -.42 * rr; X -= 8) { const [x, y] = at(1, X); if (x > BOX[0] && x < BOX[2] && y > BOX[1] && y < BOX[3]) break; }
    return t => { const s = 1 - prog(t), [x, y] = at(s, X); return { tx: x - cx, ty: y - cy, rot: -S * s * 180 / Math.PI, s }; };
  }
  const centre = el => el.style.transformOrigin.split(' ').map(parseFloat);
  function play() {
    svg.querySelector('.ink-w').animate([{ transform: 'translateX(-1320px)' }, { transform: 'none' }], { delay: 0, duration: 1900, easing: 'cubic-bezier(.3,.1,.3,1)', fill: 'backwards' });
    $$('.l-legs path', svg).forEach((p, i) => draw(p, 200 + i * 90, 1000));
    $$('.ring', svg).forEach((p, i) => draw(p, 300 + i * 120, 1300));
    $$('.spokes path', svg).forEach((p, i) => draw(p, 450 + (i % 10) * 40 + Math.floor(i / 10) * 25, 900));
    svg.querySelector('.hub').animate([{ opacity: 0 }, { opacity: 1 }], { delay: 400, duration: 500, fill: 'backwards' });
    $$('.frag', svg).forEach(g => {
      const i = +g.dataset.i, k = ORDER.indexOf(i), [cx, cy] = centre(g), f = path(cx, cy, k), delay = START + k * GAP;
      const kf = [], kw = [];
      for (let n = 0; n <= N; n++) {
        const t = n / N, { tx, ty, rot, s } = f(t), flutter = Math.sin(t * Math.PI * 3.2 + k) * 7 * s;
        kf.push({ offset: t, opacity: Math.min(1, t / .1), transform: `translate(${tx.toFixed(1)}px,${ty.toFixed(1)}px) rotate(${(rot + flutter * .5).toFixed(2)}deg) skewX(${flutter.toFixed(2)}deg) scale(${(1 - .2 * Math.pow(s, 1.4)).toFixed(3)})` });
        kw.push({ offset: t, opacity: t < .08 ? t / .08 : t < .6 ? 1 : Math.max(0, 1 - (t - .6) / .28), transform: `translate(${tx.toFixed(1)}px,${ty.toFixed(1)}px)` });
      }
      g.animate(kf, { delay, duration: DUR, easing: 'linear', fill: 'backwards' });
      const w = svg.querySelector(`.w[data-i="${i}"]`);
      if (w) w.animate(kw, { delay, duration: DUR, easing: 'linear', fill: 'backwards' });
    });
    $$('.cap', svg).forEach((c, i) => c.animate([{ opacity: 0 }, { opacity: 1 }], { delay: START + 6 * GAP + DUR - 500 + i * 30, duration: 500, fill: 'backwards' }));
    const end = START + 6 * GAP + DUR;
    const q = document.querySelector('.motto blockquote'), sg = document.querySelector('.motto .sig');
    const pic = document.querySelector('.hero-img');
    [q, pic].forEach(el => el && el.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { delay: end - 300, duration: 1100, easing: E, fill: 'backwards' }));
    if (sg) sg.animate([{ opacity: 0, clipPath: 'inset(0 100% 0 0)' }, { opacity: 1, clipPath: 'inset(0 0 0 0)' }], { delay: end + 500, duration: 1100, easing: 'cubic-bezier(.45,.05,.35,1)', fill: 'backwards' });
    requestAnimationFrame(() => root.classList.remove('pre'));
  }
  let started = false;
  const go = () => { if (!started) { started = true; play(); } };
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); setTimeout(go, 150); } }, { threshold: .35 });
  io.observe(svg);
})();

// Waitlist and updates: sends in place, no page change
(() => {
  const f = document.getElementById('wl');
  if (!f) return;
  const msg = f.querySelector('#wl-msg'), btn = f.querySelector('.wl-b'), email = f.elements.email;
  const ENDPOINT = 'https://formsubmit.co/ajax/amycheree@gmail.com';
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
      msg.textContent = (mode === 'Join the waitlist' ? 'Thank you. You’re on the list, and I’ll be in touch when there’s something to try.' : 'Thank you. I’ll send updates on the tools you picked.') + (beta ? ' I may also reach out about testing early versions.' : '');
    } catch (err) {
      msg.classList.add('err');
      msg.innerHTML = 'That didn’t go through. Please try again, or <a href="mailto:amycheree@gmail.com?subject=Waitlist">email me</a>.';
      btn.disabled = false;
    }
  });
})();
