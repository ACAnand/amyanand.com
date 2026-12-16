/* What would make next week easier? A short working session.
   Answers live only in this page's memory. Nothing goes to analytics, cookies,
   localStorage or the URL. Answers leave the page only if the owner chooses
   "Get my setup plan" and CONFIG.endpoint is set. */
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
    life: '<rect x="10" y="16" width="44" height="38" rx="3"/><path d="M10 26h44M21 11v9M43 11v9"/><path d="M32 48c-6-4-9-7-9-10.5a4.5 4.5 0 0 1 9-1 4.5 4.5 0 0 1 9 1C41 41 38 44 32 48z"/>',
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
      { label: 'What would help most at the center right now?', opts: ['Filling open spots', 'Keeping families enrolled', 'Planning another location', 'Finding last-minute coverage', 'Answering the same parent questions', 'Following up on inquiries or tours', 'Tracking renewals, training or supply orders', 'Getting a clear update from each location'] },
      { label: 'What would you be glad to have ready for you?', opts: ['A post about open spots', 'A waitlist check-in message', 'A re-enrollment note for families', 'A new-center checklist', 'A director’s weekly update', 'A tour follow-up checklist', 'Drafts for common parent questions', 'An upcoming-deadlines list', 'Something else / not sure'] }] },
    restaurant: { name: 'Restaurant', sub: 'Food service', researched: true, qs: [
      { label: 'What gets scattered during a busy week?', opts: ['Shift changes & timekeeping', 'Vendor messages & price changes', 'Inventory & items running out', 'Catering or private-event inquiries', 'Menu, reviews & local marketing', 'Manager handoffs', 'Planning another location'] },
      { label: 'What would you use right away?', opts: ['Manager’s weekly brief', 'Supplier email draft', 'A catering reply template', 'A review-theme summary', 'A public menu / ordering link check', 'A new-location checklist', 'Something else / not sure'] }] },
    retail: { name: 'Retail', sub: 'E-commerce', researched: true, qs: [
      { label: 'What takes up your time in a busy week?', opts: ['Answering the same customer questions', 'Writing product listings', 'Order updates and returns', 'Social posts and promos', 'Restocking and vendor emails', 'Reviews and unhappy customers'] },
      { label: 'What would you use right away?', opts: ['A set of saved replies', 'A product description draft', 'A delayed-order message', 'A week of post ideas', 'A reorder email to a vendor', 'A review-theme summary', 'Something else / not sure'] }] },
    pro: { name: 'Professional', sub: 'Shared services', researched: true, qs: [
      { label: 'What takes time away from client work?', opts: ['Chasing clients for documents', 'Invoice and payment reminders', 'Writing proposals and quotes', 'Extra requests beyond the agreement', 'Call notes and next steps', 'Scheduling, no-shows and reschedules'] },
      { label: 'What would you use right away?', opts: ['A document request checklist', 'A polite payment reminder', 'A proposal outline from notes', 'A reply to an extra request', 'A call recap email', 'A reschedule message template', 'Something else / not sure'] }] },
    home: { name: 'Home services', sub: 'Local services', researched: true, qs: [
      { label: 'What piles up between jobs?', opts: ['Writing quotes and estimates', 'Following up on open quotes', 'Calls, texts and new leads', 'Scheduling, no-shows and reschedules', 'Job notes for invoices', 'Reviews and customer questions'] },
      { label: 'What would you use right away?', opts: ['A quote I can reuse', 'A quote follow-up text', 'A quick reply to new leads', 'A reminder and cancellation message', 'Tidy job notes for billing', 'Something else / not sure'] }] },
    other: { name: 'Other', sub: 'Something else', researched: true, qs: [
      { label: 'What piles up around your main work?', opts: ['Emails and repeat questions', 'Following up with people', 'Invoices and getting paid', 'Posting and promoting', 'Notes, files and to-dos', 'Fitting it around my job'] },
      { label: 'What would you use right away?', opts: ['A reply for common questions', 'A follow-up message draft', 'A polite payment reminder', 'A month of post ideas', 'A plan for my limited hours', 'Something else / not sure'] }] },
    life: { name: 'Life at home', sub: 'Personal and family admin', researched: true, qs: [
      { label: 'What piles up at home in a busy week?', opts: ['School emails & forms', 'Family calendar & activities', 'Appointments to book or move', 'Bills, renewals & subscriptions', 'Trips & travel documents', 'Helping an aging parent'] },
      { label: 'What would you use right away?', opts: ['A weekly family brief', 'A school-email deadline list', 'A “you own this” handoff note', 'A renewals & due-dates list', 'A trip prep checklist', 'A call script for appointments', 'Something else / not sure'] }] }
  };
  const ORDER = Object.keys(BRANCHES);
  const COMBO = ['One weekly snapshot of everything', 'Money in and out, side by side', 'Staff and schedules in one place', 'One follow-up list', 'Deadlines and renewals together', 'Keep them separate'];
  const HELP = ['Keeping up with messages & follow-ups', 'Knowing what needs my attention', 'Team updates & meetings', 'Marketing & events', 'Vendors & supplies', 'Staffing & admin', 'Finding new locations'];
  const TOOLS = () => {
    const t = ['Email', 'Texts or WhatsApp', 'Spreadsheets', 'Shared docs or drive', 'Scheduling app'];
    if (S.types.includes('childcare')) t.push('Childcare management software');
    if (S.types.some(x => ['restaurant', 'retail'].includes(x))) t.push('POS or online ordering');
    if (S.types.includes('retail')) t.push('Etsy, Shopify or similar');
    if (S.types.some(x => ['pro', 'home'].includes(x))) t.push('Booking or invoicing app');
    if (S.types.includes('life')) t.push('Shared family calendar');
    t.push('Accounting or payroll app', 'Paper or whiteboard', 'ChatGPT or another AI tool', 'Not sure');
    return t;
  };

  const newBranch = () => ({ a0: [], a0Other: '', a1: [], a1Other: '', det: '', step: 0, status: '' });
  const S = { clientId: '', types: [], typeOther: '', active: '', combo: [], comboOther: '', help: [], helpOther: '', tools: [], toolsOther: '', dump: '', name: '', email: '', ref: '', sending: false, error: '', sendOpen: false };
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
    ccOpen: { t: 'Turn your open spots into one clear post families can act on', ex: 'A center has two toddler spots opening in March and one preschool spot now.', prompt: 'Write a short post for our website and Google profile that says which age rooms have openings and when, what a tour includes, and how to book one. Keep it warm and plain, under 120 words. Leave [brackets] for rooms, dates and the booking link. Openings: [paste room names and dates]', check: 'Openings match your licensed capacity, and nothing promises a start date you can’t hold.' },
    ccWaitlist: { t: 'Write a check-in for families on your waitlist', ex: 'A family on the infant list wants a June start.', prompt: 'Write a short, warm text and a matching email for families on our waitlist. Say where things stand, ask whether their need-by date has changed, and make it easy to answer in one word. Leave [brackets] for the age room and dates. Don’t promise a start date.', check: 'Dates come from your own records, and you send each one yourself.' },
    ccReenroll: { t: 'Draft a re-enrollment note that helps families stay', ex: 'A center is opening re-enrollment for next fall before posting spots publicly.', prompt: 'Write a friendly note to current families about next year: what stays the same, what’s new, key dates, and how to save their child’s spot. Leave [brackets] for tuition and dates. End by inviting questions or a quick chat.', check: 'Tuition, dates and policies match your handbook.' },
    ccLocation: { t: 'List what a new center needs before you tour a space', ex: '“Room for three classrooms, a fenced outdoor area, parking for drop-off, within 15 minutes of the first center.”', prompt: 'Help me write criteria for a possible new child care location: area, size, number of classrooms, outdoor space, drop-off and parking, budget range, must-haves and deal-breakers. Then list the questions I should ask my state licensing office and a commercial broker before I commit. Don’t tell me what the rules are; list what to ask.', check: 'Licensing, zoning and lease terms come from the licensing office and professionals, not AI.' },
    rtReplies: { t: 'Turn your most-asked questions into saved replies', ex: '“Is the 6 oz tumbler big? Can I change the name after ordering? Do you ship to Canada?”', prompt: 'I run a small shop selling [product]. Here are questions customers ask again and again, plus my real answers and policies: [paste, no customer names]. Write a short, friendly saved reply for each, under 60 words, that points to the listing detail when relevant. Mark any answer where my policy is unclear with [CHECK].', check: 'Every [CHECK] is resolved, and each reply matches your posted shop policies.' },
    rtListing: { t: 'Draft a product description from your notes', ex: '“Hand-poured soy candle, 8 oz, cedar and orange, about 40 hours, cotton wick.”', prompt: 'Write a product title, a 3-sentence description, 5 bullet facts and 13 search tags for this item: [notes]. Use only facts I gave you. Don’t add claims about materials, origin, safety or health. List anything a buyer would ask that my notes don’t answer.', check: 'Every fact is true, and nothing says “Made in USA” or “non-toxic” unless you can back it up.' },
    rtDelay: { t: 'Write a calm message for an order that will ship late', ex: 'A restock is late, so four orders will ship about six days after the promised date.', prompt: 'Write a short, honest message to customers whose order will ship late. New expected date: [date]. Offer two choices: keep the order with the new date, or cancel for a full refund. No excuses and no blame, under 90 words.', check: 'The new date is realistic, and you send it yourself through your platform.' },
    rtPosts: { t: 'Plan a week of posts from what’s in stock', ex: '“New spring scarves, a restock of the bestselling mug, a Saturday pop-up.”', prompt: 'Give me 7 short social post ideas for my shop for next week based on: [items and events]. For each, give a one-line caption, a photo idea I can take on my phone, and the best day to post. Keep my tone [warm / playful / simple].', check: 'Prices, dates and stock in the captions are current.' },
    rtReorder: { t: 'Draft a reorder email to a vendor', ex: '“Reorder 24 of style 112 in blue. Ask about lead time and the case minimum.”', prompt: 'Write a short, polite email to a wholesale vendor to reorder [items and quantities]. Ask them to confirm price, lead time, minimum order and ship date. Leave blanks for my account number and pricing.', check: 'Quantities and prices match your own records.' },
    rtReviews: { t: 'Sort your reviews into themes you can act on', ex: 'Ten reviews: “smaller than expected,” “fast shipping,” “gift wrap was lovely.”', prompt: 'Here are recent reviews with names removed: [paste]. Group them into themes, count how often each appears, and suggest one listing or packaging change for each negative theme. Don’t write any reviews.', check: 'Names and order numbers are removed, and nothing is posted as a review.' },
    pfDocs: { t: 'Turn your document chase into one clear checklist email', ex: '“Still missing: March bank statement, two receipts over $200, payroll summary.”', prompt: 'Write a short, friendly email asking a client for the missing items below. Use a numbered checklist, say where to send them, give a due date of [date], and close with one sentence on why it matters. Then write a 2-line follow-up for 5 days later. Items: [paste the list]', check: 'Check every item and date yourself, and add the client’s real name only in your own email.' },
    pfPay: { t: 'Draft a payment reminder that’s firm but warm', ex: '“Invoice 104, $1,200, 15 days late, client usually pays fine.”', prompt: 'Write three versions of a payment reminder for an invoice that is [X] days overdue: gentle, neutral and firm. Each under 80 words, no guilt or threats, with a clear next step. Details: [paste the details, without account numbers]', check: 'Amounts and terms match your invoice and contract. Leave late-fee wording to your contract and local rules.' },
    pfProposal: { t: 'Turn rough call notes into a proposal outline', ex: '“Wants a new logo and 5 social templates, launch in 6 weeks, budget around $3k.”', prompt: 'Turn these notes into a one-page proposal outline: goal, deliverables, what’s not included, timeline, number of revision rounds, a price placeholder and the next step. Ask me 3 questions about anything unclear. Notes: [paste your notes]', check: 'You set the price and scope, and someone qualified reviews any contract terms.' },
    pfScope: { t: 'Write a calm reply to a “just one more thing” request', ex: '“Signed for a logo and brand guide. Now they’re asking for a website mockup.”', prompt: 'Write a short, friendly reply saying this request is outside our current agreement. Offer two options: add it with an updated quote, or keep the original scope. No apologizing. Situation: [paste a short summary]', check: 'Check your agreement to confirm it really is outside scope.' },
    pfRecap: { t: 'Turn messy meeting notes into a recap email', ex: '“Discussed Q3 goals, they’ll send brand files, I’ll send a draft Friday, revisit pricing.”', prompt: 'Turn these notes into a recap email with three sections: what we decided, who does what by when, and open questions. Keep it under 150 words. Notes: [paste your notes]', check: 'Names and confidential details are out, and every commitment is right.' },
    pfResched: { t: 'Create one reschedule and one no-show message', ex: '“Missed 2 p.m. session, 24-hour cancellation policy, offer two new times.”', prompt: 'Write two short, kind templates: one for after a missed appointment, and one confirming a reschedule. Mention my [24-hour] cancellation policy neutrally and leave placeholders for name and times. No health details.', check: 'Client and health information stays out. Send it through your normal scheduling system.' },
    hsQuote: { t: 'Turn walkthrough notes into a clean quote draft', ex: '“Back yard, about 40 ft of fence line, mulch 3 beds, remove 2 shrubs, done before May.”', prompt: 'I run a small [trade] business. Turn these rough walkthrough notes into a clear quote draft with: scope of work, what’s included, what’s not, my placeholder prices in brackets, timeline, and a note that changes need written approval. Don’t invent prices or quantities. Notes: [paste]', check: 'You fill in every price and check the scope against what you saw.' },
    hsFollow: { t: 'Turn your open quotes into a follow-up list and texts', ex: '“Customer A, AC replacement, sent Monday. Customer B, deep clean, sent 2 weeks ago.”', prompt: 'Here is a list of quotes I sent but haven’t heard back on. Sort them by how long they’ve waited, and write a short, friendly, no-pressure follow-up text for each (under 300 characters) that asks if they have questions. Quotes: [paste]', check: 'Use first names or initials only, and send each text yourself.' },
    hsLead: { t: 'Write same-day replies for new leads', ex: '“Hi, how much to clean a 3 bed, 2 bath? Do you do Saturdays?”', prompt: 'I run a [trade] business in [area]. Write 3 short reply templates for new inquiries: one for price questions, one for availability, and one for when I’m on a job and will call back later. Ask for the details I need to quote (size, area, timing). Warm, plain tone. Example inquiry: [paste]', check: 'Remove any price or time promise you can’t keep.' },
    hsRemind: { t: 'Draft your reminder and late-cancellation messages', ex: '“24 hours’ notice to cancel, deposit for jobs over 3 hours, one free reschedule.”', prompt: 'Using this policy, write a friendly appointment reminder text and a short, polite message for when someone cancels late. Also write a 3-sentence version of the policy for my booking page. Policy: [paste]', check: 'Fee wording matches what clients agreed to. Ask a professional before charging fees or keeping deposits.' },
    hsNotes: { t: 'Clean up job notes so invoicing is fast', ex: '“Tuesday: replaced the trap under the kitchen sink, extra hour for a corroded valve, customer OK’d by text.”', prompt: 'Turn these job notes into an invoice-ready summary: date, work done, extra work and whether it was approved, materials used, and anything I still need to confirm. Don’t add prices. Notes: [paste]', check: 'Addresses and payment details are out, and hours and materials match your records.' },
    hsReviews: { t: 'Draft a reply to a review and a short FAQ', ex: '4 stars: “Great job, but the crew showed up an hour late.”', prompt: 'Write a short, honest, appreciative reply to this review that acknowledges the issue without excuses or promises I can’t keep. Then suggest 5 FAQ questions customers of a [trade] business usually ask. Review: [paste]', check: 'Never use AI to write reviews of your own business, and remove the reviewer’s details.' },
    gReply: { t: 'Turn your most-asked question into a reply you can reuse', ex: '“People keep asking how much I charge and how long it takes. I make custom pet portraits.”', prompt: 'I run a small business: [one line about what you do]. Customers often ask: [question]. Write 3 short, warm replies in my voice that answer it, invite the next step, and don’t sound like a template. Leave [brackets] for anything I need to fill in. Ask me up to 3 questions if something is missing.', check: 'Check every price, timeline and promise yourself. AI fills gaps with guesses.' },
    gFollow: { t: 'Turn your open conversations into a follow-up list', ex: '“Jo (quote sent 2 weeks ago), Sam (asked about dates, no reply), Lee (said maybe next month).”', prompt: 'Here is a list of people I’m waiting on, with nicknames only: [list]. Sort them by who to follow up with first and why. For each, draft a short, friendly follow-up that’s easy to answer with yes or no.', check: 'Nicknames only, and you send each message yourself.' },
    gPay: { t: 'Draft a friendly, firm payment reminder', ex: '“Invoice for a logo project, $400, 10 days past due, client is usually nice.”', prompt: 'Write three versions of a payment reminder for a client: invoice for [service], [amount], [days] late. Version 1 gentle, version 2 firm, version 3 final notice. Each under 80 words, polite, no threats.', check: 'No real invoice numbers or account details. Don’t use AI for late fees, collections or contract terms without a professional.' },
    gPosts: { t: 'Turn what you already do into a month of post ideas', ex: '“I bake custom cakes on weekends. Busy season is spring weddings.”', prompt: 'I run [business] for [type of customer]. Give me 12 post ideas for the next 4 weeks (3 a week) using things I already do or know. For each: a one-line hook, what photo to take, and a short caption. No hype or claims I can’t back up.', check: 'Don’t post customer photos, names or reviews without permission.' },
    gHours: { t: 'Plan your week around the hours you actually have', ex: '“I work 9 to 5. Free: Tuesday and Thursday evenings, Saturday morning. Two orders, update the website, reply to four inquiries.”', prompt: 'I run a business alongside a job. My free time this week: [hours]. My tasks: [list]. Put them into a realistic plan that fits those hours, put anything time-sensitive first, and tell me what to drop or push to next week.', check: 'Keep side-business work off your employer’s devices and accounts.' },
    gNotes: { t: 'Turn messy call notes into a summary and next steps', ex: '“call w/ client A, wants 2 options, budget unsure, send by Fri?, maybe add photos”', prompt: 'Here are my rough notes from a client call, names removed: [notes]. Turn them into a 3-line summary, a list of next steps with who does what, and open questions I should confirm. Don’t add anything that isn’t in the notes.', check: 'Names, contact details and anything private are out before you paste.' },
    lSchool: { t: 'Turn this week’s school emails into a deadline list', ex: '“Spirit day Friday, wear red. Field trip form and $8 due Wednesday. Book fair Monday to Thursday.”', prompt: 'Here are school messages I pasted with names removed. List every action I need to take, with the due date, what to bring or sign, and which child (Child A or B). Put anything with no clear date under “Check.” Don’t add anything that isn’t in the text.', check: 'Kids’, teachers’ and school names are out, and dates match the original emails.' },
    lBrief: { t: 'Make a one-screen weekly family brief', ex: '“Mon soccer 5 p.m. Tue dentist 3:30, Child B. Thu late work. Sat birthday party, need a gift.”', prompt: 'Turn this into a weekly brief for our household: day by day, who drives or attends, what to prepare the night before, and any clashes. Keep it under 15 lines and end with 3 things to decide.', check: 'First initials only, and you confirm the times yourself.' },
    lHandoff: { t: 'Write a “you own this now” handoff note', ex: '“Dental: two kids, every 6 months, the office prefers phone, last visit June, forms in the blue folder.”', prompt: 'Help me hand this whole area to my partner so I don’t track it anymore. Write a short note: what this area covers, how often things happen, where the information lives, the next 3 steps, and what “done” looks like. Ask me up to 5 questions about anything missing.', check: 'Agree on the area together first. No account numbers or medical details.' },
    lRenew: { t: 'List upcoming renewals and due dates', ex: '“Streaming about $16 a month, car registration around March, gym renews in May, free trial started Dec 10.”', prompt: 'From this list: [paste the list]. Make a table: item, rough amount, renewal or due month, keep / cancel / check, and a reminder date 2 weeks before. Flag free trials and auto-renewals.', check: 'No card numbers, logins or statements. Confirm real dates and cancellation terms with each company.' },
    lCall: { t: 'Draft a call script to book or move an appointment', ex: '“Need to move a parent’s follow-up from Tuesday to a Thursday afternoon. They’ll need a ride.”', prompt: 'Write a short, polite phone script and a backup text to reschedule an appointment. Include what to have ready, 2 time options to offer, and questions to ask before hanging up.', check: 'Names, birth dates, diagnoses and insurance IDs stay out.' },
    lTrip: { t: 'Build a trip prep checklist', ex: '“Four of us, international trip in May, kids 6 and 10, one passport expiring.”', prompt: 'Make a trip prep checklist working backward from the travel date: documents to check, what to book when, packing by person, and things to arrange at home. Mark items I should verify on an official site.', check: 'Check passport and visa rules on travel.state.gov. AI dates can be wrong.' },
    brief: { t: 'Turn this week’s notes into a one-page owner’s brief', ex: '“Walk-in cooler repair Tuesday. Two staff asking about January hours. Landlord wants a lease answer by Friday.”', prompt: 'Here are a few notes from this week, with names and private details removed: [paste]. Turn them into a one-page brief with three parts: decisions I need to make, follow-ups and who owns them, and what can wait. Use only what is in my notes and tell me if anything is unclear.', check: 'Nothing was added that isn’t in your notes, and no names slipped in.' },
    ccUpdate: { t: 'Give every location the same five-line Friday update', ex: '“Wins: two new families started. Problem: the toddler room sink leaks. Staffing: one opening shift uncovered Tuesday.”', prompt: 'Draft a five-line weekly update template each location director can fill in within two minutes: wins, problems, staffing, families waiting on a reply, and anything the owner needs to decide. Keep it plain, and show one filled-in example using sample details.', check: 'Updates use roles, not child or family names.' },
    ccFaq: { t: 'Turn your public answers into drafts for the questions parents ask most', ex: '“Do you have a spot for a two-year-old in March?” “What’s your sick-day policy?”', prompt: 'Here are answers we already share publicly, from our website or approved handbook: [paste]. Draft short, friendly replies to the five questions parents ask most, using only this text. Mark anything you had to guess.', check: 'A director reviews every reply before it’s used. No promises about openings, ratios or prices.' },
    ccTour: { t: 'Turn this week’s tours into a follow-up checklist', ex: 'A family toured the toddler room on Tuesday and asked about a March start.', prompt: 'Make a one-page checklist for following up after a center tour: what to send the same day, what to check after a week, and when to stop. Use this example: a family touring the toddler room for a March start.', check: 'It fits how your center already works, and no real family details are used.' },
    ccDeadlines: { t: 'Put renewals, trainings and orders on one deadlines list', ex: '“CPR renewals for two staff in February, fire inspection in March, art supplies reordered monthly.”', prompt: 'Here is a list of renewals, trainings and supply orders with due dates: [paste the list]. Turn it into a reminder checklist sorted by month, with a column for who checks each one. I’ll swap in real dates myself.', check: 'A person still confirms each date against the official source.' },
    ccCoverage: { t: 'Write the checklist for your next call-out morning', ex: 'Two teachers call out at 6:40 a.m. at one location.', prompt: 'Write a short checklist a director can follow on a call-out morning: who to contact first, what to check before moving anyone, and who makes the final call. Leave blanks for our own contacts and rules.', check: 'Staffing and ratio decisions stay with the director and your licensing rules.' },
    rSupplier: { t: 'Turn a confusing supplier message into a clear reply', ex: '“Avocado case price up 18% from Monday, pack size changing to 48.”', prompt: 'Here is a supplier message with our account details removed: [paste]. Draft a short, polite reply asking what I still need to know about the item, pack size or price change. Don’t agree to anything or place an order.', check: 'You read it and send it yourself.' },
    rCatering: { t: 'Turn your open catering inquiries into a follow-up list', ex: '“20-person office lunch Thursday. 40-person birthday on the 18th. A quote request with no date.”', prompt: 'Here are our open catering and private-event inquiries, with names and contact details removed: [paste]. Make a follow-up list, oldest first: what each one asked for, what I still need to confirm (headcount, date, dietary needs, delivery), and a one-line next step. Don’t quote prices or promise availability.', check: 'You confirm prices, allergens, availability and capacity before replying to anyone.' },
    rReviews: { t: 'Turn this month’s reviews into three themes', ex: '“Loved the tacos, but waited 25 minutes.” “Perfect for a work lunch.”', prompt: 'Here are recent public reviews of our restaurant: [paste]. Group them into three to five themes with one short example each, and note what guests praise most. Don’t write replies yet.', check: 'The themes match what you see day to day. Public reviews only.' },
    rLinks: { t: 'Check that your menu, hours and ordering links match everywhere', ex: 'Your website says open until 9. A delivery app says 10.', prompt: 'Give me a 10-minute checklist for making sure our menu, hours and ordering links match across our website, Google Business Profile and delivery listings.', check: 'You make any changes yourself in each listing.' },
    rShifts: { t: 'Start a shift-swap log your managers will actually fill in', ex: '“Sam covered Jo’s Friday close. Tip sheet not updated yet.”', prompt: 'Make a one-page log a manager fills in when shifts swap: date, who covered, who approved it, and whether scheduling and tip sheets were updated. Leave it blank so we can use it on paper or a shared sheet.', check: 'Payroll is still approved by a person in your payroll system.' },
    rCount: { t: 'Pick the ten items worth counting every week', ex: 'A list like: avocados, brisket, cheese, tortillas, limes, cooking oil…', prompt: 'Here is a list of our ingredients: [paste the list]. Help me pick the ten that cost the most or vary the most, and draft a short weekly count sheet for just those.', check: 'You choose the final list.' },
    replies: { t: 'Turn your public info into drafts for your five most common questions', ex: '“Are you open on holidays?” “Do you take walk-ins?”', prompt: 'Here is information we already share publicly: [paste]. Draft short replies to the five questions customers ask most, using only this text. Mark anything you had to guess.', check: 'You review every reply before it’s used.' },
    followups: { t: 'Turn open threads into one follow-up list', ex: '“Quote sent Monday, no answer. Supplier owes a credit. Customer asked about Saturday hours.”', prompt: 'Here are this week’s open threads, with names replaced by roles: [paste]. List each follow-up, who owns it and when it’s due, oldest first.', check: 'Nothing is sent automatically. You decide what to chase.' },
    meeting: { t: 'Turn meeting notes into decisions and owners', ex: '“Talked about January hours, new uniform order, holiday party date.”', prompt: 'Here are notes from a team meeting, with names replaced by roles: [paste]. List the decisions, the follow-ups with owners, and the open questions.', check: 'The owner of each follow-up agrees with it.' },
    promo: { t: 'Write one local promotion from what’s already approved', ex: 'An offer like: free coffee with any breakfast before 9 a.m. in January.', prompt: 'Using only this approved public information about our business: [paste description, hours, current offer], draft three short posts for a local promotion. Don’t invent offers, prices or dates.', check: 'You approve and post it yourself.' },
    vendor: { t: 'Turn a vendor message into a clear reply', ex: '“Delivery moving from Tuesday to Thursday starting next month.”', prompt: 'Here is a vendor message with account details removed: [paste]. Draft a short reply asking the questions I still need answered. Don’t agree to anything or place an order.', check: 'You read it and send it yourself.' },
    deadlines: { t: 'Put admin deadlines on one checklist', ex: '“Insurance renewal in March, license renewal in June, quarterly taxes.”', prompt: 'Here is a list of renewals and admin tasks with due dates: [paste the list]. Turn it into a reminder checklist sorted by month, with who checks each one.', check: 'A person confirms each real date.' },
    location: { t: 'Write down what your next location needs to have', ex: '“2,000 to 3,000 sq ft, parking, within 15 minutes of the current site.”', prompt: 'Help me write criteria for a new location: area, size, budget range, must-haves and deal-breakers. Then give me a short checklist for reviewing public commercial listings by hand each week.', check: 'Nothing monitors listings automatically. You or a broker check them.' }
  };
  const MAP = {
    childcare: { 'Finding last-minute coverage': 'ccCoverage', 'Answering the same parent questions': 'ccFaq', 'Following up on inquiries or tours': 'ccTour', 'Tracking renewals, training or supply orders': 'ccDeadlines', 'Getting a clear update from each location': 'ccUpdate', 'Filling open spots': 'ccOpen', 'Keeping families enrolled': 'ccReenroll', 'Planning another location': 'ccLocation', 'A post about open spots': 'ccOpen', 'A waitlist check-in message': 'ccWaitlist', 'A re-enrollment note for families': 'ccReenroll', 'A new-center checklist': 'ccLocation', 'A director’s weekly update': 'ccUpdate', 'A tour follow-up checklist': 'ccTour', 'Drafts for common parent questions': 'ccFaq', 'An upcoming-deadlines list': 'ccDeadlines' },
    restaurant: { 'Shift changes & timekeeping': 'rShifts', 'Vendor messages & price changes': 'rSupplier', 'Inventory & items running out': 'rCount', 'Catering or private-event inquiries': 'rCatering', 'Menu, reviews & local marketing': 'rReviews', 'Manager handoffs': 'brief', 'Planning another location': 'location', 'A new-location checklist': 'location', 'Manager’s weekly brief': 'brief', 'Supplier email draft': 'rSupplier', 'A catering reply template': 'rCatering', 'A review-theme summary': 'rReviews', 'A public menu / ordering link check': 'rLinks' },
    general: { 'Customer messages & follow-ups': 'replies', 'Scheduling': 'followups', 'Orders, stock or vendors': 'vendor', 'Billing or reporting': 'brief', 'Marketing': 'promo', 'A weekly brief': 'brief', 'Drafts for common replies': 'replies', 'A follow-up list': 'followups', 'A deadlines list': 'deadlines' },
    retail: { 'Answering the same customer questions': 'rtReplies', 'Writing product listings': 'rtListing', 'Order updates and returns': 'rtDelay', 'Social posts and promos': 'rtPosts', 'Restocking and vendor emails': 'rtReorder', 'Reviews and unhappy customers': 'rtReviews', 'A set of saved replies': 'rtReplies', 'A product description draft': 'rtListing', 'A delayed-order message': 'rtDelay', 'A week of post ideas': 'rtPosts', 'A reorder email to a vendor': 'rtReorder', 'A review-theme summary': 'rtReviews', 'Other': 'rtReplies', 'Something else / not sure': 'rtReplies' },
    pro: { 'Chasing clients for documents': 'pfDocs', 'Invoice and payment reminders': 'pfPay', 'Writing proposals and quotes': 'pfProposal', 'Extra requests beyond the agreement': 'pfScope', 'Call notes and next steps': 'pfRecap', 'Scheduling, no-shows and reschedules': 'pfResched', 'A document request checklist': 'pfDocs', 'A polite payment reminder': 'pfPay', 'A proposal outline from notes': 'pfProposal', 'A reply to an extra request': 'pfScope', 'A call recap email': 'pfRecap', 'A reschedule message template': 'pfResched', 'Other': 'pfRecap', 'Something else / not sure': 'pfRecap' },
    home: { 'Writing quotes and estimates': 'hsQuote', 'Following up on open quotes': 'hsFollow', 'Calls, texts and new leads': 'hsLead', 'Scheduling, no-shows and reschedules': 'hsRemind', 'Job notes for invoices': 'hsNotes', 'Reviews and customer questions': 'hsReviews', 'A quote I can reuse': 'hsQuote', 'A quote follow-up text': 'hsFollow', 'A quick reply to new leads': 'hsLead', 'A reminder and cancellation message': 'hsRemind', 'Tidy job notes for billing': 'hsNotes', 'Other': 'hsLead', 'Something else / not sure': 'hsLead' },
    other: { 'Emails and repeat questions': 'gReply', 'Following up with people': 'gFollow', 'Invoices and getting paid': 'gPay', 'Posting and promoting': 'gPosts', 'Notes, files and to-dos': 'gNotes', 'Fitting it around my job': 'gHours', 'A reply for common questions': 'gReply', 'A follow-up message draft': 'gFollow', 'A polite payment reminder': 'gPay', 'A month of post ideas': 'gPosts', 'A plan for my limited hours': 'gHours', 'Other': 'gReply', 'Something else / not sure': 'gReply' },
    life: { 'School emails & forms': 'lSchool', 'Family calendar & activities': 'lBrief', 'Appointments to book or move': 'lCall', 'Bills, renewals & subscriptions': 'lRenew', 'Trips & travel documents': 'lTrip', 'Helping an aging parent': 'lHandoff', 'A weekly family brief': 'lBrief', 'A school-email deadline list': 'lSchool', 'A “you own this” handoff note': 'lHandoff', 'A renewals & due-dates list': 'lRenew', 'A trip prep checklist': 'lTrip', 'A call script for appointments': 'lCall', 'Other': 'lBrief', 'Something else / not sure': 'lBrief' },
    help: { 'Keeping up with messages & follow-ups': 'followups', 'Knowing what needs my attention': 'brief', 'Team updates & meetings': 'meeting', 'Marketing & events': 'promo', 'Vendors & supplies': 'vendor', 'Staffing & admin': 'deadlines', 'Finding new locations': 'location' }
  };
  const tileHtml = k => `<label class="tile k-${k}"><input type="checkbox" value="${k}" data-key="types" data-src="" data-plain="1"${S.types.includes(k) ? ' checked' : ''}><span class="tb"><span class="tk"></span>${art(k)}<span class="tn">${BRANCHES[k].name}<small>${BRANCHES[k].sub}</small></span>${SILK[k] ? `<img class="silk" src="${SILK[k]}" alt="">` : ''}</span></label>`;
  function quickWins() {
    const out = [], used = new Set();
    const biz = () => sel().filter(k => k !== 'life');
    const across = biz().length > 1 ? 'Across your businesses' : (sel()[0] ? label(sel()[0]) : 'Your business');
    const add = (id, forL, k) => { if (!id || used.has(id) || out.length >= 3) return; used.add(id); out.push({ ...W[id], id, forL, k }); };
    const done = sel().filter(answered);
    // first question's picks lead: they name what pulls the owner away this week
    const queues = done.map(k => { const m = MAP[k] || MAP.general; const b = S.br[k]; return { k, ids: [...b.a0, ...b.a1].map(v => m[v]).filter(Boolean) }; });
    const bizDone = done.filter(k => k !== 'life');
    if (done.length >= 2) queues.forEach(q => add(q.ids.find(id => !used.has(id)), label(q.k), q.k));
    if (bizDone.length >= 2) {
      const views = S.combo.filter(v => v !== 'Keep them separate' && v !== 'Other');
      const separate = S.combo.includes('Keep them separate') && !views.length;
      if (views.length && out.length < 4) { used.add('brief'); out.push({ id: 'combo', t: 'Sketch one weekly view across your businesses', ex: views.join(' · '), prompt: `I run ${bizDone.map(k => label(k).toLowerCase()).join(' and ')} businesses. Design a simple one-page weekly view I can fill in by hand or in a spreadsheet, with these parts: ${views.map(v => v.toLowerCase()).join('; ')}. Give each business its own column or row so nothing gets mixed up, and show where a total across both makes sense and where it doesn’t. Suggest the 3 to 5 numbers or items worth tracking for each part, and keep it to what I can update in 10 minutes a week. Ask me 3 questions first if anything is unclear.`, check: 'You fill in real numbers yourself. Keep each business’s money and records separate in your actual books.', forL: 'Across your businesses', k: '' }); }
      else if (!separate && out.length < 4 && !used.has('brief')) { used.add('brief'); out.push({ ...W.brief, id: 'cross', t: 'Write one Monday brief for all your businesses', ex: bizDone.map(k => `${label(k)}: a few lines from this week`).join(' · '), prompt: `Here are a few notes from this week, with names and private details removed, labeled by business: ${bizDone.map(k => '[' + label(k) + ' notes]').join(', ')}. Make one short brief with a separate section for each business: decisions I need to make, follow-ups and who owns them, and what can wait. Don’t mix details between businesses, and only point out something shared if it is clearly in both sets of notes.`, check: 'Each section only uses that business’s notes.', forL: 'Across your businesses', k: '' }); }
    }
    let more = true;
    while (out.length < 3 && more) { more = false; for (const q of queues) { const id = q.ids.find(x => !used.has(x)); if (id) { add(id, label(q.k), q.k); more = true; } } }
    S.help.forEach(h => add(MAP.help[h], across, biz().length === 1 ? biz()[0] : ''));
    if (biz().length) ['brief', 'followups', 'replies'].forEach(id => add(id, across, biz().length === 1 ? biz()[0] : ''));
    else ['lBrief', 'lSchool'].forEach(id => add(id, 'Life at home', 'life'));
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
      <p class="lede">Pick all that fit. Home counts too.</p>
      <fieldset><legend class="sr">Your businesses</legend><div class="tiles">
      ${ORDER.filter(k => k !== 'life').map(tileHtml).join('')}
      </div>
      <p class="also">And at home</p>
      <div class="tiles wide">${tileHtml('life')}</div>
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
      <div class="ribbon">${SILK[k] ? `<img src="${SILK[k]}" alt="">` : ''}<p class="k">${esc(label(k))} · ${k === 'life' ? 'Questions for home' : k === 'other' ? 'Questions for any business' : 'Industry questions'}</p></div>
      <p class="qn">Question ${b.step + 1} of 2</p>
      <h2 tabindex="-1">${esc(q.label)}</h2>
      <fieldset><legend class="sr">${esc(q.label)} Choose any.</legend>${chips('a' + b.step, q.opts, { src: k })}</fieldset>
      ${b.step === 1 ? `<button type="button" class="add" data-detail="det-${k}" aria-expanded="${b.det ? 'true' : 'false'}" aria-controls="det-${k}"${b.det ? ' hidden' : ''}>Add a detail</button>
      <div id="det-${k}" class="inline"${b.det ? '' : ' hidden'}><label class="sr" for="det-${k}-t">Add a detail</label><textarea id="det-${k}-t" rows="2" maxlength="800" placeholder="Anything that helps, in your own words. No names needed." data-text="det" data-src="${k}">${esc(b.det)}</textarea></div>` : ''}
      <div class="nav"><span style="display:flex;gap:18px;flex-wrap:wrap"><button type="button" class="ghost" data-go="back">Back</button><button type="button" class="ghost" data-go="skip">${b.a0.length || b.a1.length || b.det.trim() ? 'Skip the rest' : 'Skip ' + esc(label(k))}</button></span><button type="button" class="btn" data-go="next">Next</button></div>
      </div>
      ${ks.length > 1 ? '<p class="help" style="margin-top:18px">Each business keeps its own answers.</p>' : ''}`;
    },

    combo: () => `
      ${note('Only if it’s useful. Separate is a fine answer.', 70)}
      <p class="k">Across your businesses</p>
      <h2 tabindex="-1">Would it help to see them together?</h2>
      <p class="help" style="margin:-6px 0 16px">Pick what you’d want in one place.</p>
      <fieldset><legend class="sr">Choose any</legend>${chips('combo', COMBO)}</fieldset>
      ${nav()}`,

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
      <p class="help">Before you paste anything, take out names, account numbers and anything private.</p>
      ${card}
      ${more ? `<div class="more"><h3>More ideas for this week</h3><div style="margin-top:8px">${more}</div></div>` : ''}
      ${answered('life') ? `<p class="help hk">Handing a whole area of home life to your partner? Try <a href="https://myhousekind.com/" target="_blank" rel="noopener">Housekind</a>.</p>` : ''}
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
      return `<h3 class="sub" id="sendH" style="margin-top:0">Answers received</h3>
        <div class="alert ok" role="status" tabindex="-1">Your reference is <span class="ref">${esc(S.ref)}</span>. Your setup plan will arrive by email.</div>
        <p class="help" style="margin-top:14px">Optional: email a blank template or a screenshot with anything identifying covered. Keep the reference in the subject line.</p>
        <ul class="plain"><li>No records about children or families</li><li>No staff names, timecards or pay details</li><li>No health, bank or card information, logins or customer lists</li></ul>
        <div class="row"><a class="btn sec" href="mailto:${esc(CONFIG.exampleInbox)}?subject=${subj}">Email a redacted example</a></div>`;
    }
    if (!S.sendOpen) return `<h3 class="sub" id="sendH" style="margin-top:0">Want a setup plan for your assistant?</h3>
      <p class="help">Optional. Send your answers to get a scoped plan by email: what to connect, what to automate and what to streamline.</p>
      <div class="row"><button type="button" class="btn sec" data-go="open">Get my setup plan</button></div>`;
    const row = (k, v) => v ? `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>` : '';
    const biz = sel().map(k => {
      const b = S.br[k], B = BRANCHES[k];
      return `<p class="sh"><span>${esc(label(k))}</span><button type="button" class="edit" data-tabgo="${k}">Edit</button></p><dl>${answered(k) ? row(B.qs[0].label, list(b.a0, b.a0Other)) + row(B.qs[1].label, list(b.a1, b.a1Other)) + row('Detail', b.det) : '<dd class="help">Skipped</dd>'}</dl>`;
    }).join('');
    return `<h3 class="sub" id="sendH" style="margin-top:0">Get your setup plan</h3>
      <details class="summary" open><summary>What you’ll send</summary>
        ${biz}
        <p class="sh"><span>Across your businesses</span><button type="button" class="edit" data-jump="help">Edit</button></p><dl>${multi() ? row('Wants in one place', list(S.combo, S.comboOther)) : ''}${row('Where else help would land', list(S.help, S.helpOther))}${row('Already using', list(S.tools, S.toolsOther))}${!S.help.length && !S.tools.length && !(multi() && S.combo.length) ? '<dd class="help">Nothing picked</dd>' : ''}</dl>
        <p class="sh"><span>What didn’t I ask?</span><button type="button" class="edit" data-jump="dump">Edit</button></p><dl><dd style="white-space:pre-wrap">${esc(S.dump) || '<span class="help">Nothing added</span>'}</dd></dl>
      </details>
      <div class="field"><label class="lab" for="email">Work email</label>
      <input type="email" id="email" autocomplete="email" inputmode="email" maxlength="200" data-text="email" data-src="" value="${esc(S.email)}" aria-describedby="emailHelp" required>
      <p class="help" id="emailHelp">Used only to send your plan.</p></div>
      <div class="hp" aria-hidden="true"><label for="hpWebsite">Website</label><input type="text" id="hpWebsite" tabindex="-1" autocomplete="off"></div>
      <div class="field"><label class="lab" for="name">Your name <span class="opt">(optional)</span></label>
      <input type="text" id="name" autocomplete="name" maxlength="120" data-text="name" data-src="" value="${esc(S.name)}"></div>
      <div class="priv">
        <p><b>Who sees this:</b> only Amy Anand, in a private inbox that requires sign-in. Your answers are not used for analytics or shared with anyone else.</p>
        <p><b>How long:</b> kept for 90 days from when you send them, then deleted automatically. They can be deleted sooner on request.</p>
      </div>
      ${S.error ? `<div class="alert err" role="alert" tabindex="-1"><b>That didn’t send.</b> Your answers are still here. ${esc(S.error)}<div class="row" style="margin-top:8px"><button type="button" class="edit" data-go="copyall">Copy my answers</button></div></div>` : ''}
      <div class="nav" style="margin-top:20px"><button type="button" class="ghost" data-go="close">Not now</button><button type="button" class="btn wide" data-go="send"${S.sending ? ' aria-disabled="true"' : ''}>${S.sending ? 'Sending…' : S.error ? 'Try again' : 'Send'}</button></div>
      <p class="need" id="need" role="alert"></p>`;
  }

  /* ---------- render & navigation ---------- */
  const multi = () => sel().filter(k => k !== 'life').length > 1;
  const SPINE = ['pick', 'biz', 'combo', 'help', 'tools', 'dump', 'result'];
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
    if (!emailOk()) { need('Add a work email for your plan.'); $('#email')?.focus(); return; }
    const hp = $('#hpWebsite')?.value || '';
    S.sending = true; S.error = ''; rerenderKeep();
    // One id per set of answers, so a retry after a dropped connection never creates a duplicate.
    if (!S.clientId) S.clientId = crypto.randomUUID ? crypto.randomUUID() : [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, '0')).join('');
    const payload = {
      v: 3, clientId: S.clientId, website: hp,
      businesses: sel().map(k => ({ type: k, label: label(k), questionSet: k, skipped: !answered(k), ...(answered(k) ? { q1: S.br[k].a0, q1Other: S.br[k].a0Other, q2: S.br[k].a1, q2Other: S.br[k].a1Other, detail: S.br[k].det } : {}) })),
      combo: multi() ? S.combo : [], comboOther: multi() ? S.comboOther : '', help: S.help, helpOther: S.helpOther, tools: S.tools, toolsOther: S.toolsOther,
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
    if (multi() && S.combo.length) L.push('', 'Wants in one place: ' + list(S.combo, S.comboOther));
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
        return go(multi() ? 'combo' : 'help');
      }
      return go(SPINE[SPINE.indexOf(cur) + 1]);
    }
    if (a === 'skip') { const sb = S.br[S.active]; sb.status = (sb.a0.length || sb.a1.length || sb.det.trim()) ? 'done' : 'skipped'; const n = nextOpen(); if (n) { S.active = n; return go('biz'); } return go(multi() ? 'combo' : 'help'); }
    if (a === 'back') {
      if (cur === 'biz') { const b = S.br[S.active]; if (b.step === 1) { b.step = 0; return go('biz'); } return go('pick'); }
      if (cur === 'help' && multi()) return go('combo');
      if (cur === 'combo' || cur === 'help') { S.active = sel()[sel().length - 1]; S.br[S.active].step = 1; return go('biz'); }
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
