/* Small-business AI onboarding intake.
   Answers live only in this page's memory. Nothing goes to analytics, cookies,
   localStorage or the URL. Set CONFIG.endpoint once a private inbox is approved. */
(() => {
  const CONFIG = {
    endpoint: '',      // private server-side inbox, POST JSON. Empty = preview mode, nothing leaves the page.
    exampleInbox: 'hello@amyanand.com'   // agreed business inbox for redacted examples. Empty = not chosen yet.
  };
  const PREVIEW = !CONFIG.endpoint;

  /* ---------- content ---------- */
  const GENERAL = {
    q1: { label: 'What takes the most time in this business?', opts: ['Customer messages & follow-ups', 'Scheduling', 'Orders, stock or vendors', 'Billing or reporting', 'Marketing'] },
    q2: { label: 'What would you use right away?', opts: ['A weekly brief', 'Drafts for common replies', 'A follow-up list', 'A deadlines list', 'Something else / not sure'] }
  };
  const BRANCHES = {
    childcare: { name: 'Childcare / Early education', short: 'Childcare', researched: true,
      q1: { label: 'What pulls you away from running the center?', opts: ['Finding last-minute coverage', 'Answering the same parent questions', 'Following up on inquiries or tours', 'Tracking renewals, training or supply orders', 'Getting a clear update from each location'] },
      q2: { label: 'What would you be glad to have ready for you?', opts: ['A director’s weekly update', 'A tour follow-up checklist', 'Drafts for common parent questions', 'An upcoming-deadlines list', 'Something else / not sure'] } },
    restaurant: { name: 'Restaurant / Food service', short: 'Restaurant', researched: true,
      q1: { label: 'What gets scattered during a busy week?', opts: ['Shift changes & timekeeping', 'Vendor messages & price changes', 'Inventory & items running out', 'Catering or private-event inquiries', 'Menu, reviews & local marketing', 'Manager handoffs'] },
      q2: { label: 'What would you use right away?', opts: ['Manager’s weekly brief', 'Supplier email draft', 'A catering reply template', 'A review-theme summary', 'A public menu / ordering link check', 'Something else / not sure'] } },
    retail: { name: 'Retail / E-commerce', short: 'Retail', ...GENERAL },
    pro: { name: 'Professional / Shared services', short: 'Professional services', ...GENERAL },
    home: { name: 'Home / Local services', short: 'Home services', ...GENERAL },
    other: { name: 'Other', short: 'Other business', ...GENERAL }
  };
  const ORDER = Object.keys(BRANCHES);
  const HELP = ['Keeping up with messages & follow-ups', 'Knowing what needs my attention', 'Team updates & meetings', 'Marketing & events', 'Vendors & supplies', 'Staffing & admin', 'Finding new locations'];
  const TOOLS = () => {
    const t = ['Email', 'Texts or WhatsApp', 'Spreadsheets', 'Shared docs or drive', 'Scheduling app'];
    if (S.types.includes('childcare')) t.push('Childcare management software');
    if (S.types.some(x => ['restaurant', 'retail'].includes(x))) t.push('POS or online ordering');
    t.push('Accounting or payroll app', 'Paper or whiteboard', 'ChatGPT or another AI tool', 'Not sure');
    return t;
  };

  const newBranch = () => ({ q1: [], q1Other: '', q2: [], q2Other: '', det: '', status: '' });
  const S = { types: [], typeOther: '', help: [], helpOther: '', tools: [], toolsOther: '', apps: '', br: {}, dump: '', name: '', email: '', ref: '', sending: false, error: '' };
  ORDER.forEach(k => { S.br[k] = newBranch(); });

  const $ = s => document.querySelector(s);
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let uid = 0;
  const sel = () => ORDER.filter(k => S.types.includes(k));
  const label = k => k === 'other' && S.typeOther.trim() ? S.typeOther.trim() : BRANCHES[k].name;
  const shortL = k => k === 'other' && S.typeOther.trim() ? S.typeOther.trim() : BRANCHES[k].short;
  const answered = k => { const b = S.br[k]; return b.status !== 'skipped' && (b.q1.length || b.q2.length || b.det.trim()); };
  const list = (arr, other) => arr.map(x => x === 'Other' ? (other ? 'Other: ' + other : 'Other') : x).join(', ');

  /* ---------- flow: linear spine, branches open from the hub ---------- */
  const SPINE = ['types', 'help', 'tools', 'hub', 'dump', 'contact', 'review', 'sent'];
  let cur = { id: 'types' };

  /* ---------- building blocks ---------- */
  // src: '' for shared state, or a branch key
  function choices(key, opts, { multi = false, other = false, src = '', values } = {}) {
    const o = src ? S.br[src] : S;
    const val = o[key];
    const name = 'q' + (++uid);
    const listOpts = other ? [...opts, 'Other'] : opts;
    let h = `<div class="chips">`;
    listOpts.forEach((opt, i) => {
      const v = values ? values[i] : opt;
      const on = multi ? val.includes(v) : val === v;
      h += `<label class="chip"><input type="${multi ? 'checkbox' : 'radio'}" name="${name}" value="${esc(v)}" data-key="${key}" data-src="${src}" data-multi="${multi ? 1 : ''}"${on ? ' checked' : ''}><span>${esc(opt)}</span></label>`;
    });
    h += '</div>';
    if (other) {
      const okey = key + 'Other';
      const show = val.includes('Other');
      h += `<div class="inline" data-other="${key}"${show ? '' : ' hidden'}><label class="sr" for="${name}o">Describe other</label><input type="text" id="${name}o" maxlength="200" placeholder="Say it your way" data-text="${okey}" data-src="${src}" value="${esc(o[okey])}"></div>`;
    }
    return h;
  }
  const nav = (next = 'Continue', { back = true } = {}) =>
    `<div class="nav">${back ? '<button type="button" class="ghost" data-go="back">Back</button>' : '<span></span>'}<button type="button" class="btn" data-go="next">${next}</button></div><p class="need" id="need" role="alert"></p>`;
  const tag = k => BRANCHES[k].researched ? '<span class="tag">Industry questions</span>' : '<span class="tag gen">General questions</span>';

  /* ---------- quick wins ---------- */
  const W = {
    brief: { t: 'A short owner’s brief', prompt: 'Here are a few updates from this week, with names and private details removed: [paste]. Turn them into a short brief with three parts: decisions I need to make, follow-ups and who owns them, and what can wait. Use only what is in my notes and tell me if anything is unclear.', check: 'Nothing was added that isn’t in your notes, and no names slipped in.' },
    ccUpdate: { t: 'One update format for every location', prompt: 'Draft a five-line weekly update template each location director can fill in within two minutes: wins, problems, staffing, families waiting on a reply, and anything the owner needs to decide. Keep it plain.', check: 'Updates use roles, not child or family names.' },
    ccFaq: { t: 'Drafts for common parent questions', prompt: 'Here are answers we already share publicly, from our website or approved handbook: [paste]. Draft short, friendly replies to the five questions parents ask most, using only this text. Mark anything you had to guess.', check: 'A director reviews every reply before it’s used. No promises about openings, ratios or prices.' },
    ccTour: { t: 'A tour follow-up checklist', prompt: 'Make a one-page checklist for following up after a center tour: what to send the same day, what to check after a week, and when to stop. Use this made-up example: a family touring for a toddler room starting in March.', check: 'It fits how your center already works, and no real family details are used.' },
    ccDeadlines: { t: 'An upcoming-deadlines list', prompt: 'Here is a made-up list of renewals, trainings and supply orders with due dates: [fictional list]. Turn it into a reminder checklist sorted by month, with a column for who checks each one. I’ll swap in real dates myself.', check: 'A person still confirms each date against the official source.' },
    ccCoverage: { t: 'A call-out morning checklist', prompt: 'Write a short checklist a director can follow on a call-out morning: who to contact first, what to check before moving anyone, and who makes the final call. Leave blanks for our own contacts and rules.', check: 'Staffing and ratio decisions stay with the director and your licensing rules.' },
    rSupplier: { t: 'A supplier email draft', prompt: 'Here is a supplier message with our account details removed: [paste]. Draft a short, polite reply asking about [item, pack size or price change]. Don’t agree to anything or place an order.', check: 'You read it and send it yourself.' },
    rCatering: { t: 'A catering reply you can reuse', prompt: 'Here is our public catering menu: [paste]. Draft a reply to this made-up request: a 20-person office lunch next Thursday at noon. Suggest options from the menu only, and list what I still need to confirm, like headcount, dietary needs and delivery.', check: 'You confirm prices, allergens, availability and capacity before anything is sent.' },
    rReviews: { t: 'A review-theme summary', prompt: 'Here are recent public reviews of our restaurant: [paste]. Group them into three to five themes with one short example each, and note what guests praise most. Don’t write replies yet.', check: 'The themes match what you see day to day. Public reviews only.' },
    rLinks: { t: 'A 10-minute menu and ordering link check', prompt: 'Give me a 10-minute checklist for making sure our menu, hours and ordering links match across our website, Google Business Profile and delivery listings.', check: 'You make any changes yourself in each listing.' },
    rShifts: { t: 'A shift-change log', prompt: 'Make a one-page log a manager fills in when shifts swap: date, who covered, who approved it, and whether scheduling and tip sheets were updated. Leave it blank so we can use it on paper or a shared sheet.', check: 'Payroll is still approved by a person in your payroll system.' },
    rCount: { t: 'A short count list', prompt: 'Here is a made-up list of our ingredients: [fictional list]. Help me pick the ten that cost the most or vary the most, and draft a short weekly count sheet for just those.', check: 'You choose the final list.' },
    replies: { t: 'Drafts for common questions', prompt: 'Here is information we already share publicly: [paste]. Draft short replies to the five questions customers ask most, using only this text. Mark anything you had to guess.', check: 'You review every reply before it’s used.' },
    followups: { t: 'A follow-up list', prompt: 'Here are this week’s open threads, with names replaced by roles: [paste]. List each follow-up, who owns it and when it’s due, oldest first.', check: 'Nothing is sent automatically. You decide what to chase.' },
    meeting: { t: 'Meeting notes into actions', prompt: 'Here are notes from a team meeting, with names replaced by roles: [paste]. List the decisions, the follow-ups with owners, and the open questions.', check: 'The owner of each follow-up agrees with it.' },
    promo: { t: 'One promotion from approved information', prompt: 'Using only this approved public information about our business: [paste description, hours, current offer], draft three short posts for a local promotion. Don’t invent offers, prices or dates.', check: 'You approve and post it yourself.' },
    vendor: { t: 'A vendor follow-up draft', prompt: 'Here is a vendor message with account details removed: [paste]. Draft a short reply asking the questions I still need answered. Don’t agree to anything or place an order.', check: 'You read it and send it yourself.' },
    deadlines: { t: 'A deadlines checklist', prompt: 'Here is a made-up list of renewals and admin tasks with due dates: [fictional list]. Turn it into a reminder checklist sorted by month, with who checks each one.', check: 'A person confirms each real date.' },
    location: { t: 'Criteria for a location search', prompt: 'Help me write criteria for a new location: area, size, budget range, must-haves and deal-breakers. Then give me a short checklist for reviewing public commercial listings by hand each week.', check: 'Nothing monitors listings automatically. You or a broker check them.' }
  };
  const MAP = {
    childcare: { 'Finding last-minute coverage': 'ccCoverage', 'Answering the same parent questions': 'ccFaq', 'Following up on inquiries or tours': 'ccTour', 'Tracking renewals, training or supply orders': 'ccDeadlines', 'Getting a clear update from each location': 'ccUpdate', 'A director’s weekly update': 'ccUpdate', 'A tour follow-up checklist': 'ccTour', 'Drafts for common parent questions': 'ccFaq', 'An upcoming-deadlines list': 'ccDeadlines' },
    restaurant: { 'Shift changes & timekeeping': 'rShifts', 'Vendor messages & price changes': 'rSupplier', 'Inventory & items running out': 'rCount', 'Catering or private-event inquiries': 'rCatering', 'Menu, reviews & local marketing': 'rReviews', 'Manager handoffs': 'brief', 'Manager’s weekly brief': 'brief', 'Supplier email draft': 'rSupplier', 'A catering reply template': 'rCatering', 'A review-theme summary': 'rReviews', 'A public menu / ordering link check': 'rLinks' },
    general: { 'Customer messages & follow-ups': 'replies', 'Scheduling': 'followups', 'Orders, stock or vendors': 'vendor', 'Billing or reporting': 'brief', 'Marketing': 'promo', 'A weekly brief': 'brief', 'Drafts for common replies': 'replies', 'A follow-up list': 'followups', 'A deadlines list': 'deadlines' },
    help: { 'Keeping up with messages & follow-ups': 'followups', 'Knowing what needs my attention': 'brief', 'Team updates & meetings': 'meeting', 'Marketing & events': 'promo', 'Vendors & supplies': 'vendor', 'Staffing & admin': 'deadlines', 'Finding new locations': 'location' }
  };
  function quickWins() {
    const out = [], used = new Set();
    const add = (id, forL) => { if (!id || used.has(id) || out.length >= 3) return; used.add(id); out.push({ ...W[id], id, forL }); };
    const done = sel().filter(answered);
    // q2 ("what would you use") first, then q1, alternating across businesses so each gets a turn
    const queues = done.map(k => { const m = MAP[k] || MAP.general; const b = S.br[k]; return { k, ids: [...b.q2, ...b.q1].map(v => m[v]).filter(Boolean) }; });
    if (done.length >= 2) {
      add(queues[0].ids[0], shortL(queues[0].k));
      add(queues[1].ids.find(id => !used.has(id)), shortL(queues[1].k));
      if (out.length < 3 && !used.has('brief')) { used.add('brief'); out.push({ ...W.brief, id: 'cross', t: 'One Monday brief for all your businesses', prompt: `Here are a few updates from this week, with names and private details removed, labeled by business: [${done.map(shortL).join('], [')}]. Make one short brief with a separate section for each business: decisions I need to make, follow-ups and who owns them, and what can wait. Don’t mix details between businesses, and only point out something shared if it is clearly in both sets of notes.`, check: 'Each section only uses that business’s notes.', forL: 'Across your businesses' }); }
    }
    let more = true;
    while (out.length < 3 && more) { more = false; for (const q of queues) { const id = q.ids.find(x => !used.has(x)); if (id) { add(id, shortL(q.k)); more = true; } } }
    S.help.forEach(h => add(MAP.help[h], sel().length > 1 ? 'Across your businesses' : (sel()[0] ? shortL(sel()[0]) : 'Your business')));
    ['brief', 'followups', 'replies'].forEach(id => add(id, sel().length > 1 ? 'Across your businesses' : 'Your business'));
    return out;
  }

  /* ---------- screens ---------- */
  const SCREENS = {
    types: () => `
      <p class="k">Small-business AI onboarding</p>
      <h1 tabindex="-1">What kind of businesses do you run?</h1>
      <p class="lede">A few taps about where your week gets stuck. Amy reads every answer herself and replies with two or three small things to try, including one you can try today with nothing to connect.</p>
      <fieldset><legend>Select all that apply</legend>
      ${choices('types', ORDER.map(k => BRANCHES[k].name), { multi: true, values: ORDER })}
      <div class="inline" data-other="types"${S.types.includes('other') ? '' : ' hidden'}><label class="sr" for="typeOther">What kind of business?</label><input type="text" id="typeOther" maxlength="80" placeholder="What kind of business?" data-text="typeOther" data-src="" value="${esc(S.typeOther)}"></div></fieldset>
      <p class="priv">About five minutes. Skip anything. No account or sign-in. Please don’t include records about children, families, staff or customers, pay details, health information, bank or card numbers, or logins.</p>
      ${nav('Start', { back: false })}`,

    help: () => `
      <p class="k">For all your businesses · asked once</p>
      <h2 tabindex="-1">Where would a little help make your week easier?</h2>
      <p class="help">Choose any.</p>
      <fieldset><legend class="sr">Choose any</legend>${choices('help', HELP, { multi: true, other: true })}</fieldset>
      ${nav()}`,

    tools: () => `
      <p class="k">For all your businesses · asked once</p>
      <h2 tabindex="-1">What do you already use?</h2>
      <fieldset><legend class="sr">Choose any</legend>${choices('tools', TOOLS(), { multi: true, other: true })}</fieldset>
      <div class="field"><label class="lab" for="apps">App or product names <span class="opt">(optional)</span></label>
      <input type="text" id="apps" maxlength="200" data-text="apps" data-src="" value="${esc(S.apps)}" placeholder="Only if you know them"></div>
      ${nav()}`,

    hub: () => {
      const ks = sel();
      const cards = ks.map(k => {
        const b = S.br[k];
        const st = b.status === 'skipped' ? 'Skipped' : answered(k) ? 'Answered' : 'Not started';
        return `<div class="bcard${answered(k) ? ' done' : ''}"><div><p class="bname">${esc(label(k))}</p>${tag(k)}<p class="bst">${st}</p></div>
          <button type="button" class="btn ${answered(k) ? 'sec' : ''} sm" data-open="${k}" aria-label="${answered(k) ? 'Edit' : 'Answer'} ${esc(label(k))}">${answered(k) ? 'Edit' : b.status === 'skipped' ? 'Answer' : 'Answer'}</button></div>`;
      }).join('');
      return `
      <p class="k">Your businesses</p>
      <h2 tabindex="-1">${ks.length > 1 ? 'Two quick questions for each business' : ks.length ? 'Two quick questions about your business' : 'Pick a business type first'}</h2>
      <p class="help">${ks.length > 1 ? 'Answer them in any order, and skip any you like. Each business keeps its own answers.' : 'Skip this if you like.'}</p>
      <div class="bcards">${cards || '<p class="help">No business type selected.</p>'}</div>
      <button type="button" class="add" data-go="types">Change businesses</button>
      ${nav()}`;
    },

    branch: ({ k }) => {
      const B = BRANCHES[k], b = S.br[k];
      return `
      <p class="k">${esc(label(k))}</p>
      ${tag(k)}
      <h2 tabindex="-1" style="margin-top:10px">${esc(B.q1.label)}</h2>
      <p class="help">Choose any. These answers stay with ${esc(shortL(k).toLowerCase() === 'other business' ? 'this business' : 'your ' + shortL(k).toLowerCase() + ' business')}.</p>
      <fieldset><legend class="sr">${esc(B.q1.label)}</legend>${choices('q1', B.q1.opts, { multi: true, other: true, src: k })}</fieldset>
      <fieldset><legend>${esc(B.q2.label)}</legend>${choices('q2', B.q2.opts, { multi: true, other: true, src: k })}</fieldset>
      <button type="button" class="add" data-detail="det-${k}" aria-expanded="${b.det ? 'true' : 'false'}" aria-controls="det-${k}"${b.det ? ' hidden' : ''}>Add a detail</button>
      <div id="det-${k}" class="inline"${b.det ? '' : ' hidden'}><label class="sr" for="det-${k}-t">Add a detail</label><textarea id="det-${k}-t" rows="2" maxlength="800" placeholder="Anything that helps, in your own words. No names needed." data-text="det" data-src="${k}" style="min-height:72px">${esc(b.det)}</textarea></div>
      <div class="nav"><button type="button" class="ghost" data-go="skip">Skip this business</button><button type="button" class="btn" data-go="save">Done</button></div>`;
    },

    dump: () => `
      <p class="k">Last question · always optional</p>
      <h2 tabindex="-1">What didn’t we ask?</h2>
      <p class="help">A rough brain dump is fine. A few ideas:</p>
      <ul class="plain"><li>A challenge we missed</li><li>What’s already working and should stay as it is</li><li>Ideas you’d like to try</li></ul>
      <div class="mic"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg><span>Type, or tap the microphone on your phone’s keyboard to dictate. You can edit the text before you send it.</span></div>
      <label class="sr" for="dump">What didn’t we ask?</label>
      <textarea id="dump" class="big" maxlength="6000" data-text="dump" data-src="" placeholder="Optional">${esc(S.dump)}</textarea>
      ${nav()}`,

    contact: () => `
      <p class="k">Almost done</p>
      <h2 tabindex="-1">Where should Amy reply?</h2>
      <div class="field"><label class="lab" for="email">Work email</label>
      <input type="email" id="email" autocomplete="email" inputmode="email" maxlength="200" data-text="email" data-src="" value="${esc(S.email)}" aria-describedby="emailHelp" required>
      <p class="help" id="emailHelp">Used only to reply about this intake.</p></div>
      <div class="field"><label class="lab" for="name">Your name <span class="opt">(optional)</span></label>
      <input type="text" id="name" autocomplete="name" maxlength="120" data-text="name" data-src="" value="${esc(S.name)}"></div>
      ${nav('Review my answers')}`,

    review: () => {
      const row = (k, v) => v ? `<dt>${k}</dt><dd>${esc(v)}</dd>` : '';
      const shared = `<div class="card"><h3><span>All your businesses</span><button type="button" class="edit" data-jump="types">Edit</button></h3><dl>
        ${row('Businesses', sel().map(label).join(', '))}
        ${row('Where help would make the week easier', list(S.help, S.helpOther))}
        ${row('Already using', list(S.tools, S.toolsOther) + (S.apps ? ' (' + S.apps + ')' : ''))}
        </dl><p style="margin-top:6px;display:flex;gap:16px;flex-wrap:wrap"><button type="button" class="edit" data-jump="help">Change help areas</button><button type="button" class="edit" data-jump="tools">Change tools</button></p></div>`;
      const cards = sel().map(k => {
        const b = S.br[k], B = BRANCHES[k];
        const body = answered(k)
          ? `<dl>${row(B.q1.label, list(b.q1, b.q1Other))}${row(B.q2.label, list(b.q2, b.q2Other))}${row('Detail', b.det)}</dl>`
          : `<p class="help" style="margin-top:6px">${b.status === 'skipped' ? 'Skipped' : 'Not answered'}</p>`;
        return `<div class="card"><h3><span>${esc(label(k))}</span><button type="button" class="edit" data-open="${k}">Edit</button></h3>${body}</div>`;
      }).join('');
      return `
      <p class="k">Review</p>
      <h2 tabindex="-1">Check it over, then send it to Amy</h2>
      <p class="help">Edit anything. Nothing has been sent yet.</p>
      ${shared}${cards}
      <div class="card"><h3><span>What we didn’t ask</span><button type="button" class="edit" data-jump="dump">Edit</button></h3><p style="margin-top:6px;white-space:pre-wrap">${esc(S.dump) || '<span class="help">Nothing added</span>'}</p></div>
      <div class="card"><h3><span>Reply to</span><button type="button" class="edit" data-jump="contact">Edit</button></h3><p style="margin-top:6px">${esc(S.email || 'No email yet')}${S.name ? ' · ' + esc(S.name) : ''}</p></div>
      <div class="priv">
        <p><b>Who sees this:</b> only Amy, in a private inbox that needs her sign-in. Your answers are not used for analytics or shared with anyone else.</p>
        <p><b>Why:</b> to reply with a few practical things to try.</p>
        <p><b>How long:</b> kept for up to 12 months after your last conversation, then deleted. Ask Amy to delete them sooner at any time.</p>
      </div>
      ${S.error ? `<div class="alert err" role="alert" tabindex="-1"><b>That didn’t send.</b> Your answers are still here. ${esc(S.error)}<div style="margin-top:10px"><button type="button" class="edit" data-go="copy">Copy my answers</button></div></div>` : ''}
      <div class="nav"><button type="button" class="ghost" data-go="back">Back</button><button type="button" class="btn wide" data-go="send"${S.sending ? ' aria-disabled="true"' : ''}>${S.sending ? 'Sending…' : S.error ? 'Try again' : 'Send to Amy'}</button></div>
      <p class="need" id="need" role="alert"></p>`;
    },

    sent: () => {
      const subj = encodeURIComponent('Redacted example · ' + S.ref);
      const mail = CONFIG.exampleInbox
        ? `<a class="btn sec" href="mailto:${esc(CONFIG.exampleInbox)}?subject=${subj}">Email Amy a redacted example</a>`
        : `<span class="btn sec" aria-disabled="true">Email Amy a redacted example</span><p class="help">Preview: the business inbox for examples hasn’t been chosen yet.</p>`;
      const wins = quickWins().map((w, i) => `
        <article class="win">
          <p class="wfor">${esc(w.forL)}${i === 0 ? ' · <b>Try today, nothing to connect</b>' : ''}</p>
          <h3>${esc(w.t)}</h3>
          <p class="wlab">Paste into ChatGPT</p>
          <pre class="prompt" id="w${i}">${esc(w.prompt)}</pre>
          <p class="wchk"><b>Check:</b> ${esc(w.check)}</p>
          <button type="button" class="edit" data-copy="w${i}">Copy prompt</button>
        </article>`).join('');
      return `
      <p class="k">Sent</p>
      <h2 tabindex="-1">Thank you. Amy has it.</h2>
      <div class="alert ok" role="status">Your reference is <span class="ref">${esc(S.ref)}</span>. Amy will reply by email.</div>
      <h3 class="sub">Small things to try this week</h3>
      <p class="help">Matched to your answers. Use made-up or cleaned-up text. Nothing here connects accounts, sends messages or changes records.</p>
      ${wins}
      <h3 class="sub">Optional: set up ChatGPT</h3>
      <p class="help">Get a few more ideas in your own ChatGPT. Amy only sees what you choose to send her.</p>
      <div class="routes">
        <a class="route" href="chatgpt/index.html#dot"><b>Use my ChatGPT Dot</b><span>If Dots is available in your account</span></a>
        <a class="route" href="chatgpt/index.html#project"><b>Use regular ChatGPT</b><span>Works in any ChatGPT account</span></a>
      </div>
      <h3 class="sub">Optional: send an example</h3>
      <p class="help">A blank template or a screenshot with anything identifying covered. Keep the reference in the subject line.</p>
      <ul class="plain"><li>No records about children or families</li><li>No staff names, timecards or pay details</li><li>No health, bank or card information, logins or customer lists</li></ul>
      <div style="margin-top:14px">${mail}</div>`;
    }
  };

  /* ---------- render & navigation ---------- */
  function render() {
    $('#screen').innerHTML = `<div class="screen">${SCREENS[cur.id](cur)}</div>`;
    const pos = cur.id === 'branch' ? SPINE.indexOf('hub') : SPINE.indexOf(cur.id);
    const total = SPINE.length - 2;   // exclude sent; types counts as 0
    $('#progBar').style.width = (cur.id === 'sent' ? 100 : (pos / total) * 100) + '%';
    $('#stepLabel').textContent = pos === 0 || cur.id === 'sent' ? '' : `Step ${pos} of ${total}`;
    document.title = (cur.id === 'types' ? '' : (($('#screen h2')?.textContent || '') + ' · ')) + 'Small-business AI onboarding · Amy Anand';
  }
  function go(to, focusSel) {
    cur = typeof to === 'string' ? { id: to } : to;
    render();
    window.scrollTo({ top: 0 });
    const h = (focusSel && $(focusSel)) || $('#screen h1, #screen h2');
    if (h) h.focus({ preventScroll: !!focusSel ? false : true });
  }
  const need = msg => { const n = $('#need'); if (n) n.textContent = msg; };
  const emailOk = () => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(S.email.trim());

  async function send() {
    if (S.sending) return;
    if (!emailOk()) { need('Add a work email so Amy can reply.'); return; }
    S.sending = true; S.error = ''; render();
    const payload = {
      v: 2,
      businesses: sel().map(k => ({ type: k, label: label(k), questionSet: BRANCHES[k].researched ? k : 'general', skipped: !answered(k), ...(answered(k) ? { q1: S.br[k].q1, q1Other: S.br[k].q1Other, q2: S.br[k].q2, q2Other: S.br[k].q2Other, detail: S.br[k].det } : {}) })),
      help: S.help, helpOther: S.helpOther, tools: S.tools, toolsOther: S.toolsOther, apps: S.apps,
      notAsked: S.dump, name: S.name, email: S.email.trim()
    };
    try {
      let ref;
      if (PREVIEW) {
        await new Promise(r => setTimeout(r, 900));
        if ($('#simFail').checked) throw new Error('The connection dropped. Try again in a moment.');
        ref = 'PREVIEW-' + Math.random().toString(36).slice(2, 6).toUpperCase();
        window.__intake.lastPayload = payload;
      } else {
        const res = await fetch(CONFIG.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), credentials: 'omit', referrerPolicy: 'no-referrer' });
        const body = await res.json().catch(() => ({}));
        if (!res.ok || !body.ref) throw new Error(res.status === 429 ? 'Too many tries in a short time. Wait a minute and try again.' : 'Try again in a moment.');
        ref = body.ref;
      }
      S.ref = ref; S.sending = false;
      go('sent');
    } catch (e) {
      S.sending = false; S.error = e.message || 'Try again in a moment.';
      render();
      $('#screen .alert')?.focus();
    }
  }

  function plainText() {
    const L = ['Businesses: ' + sel().map(label).join(', ')];
    if (S.help.length) L.push('Where help would make the week easier: ' + list(S.help, S.helpOther));
    if (S.tools.length) L.push('Already using: ' + list(S.tools, S.toolsOther) + (S.apps ? ' (' + S.apps + ')' : ''));
    sel().forEach(k => {
      const b = S.br[k], B = BRANCHES[k];
      L.push('', label(k));
      if (!answered(k)) { L.push('  Skipped'); return; }
      if (b.q1.length) L.push('  ' + B.q1.label + ' ' + list(b.q1, b.q1Other));
      if (b.q2.length) L.push('  ' + B.q2.label + ' ' + list(b.q2, b.q2Other));
      if (b.det) L.push('  Detail: ' + b.det);
    });
    if (S.dump) L.push('', 'What we didn’t ask:', S.dump);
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
    const box = el.closest('fieldset, .screen').querySelector(`[data-other="${k}"]`);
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
  document.addEventListener('click', async e => {
    const d = e.target.closest('[data-detail]');
    if (d) { const box = document.getElementById(d.dataset.detail); box.hidden = false; d.hidden = true; d.setAttribute('aria-expanded', 'true'); box.querySelector('textarea').focus(); return; }
    const c = e.target.closest('[data-copy]');
    if (c) { try { await navigator.clipboard.writeText(document.getElementById(c.dataset.copy).textContent); c.textContent = 'Copied'; } catch { c.textContent = 'Select the text to copy it'; } return; }
    const op = e.target.closest('[data-open]');
    if (op) { cur.from = cur.id; return go({ id: 'branch', k: op.dataset.open, from: cur.id }); }
    const j = e.target.closest('[data-jump]');
    if (j) return go(j.dataset.jump);
    const g = e.target.closest('[data-go]');
    if (!g) return;
    const a = g.dataset.go;
    if (a === 'types') return go('types');
    if (a === 'back') { const i = SPINE.indexOf(cur.id); return go(SPINE[Math.max(0, i - 1)]); }
    if (a === 'next') {
      if (cur.id === 'types' && !S.types.length) { need('Pick at least one, or choose Other.'); return; }
      if (cur.id === 'contact' && !emailOk()) { need('Add a work email so Amy can reply.'); $('#email')?.focus(); return; }
      return go(SPINE[SPINE.indexOf(cur.id) + 1]);
    }
    if (a === 'save' || a === 'skip') {
      const k = cur.k;
      S.br[k].status = a === 'skip' ? 'skipped' : (S.br[k].q1.length || S.br[k].q2.length || S.br[k].det.trim() ? 'done' : '');
      return go(cur.from === 'review' ? 'review' : 'hub', `[data-open="${k}"]`);
    }
    if (a === 'send') return send();
    if (a === 'copy') {
      try { await navigator.clipboard.writeText(plainText()); g.textContent = 'Copied'; }
      catch { g.textContent = 'Copy failed. Select the text above instead.'; }
    }
  });
  window.addEventListener('beforeunload', e => {
    if (cur.id !== 'sent' && (S.types.length || S.help.length || S.dump)) { e.preventDefault(); e.returnValue = ''; }
  });

  if (PREVIEW) $('#previewBanner').hidden = false;
  render();
  window.__intake = { S, go, quickWins, plainText };   // test hook
})();
