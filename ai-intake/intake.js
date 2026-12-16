/* What would make next week easier? A short working session.
   Answers live only in this page's memory. Nothing goes to analytics, cookies,
   localStorage or the URL. Answers leave the page only if the owner chooses
   "Send Amy my answers" and CONFIG.endpoint is set. */
(() => {
  const CONFIG = {
    endpoint: document.querySelector('meta[name="intake-endpoint"]')?.content || '',  // submit Worker URL. Empty = preview mode.
    exampleInbox: 'hello@amyanand.com'  // business inbox for optional redacted examples.
  };
  const PREVIEW = !CONFIG.endpoint;

  /* ---------- line drawings ---------- */
  const ART = {
    childcare: '<rect x="9" y="35" width="19" height="19" rx="2"/><path d="M13 35l5.5-11 5.5 11"/><path d="M15 50l3.5-9 3.5 9M16.2 47h4.6"/><rect x="31" y="39" width="15" height="15" rx="2"/><circle cx="38.5" cy="46.5" r="2.6"/><path d="M48 54h8M51 20a5 5 0 1 0 0 .1M51 11v3M51 26v3M42 20h3M57 20h3"/>',
    restaurant: '<circle cx="33" cy="35" r="14"/><circle cx="33" cy="35" r="8.5"/><path d="M8 17v9a3.2 3.2 0 0 0 3 3.2V53M5.5 17v8M10.5 17v8"/><path d="M57 17c-4 2.4-5 8-5 13.5h5V53"/>',
    retail: '<path d="M14 25h36l-3.2 29H17.2z"/><path d="M24.5 25v-4.5a7.5 7.5 0 0 1 15 0V25"/><path d="M24 33v.1M40 33v.1"/>',
    pro: '<rect x="9" y="23" width="46" height="29" rx="3"/><path d="M24 23v-5.5h16V23M9 35h46M29 35v5h6v-5"/>',
    home: '<path d="M9 33L32 14l23 19"/><path d="M15 28.5V53h34V28.5"/><path d="M27 53V41h10v12"/><path d="M44 18v6"/>',
    other: '<path d="M32 12v13M32 39v13M12 32h13M39 32h13M18 18l6 6M40 40l6 6M46 18l-6 6M24 40l-6 6"/>'
  };
  const art = k => `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ART[k]}</svg>`;
  const SILK = { childcare: 'silk-plum.webp', restaurant: 'silk-rust.webp' };

  /* ---------- content ---------- */
  const GENERAL = {
    qs: [
      { label: 'What takes the most time in this business?', opts: ['Customer messages & follow-ups', 'Scheduling', 'Orders, stock or vendors', 'Billing or reporting', 'Marketing'] },
      { label: 'What would you use right away?', opts: ['A weekly brief', 'Drafts for common replies', 'A follow-up list', 'A deadlines list', 'Something else / not sure'] }
    ]
  };
  const BRANCHES = {
    childcare: { name: 'Childcare', sub: 'Early education', researched: true, qs: [
      { label: 'What pulls you away from running the center?', opts: ['Finding last-minute coverage', 'Answering the same parent questions', 'Following up on inquiries or tours', 'Tracking renewals, training or supply orders', 'Getting a clear update from each location'] },
      { label: 'What would you be glad to have ready for you?', opts: ['A director’s weekly update', 'A tour follow-up checklist', 'Drafts for common parent questions', 'An upcoming-deadlines list', 'Something else / not sure'] }] },
    restaurant: { name: 'Restaurant', sub: 'Food service', researched: true, qs: [
      { label: 'What gets scattered during a busy week?', opts: ['Shift changes & timekeeping', 'Vendor messages & price changes', 'Inventory & items running out', 'Catering or private-event inquiries', 'Menu, reviews & local marketing', 'Manager handoffs'] },
      { label: 'What would you use right away?', opts: ['Manager’s weekly brief', 'Supplier email draft', 'A catering reply template', 'A review-theme summary', 'A public menu / ordering link check', 'Something else / not sure'] }] },
    retail: { name: 'Retail', sub: 'E-commerce', ...GENERAL },
    pro: { name: 'Professional', sub: 'Shared services', ...GENERAL },
    home: { name: 'Home services', sub: 'Local services', ...GENERAL },
    other: { name: 'Other', sub: 'Something else', ...GENERAL }
  };
  const ORDER = Object.keys(BRANCHES);
  const HELP = ['Keeping up with messages & follow-ups', 'Knowing what needs my attention', 'Team updates & meetings', 'Marketing & events', 'Vendors & supplies', 'Staffing & admin', 'Finding new locations', 'Life admin at home'];
  const TOOLS = () => {
    const t = ['Email', 'Texts or WhatsApp', 'Spreadsheets', 'Shared docs or drive', 'Scheduling app'];
    if (S.types.includes('childcare')) t.push('Childcare management software');
    if (S.types.some(x => ['restaurant', 'retail'].includes(x))) t.push('POS or online ordering');
    t.push('Accounting or payroll app', 'Paper or whiteboard', 'ChatGPT or another AI tool', 'Not sure');
    return t;
  };

  const newBranch = () => ({ a0: [], a0Other: '', a1: [], a1Other: '', det: '', step: 0, status: '' });
  const S = { clientId: '', types: [], typeOther: '', active: '', help: [], helpOther: '', tools: [], toolsOther: '', dump: '', name: '', email: '', ref: '', sending: false, error: '', sendOpen: false };
  S.br = {}; ORDER.forEach(k => { S.br[k] = newBranch(); });

  const $ = s => document.querySelector(s);
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let uid = 0;
  const sel = () => ORDER.filter(k => S.types.includes(k));
  const label = k => k === 'other' && S.typeOther.trim() ? S.typeOther.trim() : BRANCHES[k].name;
  const answered = k => { const b = S.br[k]; return b.status !== 'skipped' && (b.a0.length || b.a1.length || b.det.trim()); };
  const list = (arr, other) => arr.map(x => x === 'Other' ? (other ? 'Other: ' + other : 'Other') : x).join(', ');
  const nextOpen = () => sel().find(k => !S.br[k].status);

  /* ---------- quick wins ---------- */
  const W = {
    home: { t: 'Turn your home to-dos into one list for the week', ex: '“Dentist forms due Thursday. Renew the car registration. Swim class sign-ups open Monday at 9.”', prompt: 'Here are the home and family to-dos on my mind, with names and private details removed: [paste]. Sort them into this week, later this month, and can wait. For each one this week, give the next small step and the day it should happen. Use only what is in my list.', check: 'Dates match the original notes, and nothing private went in.', hk: true },
    brief: { t: 'Turn this week’s notes into a one-page owner’s brief', ex: '“Walk-in cooler repair Tuesday. Two staff asking about January hours. Landlord wants a lease answer by Friday.”', prompt: 'Here are a few notes from this week, with names and private details removed: [paste]. Turn them into a one-page brief with three parts: decisions I need to make, follow-ups and who owns them, and what can wait. Use only what is in my notes and tell me if anything is unclear.', check: 'Nothing was added that isn’t in your notes, and no names slipped in.' },
    ccUpdate: { t: 'Give every location the same five-line Friday update', ex: '“Wins: two new families started. Problem: the toddler room sink leaks. Staffing: one opening shift uncovered Tuesday.”', prompt: 'Draft a five-line weekly update template each location director can fill in within two minutes: wins, problems, staffing, families waiting on a reply, and anything the owner needs to decide. Keep it plain, and show one filled-in example using made-up details.', check: 'Updates use roles, not child or family names.' },
    ccFaq: { t: 'Turn your public answers into drafts for the questions parents ask most', ex: '“Do you have a spot for a two-year-old in March?” “What’s your sick-day policy?”', prompt: 'Here are answers we already share publicly, from our website or approved handbook: [paste]. Draft short, friendly replies to the five questions parents ask most, using only this text. Mark anything you had to guess.', check: 'A director reviews every reply before it’s used. No promises about openings, ratios or prices.' },
    ccTour: { t: 'Turn this week’s tours into a follow-up checklist', ex: 'A made-up family toured the toddler room on Tuesday and asked about a March start.', prompt: 'Make a one-page checklist for following up after a center tour: what to send the same day, what to check after a week, and when to stop. Use this made-up example: a family touring the toddler room for a March start.', check: 'It fits how your center already works, and no real family details are used.' },
    ccDeadlines: { t: 'Put renewals, trainings and orders on one deadlines list', ex: '“CPR renewals for two staff in February, fire inspection in March, art supplies reordered monthly.”', prompt: 'Here is a made-up list of renewals, trainings and supply orders with due dates: [fictional list]. Turn it into a reminder checklist sorted by month, with a column for who checks each one. I’ll swap in real dates myself.', check: 'A person still confirms each date against the official source.' },
    ccCoverage: { t: 'Write the checklist for your next call-out morning', ex: 'Two teachers call out at 6:40 a.m. at one location.', prompt: 'Write a short checklist a director can follow on a call-out morning: who to contact first, what to check before moving anyone, and who makes the final call. Leave blanks for our own contacts and rules.', check: 'Staffing and ratio decisions stay with the director and your licensing rules.' },
    rSupplier: { t: 'Turn a confusing supplier message into a clear reply', ex: '“Avocado case price up 18% from Monday, pack size changing to 48.”', prompt: 'Here is a supplier message with our account details removed: [paste]. Draft a short, polite reply asking what I still need to know about the item, pack size or price change. Don’t agree to anything or place an order.', check: 'You read it and send it yourself.' },
    rCatering: { t: 'Turn your open catering inquiries into a follow-up list', ex: '“20-person office lunch Thursday. 40-person birthday on the 18th. A quote request with no date.”', prompt: 'Here are our open catering and private-event inquiries, with names and contact details removed: [paste]. Make a follow-up list, oldest first: what each one asked for, what I still need to confirm (headcount, date, dietary needs, delivery), and a one-line next step. Don’t quote prices or promise availability.', check: 'You confirm prices, allergens, availability and capacity before replying to anyone.' },
    rReviews: { t: 'Turn this month’s reviews into three themes', ex: '“Loved the tacos, but waited 25 minutes.” “Perfect for a work lunch.”', prompt: 'Here are recent public reviews of our restaurant: [paste]. Group them into three to five themes with one short example each, and note what guests praise most. Don’t write replies yet.', check: 'The themes match what you see day to day. Public reviews only.' },
    rLinks: { t: 'Check that your menu, hours and ordering links match everywhere', ex: 'Your website says open until 9. A delivery app says 10.', prompt: 'Give me a 10-minute checklist for making sure our menu, hours and ordering links match across our website, Google Business Profile and delivery listings.', check: 'You make any changes yourself in each listing.' },
    rShifts: { t: 'Start a shift-swap log your managers will actually fill in', ex: '“Sam covered Jo’s Friday close. Tip sheet not updated yet.”', prompt: 'Make a one-page log a manager fills in when shifts swap: date, who covered, who approved it, and whether scheduling and tip sheets were updated. Leave it blank so we can use it on paper or a shared sheet.', check: 'Payroll is still approved by a person in your payroll system.' },
    rCount: { t: 'Pick the ten items worth counting every week', ex: 'A made-up list: avocados, brisket, cheese, tortillas, limes, cooking oil…', prompt: 'Here is a made-up list of our ingredients: [fictional list]. Help me pick the ten that cost the most or vary the most, and draft a short weekly count sheet for just those.', check: 'You choose the final list.' },
    replies: { t: 'Turn your public info into drafts for your five most common questions', ex: '“Are you open on holidays?” “Do you take walk-ins?”', prompt: 'Here is information we already share publicly: [paste]. Draft short replies to the five questions customers ask most, using only this text. Mark anything you had to guess.', check: 'You review every reply before it’s used.' },
    followups: { t: 'Turn open threads into one follow-up list', ex: '“Quote sent Monday, no answer. Supplier owes a credit. Customer asked about Saturday hours.”', prompt: 'Here are this week’s open threads, with names replaced by roles: [paste]. List each follow-up, who owns it and when it’s due, oldest first.', check: 'Nothing is sent automatically. You decide what to chase.' },
    meeting: { t: 'Turn meeting notes into decisions and owners', ex: '“Talked about January hours, new uniform order, holiday party date.”', prompt: 'Here are notes from a team meeting, with names replaced by roles: [paste]. List the decisions, the follow-ups with owners, and the open questions.', check: 'The owner of each follow-up agrees with it.' },
    promo: { t: 'Write one local promotion from what’s already approved', ex: 'A made-up offer: free coffee with any breakfast before 9 a.m. in January.', prompt: 'Using only this approved public information about our business: [paste description, hours, current offer], draft three short posts for a local promotion. Don’t invent offers, prices or dates.', check: 'You approve and post it yourself.' },
    vendor: { t: 'Turn a vendor message into a clear reply', ex: '“Delivery moving from Tuesday to Thursday starting next month.”', prompt: 'Here is a vendor message with account details removed: [paste]. Draft a short reply asking the questions I still need answered. Don’t agree to anything or place an order.', check: 'You read it and send it yourself.' },
    deadlines: { t: 'Put admin deadlines on one checklist', ex: '“Insurance renewal in March, license renewal in June, quarterly taxes.”', prompt: 'Here is a made-up list of renewals and admin tasks with due dates: [fictional list]. Turn it into a reminder checklist sorted by month, with who checks each one.', check: 'A person confirms each real date.' },
    location: { t: 'Write down what your next location needs to have', ex: '“2,000 to 3,000 sq ft, parking, within 15 minutes of the current site.”', prompt: 'Help me write criteria for a new location: area, size, budget range, must-haves and deal-breakers. Then give me a short checklist for reviewing public commercial listings by hand each week.', check: 'Nothing monitors listings automatically. You or a broker check them.' }
  };
  const MAP = {
    childcare: { 'Finding last-minute coverage': 'ccCoverage', 'Answering the same parent questions': 'ccFaq', 'Following up on inquiries or tours': 'ccTour', 'Tracking renewals, training or supply orders': 'ccDeadlines', 'Getting a clear update from each location': 'ccUpdate', 'A director’s weekly update': 'ccUpdate', 'A tour follow-up checklist': 'ccTour', 'Drafts for common parent questions': 'ccFaq', 'An upcoming-deadlines list': 'ccDeadlines' },
    restaurant: { 'Shift changes & timekeeping': 'rShifts', 'Vendor messages & price changes': 'rSupplier', 'Inventory & items running out': 'rCount', 'Catering or private-event inquiries': 'rCatering', 'Menu, reviews & local marketing': 'rReviews', 'Manager handoffs': 'brief', 'Manager’s weekly brief': 'brief', 'Supplier email draft': 'rSupplier', 'A catering reply template': 'rCatering', 'A review-theme summary': 'rReviews', 'A public menu / ordering link check': 'rLinks' },
    general: { 'Customer messages & follow-ups': 'replies', 'Scheduling': 'followups', 'Orders, stock or vendors': 'vendor', 'Billing or reporting': 'brief', 'Marketing': 'promo', 'A weekly brief': 'brief', 'Drafts for common replies': 'replies', 'A follow-up list': 'followups', 'A deadlines list': 'deadlines' },
    help: { 'Keeping up with messages & follow-ups': 'followups', 'Knowing what needs my attention': 'brief', 'Team updates & meetings': 'meeting', 'Marketing & events': 'promo', 'Vendors & supplies': 'vendor', 'Staffing & admin': 'deadlines', 'Finding new locations': 'location', 'Life admin at home': 'home' }
  };
  function quickWins() {
    const out = [], used = new Set();
    const across = sel().length > 1 ? 'Across your businesses' : (sel()[0] ? label(sel()[0]) : 'Your business');
    const add = (id, forL, k) => { if (!id || used.has(id) || out.length >= 3) return; used.add(id); out.push({ ...W[id], id, forL, k }); };
    const done = sel().filter(answered);
    // first question's picks lead: they name what pulls the owner away this week
    const queues = done.map(k => { const m = MAP[k] || MAP.general; const b = S.br[k]; return { k, ids: [...b.a0, ...b.a1].map(v => m[v]).filter(Boolean) }; });
    if (done.length >= 2) {
      add(queues[0].ids[0], label(queues[0].k), queues[0].k);
      add(queues[1].ids.find(id => !used.has(id)), label(queues[1].k), queues[1].k);
      if (out.length < 3 && !used.has('brief')) { used.add('brief'); out.push({ ...W.brief, id: 'cross', t: 'Write one Monday brief for all your businesses', ex: done.map(k => `${label(k)}: a few lines from this week`).join(' · '), prompt: `Here are a few notes from this week, with names and private details removed, labeled by business: ${done.map(k => '[' + label(k) + ' notes]').join(', ')}. Make one short brief with a separate section for each business: decisions I need to make, follow-ups and who owns them, and what can wait. Don’t mix details between businesses, and only point out something shared if it is clearly in both sets of notes.`, check: 'Each section only uses that business’s notes.', forL: 'Across your businesses', k: '' }); }
    }
    let more = true;
    while (out.length < 3 && more) { more = false; for (const q of queues) { const id = q.ids.find(x => !used.has(x)); if (id) { add(id, label(q.k), q.k); more = true; } } }
    S.help.forEach(h => add(MAP.help[h], across, sel().length === 1 ? sel()[0] : ''));
    ['brief', 'followups', 'replies'].forEach(id => add(id, across, sel().length === 1 ? sel()[0] : ''));
    if (S.help.includes('Life admin at home') && !used.has('home')) out.push({ ...W.home, id: 'home', forL: 'At home', k: '' });
    return out;
  }

  /* ---------- building blocks ---------- */
  function chips(key, opts, { src = '', other = true } = {}) {
    const o = src ? S.br[src] : S;
    const val = o[key];
    const name = 'q' + (++uid);
    let h = '<div class="chips">';
    for (const opt of other ? [...opts, 'Other'] : opts) {
      h += `<label class="chip"><input type="checkbox" name="${name}" value="${esc(opt)}" data-key="${key}" data-src="${src}"${val.includes(opt) ? ' checked' : ''}><span>${esc(opt)}</span></label>`;
    }
    h += '</div>';
    if (other) h += `<div class="inline" data-other="${key}"${val.includes('Other') ? '' : ' hidden'}><label class="sr" for="${name}o">Say it your way</label><input type="text" id="${name}o" maxlength="200" placeholder="Say it your way" data-text="${key}Other" data-src="${src}" value="${esc(o[key + 'Other'])}"></div>`;
    return h;
  }
  const nav = (next = 'Next', back = true) => `<div class="nav">${back ? '<button type="button" class="ghost" data-go="back">Back</button>' : '<span></span>'}<button type="button" class="btn" data-go="next">${next}</button></div><p class="need" id="need" role="alert"></p>`;
  const note = (t, top) => `<p class="note" aria-hidden="true" style="--nt:${top}px">${t}</p>`;
  const kc = k => k ? ` k-${k}` : '';

  /* ---------- screens ---------- */
  const SCREENS = {
    pick: () => `
      ${note('About five minutes. Skip anything you like.', 20)}
      <h1 tabindex="-1">What would make next week easier?</h1>
      <p class="lede">Start with your businesses. Pick all that fit.</p>
      <fieldset><legend class="sr">Your businesses</legend><div class="tiles">
      ${ORDER.map(k => `<label class="tile k-${k}"><input type="checkbox" value="${k}" data-key="types" data-src="" data-plain="1"${S.types.includes(k) ? ' checked' : ''}><span class="tb"><span class="tk"></span>${art(k)}<span class="tn">${BRANCHES[k].name}<small>${BRANCHES[k].sub}</small></span>${SILK[k] ? `<img class="silk" src="${SILK[k]}" alt="">` : ''}</span></label>`).join('')}
      </div>
      <div class="inline" data-other="types"${S.types.includes('other') ? '' : ' hidden'}><label class="sr" for="typeOther">What kind of business?</label><input type="text" id="typeOther" maxlength="80" placeholder="What kind of business?" data-text="typeOther" data-src="" value="${esc(S.typeOther)}"></div></fieldset>
      <p class="priv">No account or sign-in, and nothing is sent unless you choose to. Please leave out names, records about children, families, staff or customers, pay or health details, and logins.</p>
      ${nav('Start', false)}`,

    biz: () => {
      const ks = sel(); const k = S.active; const B = BRANCHES[k]; const b = S.br[k];
      const q = B.qs[b.step];
      const st = x => S.br[x].status === 'done' ? 'Done' : S.br[x].status === 'skipped' ? 'Skipped' : `${S.br[x].step + 1} of 2`;
      const tabs = ks.length > 1 ? `<div class="tabs" role="tablist" aria-label="Your businesses">${ks.map(x => `<button type="button" role="tab" class="tab k-${x}" id="tab-${x}" aria-selected="${x === k}" tabindex="${x === k ? 0 : -1}" data-tab="${x}"><span class="dot" aria-hidden="true"></span>${esc(label(x))} <span class="ts">· ${st(x)}</span></button>`).join('')}</div>` : '';
      return `
      ${note(ks.length > 1 ? 'Start with either one. Switch tabs any time. Nothing gets lost.' : 'Choose any. “Other” is always fine.', 90)}
      ${tabs}
      <div class="${kc(k).trim()}" role="${ks.length > 1 ? 'tabpanel' : 'group'}"${ks.length > 1 ? ` aria-labelledby="tab-${k}"` : ''}>
      <div class="ribbon">${SILK[k] ? `<img src="${SILK[k]}" alt="">` : ''}<p class="k">${esc(label(k))} · ${B.researched ? 'Industry questions' : 'General questions'}</p></div>
      <p class="qn">Question ${b.step + 1} of 2</p>
      <h2 tabindex="-1">${esc(q.label)}</h2>
      <fieldset><legend class="sr">${esc(q.label)} Choose any.</legend>${chips('a' + b.step, q.opts, { src: k })}</fieldset>
      ${b.step === 1 ? `<button type="button" class="add" data-detail="det-${k}" aria-expanded="${b.det ? 'true' : 'false'}" aria-controls="det-${k}"${b.det ? ' hidden' : ''}>Add a detail</button>
      <div id="det-${k}" class="inline"${b.det ? '' : ' hidden'}><label class="sr" for="det-${k}-t">Add a detail</label><textarea id="det-${k}-t" rows="2" maxlength="800" placeholder="Anything that helps, in your own words. No names needed." data-text="det" data-src="${k}">${esc(b.det)}</textarea></div>` : ''}
      <div class="nav"><span style="display:flex;gap:18px;flex-wrap:wrap"><button type="button" class="ghost" data-go="back">Back</button><button type="button" class="ghost" data-go="skip">${b.a0.length || b.a1.length || b.det.trim() ? 'Skip the rest' : 'Skip ' + esc(label(k))}</button></span><button type="button" class="btn" data-go="next">Next</button></div>
      </div>
      ${ks.length > 1 ? '<p class="help" style="margin-top:18px">Each business keeps its own answers.</p>' : ''}`;
    },

    help: () => `
      <p class="k">${sel().length > 1 ? 'Across your businesses' : 'One more'}</p>
      <h2 tabindex="-1">Where else would a little help land?</h2>
      <fieldset><legend class="sr">Choose any</legend>${chips('help', HELP)}</fieldset>
      ${nav()}`,

    tools: () => `
      <p class="k">${sel().length > 1 ? 'Across your businesses' : 'One more'}</p>
      <h2 tabindex="-1">What do you already use?</h2>
      <fieldset><legend class="sr">Choose any</legend>${chips('tools', TOOLS())}</fieldset>
      ${nav()}`,

    dump: () => `
      ${note('What’s working, what you’d keep exactly as it is, ideas you’ve been meaning to try.', 70)}
      <h2 tabindex="-1">What didn’t I ask?</h2>
      <div class="page"><label class="sr" for="dump">What didn’t I ask?</label>
      <textarea id="dump" maxlength="6000" data-text="dump" data-src="">${esc(S.dump)}</textarea></div>
      <p class="quiet"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>Type or use your keyboard mic.</p>
      ${nav('Show me what to try')}`,

    result: () => {
      const wins = quickWins(); const [top, ...rest] = wins;
      const card = `
        <article class="today${kc(top.k)}">
          ${top.k && SILK[top.k] ? `<img class="silk" src="${SILK[top.k]}" alt="">` : ''}
          <p class="stamp">Try this today</p>
          <h3>${esc(top.t)}</h3>
          <p class="for"><span class="dot" aria-hidden="true"></span>${esc(top.forL)} · nothing to connect</p>
          <div class="ex"><b>For example</b>${esc(top.ex)}</div>
          <p class="plabel">Paste into ChatGPT</p>
          <pre class="prompt" id="w0">${esc(top.prompt)}</pre>
          <p class="chk"><b>Before you use it:</b> ${esc(top.check)}</p>
          <div class="row"><button type="button" class="btn" data-copy="w0">Copy the prompt</button><span class="help" role="status" id="w0s"></span></div>
        </article>`;
      const more = rest.map((w, i) => `
        <div class="idea${kc(w.k)}"><p class="for"><span class="dot" aria-hidden="true"></span>${esc(w.forL)}</p><h4>${esc(w.t)}</h4>
        <details><summary>See the prompt</summary><div class="ex"><b>For example</b>${esc(w.ex)}</div><pre class="prompt" id="w${i + 1}">${esc(w.prompt)}</pre><p class="chk"><b>Before you use it:</b> ${esc(w.check)}</p><div class="row"><button type="button" class="edit" data-copy="w${i + 1}">Copy the prompt</button><span class="help" role="status" id="w${i + 1}s"></span></div></details></div>`).join('');
      return `
      ${note('Nothing here connects to your accounts or sends anything.', 64)}
      <p class="k">For Monday</p>
      <h2 tabindex="-1">Here’s something to try</h2>
      <p class="help">Use made-up or cleaned-up text with any of these.</p>
      ${card}
      ${more ? `<div class="more"><h3>More ideas for this week</h3><div style="margin-top:8px">${more}</div></div>` : ''}
      ${S.help.includes('Life admin at home') ? `<p class="help hk">If home life is shared with a partner, Amy built <a href="https://myhousekind.com/" target="_blank" rel="noopener">Housekind</a> so the other parent can take over whole areas, not just tasks.</p>` : ''}
      <h3 class="sub">Get a few more in your own ChatGPT</h3>
      <div class="routes">
        <a class="route" href="chatgpt/index.html#dot"><b>Use my ChatGPT Dot</b><span>If Dots is available in your account</span></a>
        <a class="route" href="chatgpt/index.html#project"><b>Use regular ChatGPT</b><span>Works in any ChatGPT account</span></a>
      </div>
      <section class="sendbox" aria-labelledby="sendH">${sendBox()}</section>
      <p style="margin-top:26px"><button type="button" class="ghost" data-go="back">Change my answers</button></p>`;
    }
  };

  function sendBox() {
    if (S.ref) {
      const subj = encodeURIComponent('Redacted example · ' + S.ref);
      return `<h3 class="sub" id="sendH" style="margin-top:0">Amy has your answers</h3>
        <div class="alert ok" role="status" tabindex="-1">Your reference is <span class="ref">${esc(S.ref)}</span>. Amy will reply by email.</div>
        <p class="help" style="margin-top:14px">Optional: email a blank template or a screenshot with anything identifying covered. Keep the reference in the subject line.</p>
        <ul class="plain"><li>No records about children or families</li><li>No staff names, timecards or pay details</li><li>No health, bank or card information, logins or customer lists</li></ul>
        <div class="row"><a class="btn sec" href="mailto:${esc(CONFIG.exampleInbox)}?subject=${subj}">Email Amy a redacted example</a></div>`;
    }
    if (!S.sendOpen) return `<h3 class="sub" id="sendH" style="margin-top:0">Want Amy’s take?</h3>
      <p class="help">Optional. Amy reads every answer herself and replies by email with what she’d adjust.</p>
      <div class="row"><button type="button" class="btn sec" data-go="open">Send Amy my answers</button></div>`;
    const row = (k, v) => v ? `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>` : '';
    const biz = sel().map(k => {
      const b = S.br[k], B = BRANCHES[k];
      return `<p class="sh"><span>${esc(label(k))}</span><button type="button" class="edit" data-tabgo="${k}">Edit</button></p><dl>${answered(k) ? row(B.qs[0].label, list(b.a0, b.a0Other)) + row(B.qs[1].label, list(b.a1, b.a1Other)) + row('Detail', b.det) : '<dd class="help">Skipped</dd>'}</dl>`;
    }).join('');
    return `<h3 class="sub" id="sendH" style="margin-top:0">Send Amy my answers</h3>
      <details class="summary" open><summary>What you’ll send</summary>
        ${biz}
        <p class="sh"><span>Across your businesses</span><button type="button" class="edit" data-jump="help">Edit</button></p><dl>${row('Where else help would land', list(S.help, S.helpOther))}${row('Already using', list(S.tools, S.toolsOther))}${!S.help.length && !S.tools.length ? '<dd class="help">Nothing picked</dd>' : ''}</dl>
        <p class="sh"><span>What didn’t I ask?</span><button type="button" class="edit" data-jump="dump">Edit</button></p><dl><dd style="white-space:pre-wrap">${esc(S.dump) || '<span class="help">Nothing added</span>'}</dd></dl>
      </details>
      <div class="field"><label class="lab" for="email">Work email</label>
      <input type="email" id="email" autocomplete="email" inputmode="email" maxlength="200" data-text="email" data-src="" value="${esc(S.email)}" aria-describedby="emailHelp" required>
      <p class="help" id="emailHelp">Used only to reply to you.</p></div>
      <div class="hp" aria-hidden="true"><label for="hpWebsite">Website</label><input type="text" id="hpWebsite" tabindex="-1" autocomplete="off"></div>
      <div class="field"><label class="lab" for="name">Your name <span class="opt">(optional)</span></label>
      <input type="text" id="name" autocomplete="name" maxlength="120" data-text="name" data-src="" value="${esc(S.name)}"></div>
      <div class="priv">
        <p><b>Who sees this:</b> only Amy, in a private inbox that needs her sign-in. Your answers are not used for analytics or shared with anyone else.</p>
        <p><b>How long:</b> kept for 90 days from when you send them, then deleted automatically. Amy can delete them sooner, and will if you ask.</p>
      </div>
      ${S.error ? `<div class="alert err" role="alert" tabindex="-1"><b>That didn’t send.</b> Your answers are still here. ${esc(S.error)}<div class="row" style="margin-top:8px"><button type="button" class="edit" data-go="copyall">Copy my answers</button></div></div>` : ''}
      <div class="nav" style="margin-top:20px"><button type="button" class="ghost" data-go="close">Not now</button><button type="button" class="btn wide" data-go="send"${S.sending ? ' aria-disabled="true"' : ''}>${S.sending ? 'Sending…' : S.error ? 'Try again' : 'Send to Amy'}</button></div>
      <p class="need" id="need" role="alert"></p>`;
  }

  /* ---------- render & navigation ---------- */
  const SPINE = ['pick', 'biz', 'help', 'tools', 'dump', 'result'];
  let cur = 'pick';
  function render() {
    $('#screen').innerHTML = `<div class="screen">${SCREENS[cur]()}</div>`;
    let p = SPINE.indexOf(cur) / (SPINE.length - 1);
    if (cur === 'biz') { const ks = sel(); const steps = ks.reduce((n, k) => n + (S.br[k].status ? 2 : S.br[k].step), 0); p = (1 + steps / Math.max(1, ks.length * 2)) / (SPINE.length - 1); }
    $('#progBar').style.width = (p * 100) + '%';
    document.title = (cur === 'pick' ? '' : (($('#screen h2')?.textContent || '') + ' · ')) + 'What would make next week easier? · Amy Anand';
  }
  function go(to, focusSel) {
    cur = to;
    render();
    window.scrollTo({ top: 0 });
    const h = (focusSel && $(focusSel)) || $('#screen h1, #screen h2');
    if (h) h.focus({ preventScroll: true });
  }
  function rerenderKeep(focusSel) {
    const y = window.scrollY; render(); window.scrollTo({ top: y });
    const f = focusSel && $(focusSel); if (f) f.focus({ preventScroll: true });
  }
  const need = msg => { const n = $('#need'); if (n) n.textContent = msg; };
  const emailOk = () => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(S.email.trim());
  function openTab(k) { S.active = k; go('biz', `#tab-${k}`); if (!$(`#tab-${k}`)) $('#screen h2')?.focus(); }

  async function send() {
    if (S.sending) return;
    if (!emailOk()) { need('Add a work email so Amy can reply.'); $('#email')?.focus(); return; }
    const hp = $('#hpWebsite')?.value || '';
    S.sending = true; S.error = ''; rerenderKeep();
    // One id per set of answers, so a retry after a dropped connection never creates a duplicate.
    if (!S.clientId) S.clientId = crypto.randomUUID ? crypto.randomUUID() : [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, '0')).join('');
    const payload = {
      v: 3, clientId: S.clientId, website: hp,
      businesses: sel().map(k => ({ type: k, label: label(k), questionSet: BRANCHES[k].researched ? k : 'general', skipped: !answered(k), ...(answered(k) ? { q1: S.br[k].a0, q1Other: S.br[k].a0Other, q2: S.br[k].a1, q2Other: S.br[k].a1Other, detail: S.br[k].det } : {}) })),
      help: S.help, helpOther: S.helpOther, tools: S.tools, toolsOther: S.toolsOther,
      notAsked: S.dump, ideasShown: quickWins().map(w => w.id), name: S.name, email: S.email.trim()
    };
    try {
      let ref;
      if (PREVIEW) {
        await new Promise(r => setTimeout(r, 900));
        if ($('#simFail').checked) throw Object.assign(new Error('The connection dropped. Try again in a moment.'), { friendly: true });
        ref = 'PREVIEW-' + Math.random().toString(36).slice(2, 6).toUpperCase();
        window.__intake.lastPayload = payload;
      } else {
        const res = await fetch(CONFIG.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), credentials: 'omit', referrerPolicy: 'no-referrer' });
        const body = await res.json().catch(() => ({}));
        if (!res.ok || !body.ref) throw Object.assign(new Error(res.status === 429 ? 'Too many tries in a short time. Wait a few minutes and try again.' : 'Something went wrong on our side. Try again in a moment.'), { friendly: true });
        ref = body.ref;
      }
      S.ref = ref; S.sending = false;
      rerenderKeep('.sendbox .alert');
    } catch (e) {
      S.sending = false; S.error = (e && e.friendly) ? e.message : 'The connection dropped. Try again in a moment.';
      rerenderKeep('.sendbox .alert');
    }
  }

  function plainText() {
    const L = ['Businesses: ' + sel().map(label).join(', ')];
    sel().forEach(k => {
      const b = S.br[k], B = BRANCHES[k];
      L.push('', label(k));
      if (!answered(k)) { L.push('  Skipped'); return; }
      if (b.a0.length) L.push('  ' + B.qs[0].label + ' ' + list(b.a0, b.a0Other));
      if (b.a1.length) L.push('  ' + B.qs[1].label + ' ' + list(b.a1, b.a1Other));
      if (b.det) L.push('  Detail: ' + b.det);
    });
    if (S.help.length) L.push('', 'Where else help would land: ' + list(S.help, S.helpOther));
    if (S.tools.length) L.push('Already using: ' + list(S.tools, S.toolsOther));
    if (S.dump) L.push('', 'What didn’t I ask?', S.dump);
    L.push('', 'Reply to: ' + S.email);
    return L.join('\n');
  }

  /* ---------- events ---------- */
  document.addEventListener('change', e => {
    const el = e.target;
    if (!el.dataset.key) return;
    const o = el.dataset.src ? S.br[el.dataset.src] : S;
    const k = el.dataset.key;
    let arr = o[k].filter(x => x !== el.value);
    if (el.checked) arr.push(el.value);
    o[k] = arr;
    if (el.dataset.src && S.br[el.dataset.src].status === 'skipped') S.br[el.dataset.src].status = '';
    const box = $(`#screen [data-other="${k}"]`);
    if (box) {
      const v = k === 'types' ? 'other' : 'Other';
      box.hidden = !arr.includes(v);
      if (!box.hidden && el.value === v && el.checked) box.querySelector('input').focus();
    }
    need('');
  });
  document.addEventListener('input', e => {
    const el = e.target;
    if (el.dataset.text) { const o = el.dataset.src ? S.br[el.dataset.src] : S; o[el.dataset.text] = el.value; }
  });
  document.addEventListener('keydown', e => {
    const t = e.target.closest('[role=tab]');
    if (!t || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    const ks = sel(); let i = ks.indexOf(t.dataset.tab);
    i = e.key === 'Home' ? 0 : e.key === 'End' ? ks.length - 1 : (i + (e.key === 'ArrowRight' ? 1 : ks.length - 1)) % ks.length;
    e.preventDefault(); S.active = ks[i]; rerenderKeep(`#tab-${ks[i]}`);
  });
  document.addEventListener('click', async e => {
    const d = e.target.closest('[data-detail]');
    if (d) { const box = document.getElementById(d.dataset.detail); box.hidden = false; d.hidden = true; d.setAttribute('aria-expanded', 'true'); box.querySelector('textarea').focus(); return; }
    const c = e.target.closest('[data-copy]');
    if (c) { const s = document.getElementById(c.dataset.copy + 's'); try { await navigator.clipboard.writeText(document.getElementById(c.dataset.copy).textContent); if (s) s.textContent = 'Copied.'; } catch { if (s) s.textContent = 'Select the text to copy it.'; } return; }
    const tb = e.target.closest('[data-tab]');
    if (tb) { S.active = tb.dataset.tab; return rerenderKeep(`#tab-${tb.dataset.tab}`); }
    const tg = e.target.closest('[data-tabgo]');
    if (tg) return openTab(tg.dataset.tabgo);
    const j = e.target.closest('[data-jump]');
    if (j) return go(j.dataset.jump);
    const g = e.target.closest('[data-go]');
    if (!g) return;
    const a = g.dataset.go;
    if (a === 'next') {
      if (cur === 'pick') {
        if (!S.types.length) { need('Pick at least one. “Other” works too.'); return; }
        S.active = sel().includes(S.active) ? S.active : (nextOpen() || sel()[0]);
        return go('biz');
      }
      if (cur === 'biz') {
        const b = S.br[S.active];
        if (b.step === 0) { b.step = 1; return go('biz'); }
        b.status = (b.a0.length || b.a1.length || b.det.trim()) ? 'done' : 'skipped';
        const n = nextOpen(); if (n) { S.active = n; return go('biz'); }
        return go('help');
      }
      return go(SPINE[SPINE.indexOf(cur) + 1]);
    }
    if (a === 'skip') { const sb = S.br[S.active]; sb.status = (sb.a0.length || sb.a1.length || sb.det.trim()) ? 'done' : 'skipped'; const n = nextOpen(); if (n) { S.active = n; return go('biz'); } return go('help'); }
    if (a === 'back') {
      if (cur === 'biz') { const b = S.br[S.active]; if (b.step === 1) { b.step = 0; return go('biz'); } return go('pick'); }
      if (cur === 'help') { S.active = sel()[sel().length - 1]; S.br[S.active].step = 1; return go('biz'); }
      return go(SPINE[Math.max(0, SPINE.indexOf(cur) - 1)]);
    }
    if (a === 'open') { S.sendOpen = true; return rerenderKeep('#sendH'); }
    if (a === 'close') { S.sendOpen = false; S.error = ''; return rerenderKeep('#sendH'); }
    if (a === 'send') return send();
    if (a === 'copyall') {
      try { await navigator.clipboard.writeText(plainText()); g.textContent = 'Copied'; }
      catch { g.textContent = 'Copy failed. Select the text above instead.'; }
    }
  });
  window.addEventListener('beforeunload', e => {
    if (!S.ref && (S.types.length || S.dump)) { e.preventDefault(); e.returnValue = ''; }
  });

  if (PREVIEW) $('#previewBanner').hidden = false;
  render();
  window.__intake = { S, go, quickWins, plainText };   // test hook
})();
