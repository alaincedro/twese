/* Twese — single-page app. No build step. Data via Supabase RPC (see supabase/schema.sql). */
(() => {
'use strict';
const C = window.TWESE || {};
const $ = (s, el = document) => el.querySelector(s);
const app = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt = n => new Intl.NumberFormat('en-US').format(Math.round(n || 0));
const rwf = n => fmt(n) + ' RWF';
const pct = (a, b) => b > 0 ? Math.min(100, Math.round(a / b * 100)) : 0;
const base = () => location.href.split('#')[0];

/* ---------- i18n ---------- */
const T = {
 en: {
  nav_how:'How it works', nav_pricing:'Pricing', cta_create:'Create your event',
  sandbox:'Sandbox mode: payments are simulated and no real money moves.',
  foot_tag:'Together, every contribution counts.',
  foot_legal:'Kigali, Rwanda. Payments are processed by licensed partners; Twese never holds your funds.',
  hero_eyebrow:'Built for weddings & events in Rwanda',
  hero_h:'Every pledge, every franc, every guest. One link.',
  hero_p:'Twese replaces the committee notebook and the WhatsApp chaos. Guests pledge, pay by MoMo and RSVP in one place, and you see exactly who promised, who paid and who is coming.',
  hero_cta2:'See a live example',
  hero_note:'Free to start · No app to install · Works on any phone',
  how_h:'How it works', how_1h:'Create your event', how_1p:'Add your names, date, venue and contribution goal. It takes about 60 seconds.',
  how_2h:'Share one link', how_2p:'Send it on WhatsApp. Guests pledge, pay by MoMo now or later, and confirm whether they are coming.',
  how_3h:'Track everything', how_3p:'Your private dashboard shows pledged, collected, outstanding and attending. Send reminders with one tap.',
  why_h:'Why committees switch to Twese',
  why_1:'No more lost pledges', why_1p:'Every promise is recorded with a name, phone and amount, not just remembered.',
  why_2:'Transparent for the family', why_2p:'Totals update live, so there is no doubt about where contributions went.',
  why_3:'Know your headcount', why_3p:'RSVPs and guest counts sit beside contributions, so catering is planned on real numbers.',
  why_4:'Reminders that work', why_4p:'Polite, pre-written WhatsApp reminders for every unpaid pledge.',
  pricing_h:'Simple pricing', p_free:'Free', p_free_p:'Create an event, collect pledges and RSVPs, and use the dashboard.',
  p_fee:'3%', p_fee_p:'on contributions paid through Twese MoMo. Cash you record yourself is always free.',
  p_pro:'49,000 RWF', p_pro_p:'Pro event package: digital invitations with QR check-in, committee co-admins, and Excel export.',
  p_soon:'Coming soon',
  faq_h:'Questions', faq_1q:'Does Twese hold our money?', faq_1a:'No. In production, payments are collected by a licensed payment partner regulated by the National Bank of Rwanda and settled to the organiser. Twese only records and reports them.',
  faq_2q:'Do guests need an app or account?', faq_2a:'No. They open the link, pledge and pay with their mobile money number.',
  faq_3q:'Can we record cash contributions too?', faq_3a:'Yes. Record cash or bank transfers from the dashboard so the total is always complete.',
  faq_4q:'Is this live?', faq_4a:'This is the sandbox pilot. Payments are simulated, and everything else works for real.',
  planners_h:'Wedding planner, venue or committee lead?', planners_p:'Join the pilot and get Pro free for your first three events.',
  join:'Join the pilot',
  new_h:'Create your event', new_p:'Ready in 60 seconds. You get a public link for guests and a private link for your committee.',
  f_kind:'Type of event', f_title:'Event title', f_title_ph:'e.g. Aline & Eric’s Wedding', f_hosts:'Hosts / family', f_hosts_ph:'e.g. Families of Mugisha & Uwase',
  f_date:'Date', f_venue:'Venue', f_venue_ph:'e.g. Kigali Serena Hotel', f_goal:'Contribution goal (RWF)', f_story:'Message to guests',
  f_story_ph:'Thank your guests and tell them what their contribution supports.',
  f_org:'Your name', f_phone:'Your phone (MoMo)', f_create:'Create event',
  k_wedding:'Wedding', k_introduction:'Introduction (Gusaba)', k_birthday:'Birthday', k_graduation:'Graduation', k_fundraiser:'Community support', k_other:'Other',
  created_h:'Your event is live 🎉', created_p:'Share the guest link. Keep the dashboard link private: anyone with it can see phone numbers and record payments.',
  guest_link:'Guest link (share this)', admin_link:'Committee dashboard (keep private)', copy:'Copy', copied:'Copied',
  open_dash:'Open dashboard', open_page:'View guest page', share_wa:'Share on WhatsApp',
  raised:'collected', of_goal:'of', pledged:'Pledged', collected:'Collected', outstanding:'Outstanding', attending:'Attending', supporters:'supporters',
  pledge_h:'Contribute or pledge', f_name:'Your name', f_phone2:'Phone number', f_amount:'Amount (RWF)', custom:'Other',
  f_msg:'Message for the hosts (optional)', f_anon:'Hide my name on the public wall', rsvp:'Will you attend?',
  yes:'Yes', maybe:'Maybe', no:'No', guests:'Number of guests (including you)',
  pay_now:'Pledge & pay now with MoMo', pay_later:'Pledge now, pay later', rsvp_only:'Just RSVP',
  wall_h:'Wall of love', wall_empty:'Be the first to contribute.', anon:'A well-wisher', paid:'paid', pledge_word:'pledged',
  your_pledge:'Your pledge', balance:'Balance', pay_balance:'Pay balance with MoMo', thanks:'Murakoze! Thank you.',
  momo_h:'Pay with Mobile Money', momo_test:'TEST', momo_amount:'Amount to pay', momo_go:'Send payment request',
  momo_wait:'Approve the payment on your phone…', momo_wait_p:'Sandbox: approval is simulated automatically.',
  momo_ok:'Payment confirmed', momo_ref:'Reference', close:'Close', cancel:'Cancel',
  dash_h:'Committee dashboard', all:'All', unpaid:'Unpaid', paid_f:'Fully paid', export:'Export CSV',
  th_guest:'Guest', th_rsvp:'RSVP', th_pledged:'Pledged', th_paid:'Paid', th_bal:'Balance', th_act:'',
  remind:'Remind', record:'Record cash', record_h:'Record a cash or bank payment', method:'Method', cash:'Cash', bank:'Bank transfer', save:'Save',
  no_pledges:'No pledges yet. Share your guest link to get started.', not_found:'Event not found.', not_auth:'This dashboard link is not valid.',
  join_h:'Join the Twese pilot', role:'You are a…', r_planner:'Wedding planner', r_venue:'Venue', r_committee:'Committee lead', r_vendor:'Vendor', r_other:'Other',
  join_ok:'You’re on the list. We’ll call you within 48 hours.',
  e_phone:'Please enter a valid phone number, e.g. 078 123 4567.', e_generic:'Something went wrong. Please try again.', e_name:'Please enter your name.', e_amount:'Please choose an amount of at least 100 RWF.',
  setup:'The backend is not configured yet.',
  demo_h:'Example', refresh:'Updates automatically'
 },
 rw: {
  nav_how:'Uko bikora', nav_pricing:'Ibiciro', cta_create:'Tangiza ibirori byawe',
  sandbox:'Igerageza: kwishyura ni ukwigana, nta mafaranga nyayo yoherezwa.',
  foot_tag:'Twese hamwe, buri musanzu urabarwa.',
  foot_legal:'Kigali, u Rwanda. Kwishyura bikorwa n’abafatanyabikorwa bemewe; Twese ntibika amafaranga yanyu.',
  hero_eyebrow:'Byakorewe ubukwe n’ibirori mu Rwanda',
  hero_h:'Buri sezerano, buri faranga, buri mushyitsi. Ihuza rimwe.',
  hero_p:'Twese isimbura ikayi ya komite n’akajagari ka WhatsApp. Abashyitsi basezerana, bishyura kuri MoMo kandi bemeza ko bazaza ahantu hamwe, nawe ukabona neza uwasezeranye, uwishyuye n’uzaza.',
  hero_cta2:'Reba urugero',
  hero_note:'Gutangira ni ubuntu · Nta porogaramu yo gushyiramo · Ikora kuri telefone iyo ari yo yose',
  how_h:'Uko bikora', how_1h:'Tangiza ibirori', how_1p:'Shyiramo amazina, itariki, aho bizabera n’intego y’imisanzu. Bifata umunota umwe.',
  how_2h:'Sangiza ihuza rimwe', how_2p:'Ryohereze kuri WhatsApp. Abashyitsi basezerana, bishyura kuri MoMo ubu cyangwa nyuma, kandi bemeze niba bazaza.',
  how_3h:'Kurikirana byose', how_3p:'Dashboard yawe yerekana ibyasezeranyijwe, ibyakusanyijwe, ibisigaye n’abazaza. Ohereza kwibutsa ukanze rimwe.',
  why_h:'Impamvu komite zihitamo Twese',
  why_1:'Nta sezerano ryibagirana', why_1p:'Buri sezerano ryandikwa n’izina, telefone n’amafaranga.',
  why_2:'Umucyo ku muryango', why_2p:'Imibare ihita ivugururwa, nta gushidikanya aho imisanzu yagiye.',
  why_3:'Menya umubare w’abashyitsi', why_3p:'Abemeje kuza bari kumwe n’imisanzu, bityo amafunguro ateganywa ku mibare nyayo.',
  why_4:'Kwibutsa gukora', why_4p:'Ubutumwa bwa WhatsApp bwiteguye ku musanzu wose utarishyurwa.',
  pricing_h:'Ibiciro byoroshye', p_free:'Ubuntu', p_free_p:'Tangiza ibirori, kusanya amasezerano n’abazaza, ukoreshe dashboard.',
  p_fee:'3%', p_fee_p:'ku misanzu yishyuwe binyuze kuri MoMo ya Twese. Amafaranga y’intoki wandika ni ubuntu.',
  p_pro:'49,000 RWF', p_pro_p:'Pro: ubutumire bwa digitale bufite QR, abayobozi ba komite benshi na Excel.',
  p_soon:'Biraje vuba',
  faq_h:'Ibibazo', faq_1q:'Twese ibika amafaranga yacu?', faq_1a:'Oya. Mu buryo nyabwo, kwishyura bikorwa n’umufatanyabikorwa wemewe na Banki Nkuru y’u Rwanda, amafaranga akajya ku muteguye ibirori. Twese irabyandika gusa.',
  faq_2q:'Abashyitsi bakeneye porogaramu?', faq_2a:'Oya. Bafungura ihuza, basezerana bakishyura na nimero ya MoMo.',
  faq_3q:'Dushobora kwandika amafaranga y’intoki?', faq_3a:'Yego. Yandike muri dashboard kugira ngo igiteranyo kibe cyuzuye.',
  faq_4q:'Ibi birakora koko?', faq_4a:'Iri ni igerageza. Kwishyura ni ukwigana, ibindi byose birakora.',
  planners_h:'Uri umutegura-bukwe, ufite salle cyangwa uyobora komite?', planners_p:'Injira mu igerageza uhabwe Pro ku buntu ku birori 3 bya mbere.',
  join:'Injira mu igerageza',
  new_h:'Tangiza ibirori byawe', new_p:'Umunota umwe. Ubona ihuza ry’abashyitsi n’ihuza ryihariye rya komite.',
  f_kind:'Ubwoko bw’ibirori', f_title:'Izina ry’ibirori', f_title_ph:'urugero: Ubukwe bwa Aline na Eric', f_hosts:'Abatumira / umuryango', f_hosts_ph:'urugero: Imiryango ya Mugisha na Uwase',
  f_date:'Itariki', f_venue:'Aho bizabera', f_venue_ph:'urugero: Kigali Serena Hotel', f_goal:'Intego y’imisanzu (RWF)', f_story:'Ubutumwa ku bashyitsi',
  f_story_ph:'Shimira abashyitsi ubabwire icyo umusanzu wabo uzafasha.',
  f_org:'Izina ryawe', f_phone:'Telefone yawe (MoMo)', f_create:'Tangiza',
  k_wedding:'Ubukwe', k_introduction:'Gusaba', k_birthday:'Isabukuru', k_graduation:'Kurangiza amashuri', k_fundraiser:'Gufashanya', k_other:'Ibindi',
  created_h:'Ibirori byawe biratangiye 🎉', created_p:'Sangiza ihuza ry’abashyitsi. Ihuza rya dashboard rigumane ibanga: uwaribona yabona telefone akanandika ubwishyu.',
  guest_link:'Ihuza ry’abashyitsi (sangiza)', admin_link:'Dashboard ya komite (ibanga)', copy:'Koporora', copied:'Byakoporowe',
  open_dash:'Fungura dashboard', open_page:'Reba urupapuro rw’abashyitsi', share_wa:'Sangiza kuri WhatsApp',
  raised:'byakusanyijwe', of_goal:'kuri', pledged:'Byasezeranyijwe', collected:'Byakusanyijwe', outstanding:'Ibisigaye', attending:'Abazaza', supporters:'abatanze',
  pledge_h:'Tanga cyangwa usezerane umusanzu', f_name:'Izina ryawe', f_phone2:'Nimero ya telefone', f_amount:'Amafaranga (RWF)', custom:'Ayandi',
  f_msg:'Ubutumwa ku batumira (si ngombwa)', f_anon:'Ntugaragaze izina ryanjye', rsvp:'Uzaza?',
  yes:'Yego', maybe:'Birashoboka', no:'Oya', guests:'Umubare w’abazaza (nawe urimo)',
  pay_now:'Sezerana kandi wishyure kuri MoMo', pay_later:'Sezerana, uzishyure nyuma', rsvp_only:'Emeza ko uzaza gusa',
  wall_h:'Urukuta rw’urukundo', wall_empty:'Ba uwa mbere gutanga.', anon:'Umugiraneza', paid:'yishyuwe', pledge_word:'yasezeranyijwe',
  your_pledge:'Isezerano ryawe', balance:'Asigaye', pay_balance:'Ishyura asigaye kuri MoMo', thanks:'Murakoze cyane!',
  momo_h:'Ishyura kuri Mobile Money', momo_test:'IGERAGEZA', momo_amount:'Amafaranga yo kwishyura', momo_go:'Ohereza icyifuzo cyo kwishyura',
  momo_wait:'Emeza kwishyura kuri telefone yawe…', momo_wait_p:'Igerageza: kwemeza bikorwa mu buryo bwikora.',
  momo_ok:'Kwishyura byemejwe', momo_ref:'Indango', close:'Funga', cancel:'Hagarika',
  dash_h:'Dashboard ya komite', all:'Byose', unpaid:'Batarishyura', paid_f:'Barishyuye', export:'Kuramo CSV',
  th_guest:'Umushyitsi', th_rsvp:'Azaza', th_pledged:'Yasezeranye', th_paid:'Yishyuye', th_bal:'Asigaye', th_act:'',
  remind:'Ibutsa', record:'Andika ay’intoki', record_h:'Andika ubwishyu bw’intoki cyangwa banki', method:'Uburyo', cash:'Intoki', bank:'Banki', save:'Bika',
  no_pledges:'Nta masezerano arabaho. Sangiza ihuza ry’abashyitsi.', not_found:'Ibirori ntibibonetse.', not_auth:'Iri huza rya dashboard ntiryemewe.',
  join_h:'Injira mu igerageza rya Twese', role:'Uri…', r_planner:'Umutegura-bukwe', r_venue:'Salle', r_committee:'Uyobora komite', r_vendor:'Ucuruza serivisi', r_other:'Ibindi',
  join_ok:'Wanditswe. Tuzaguhamagara mu masaha 48.',
  e_phone:'Andika nimero ya telefone nyayo, urugero 078 123 4567.', e_generic:'Habaye ikibazo. Ongera ugerageze.', e_name:'Andika izina ryawe.', e_amount:'Hitamo nibura 100 RWF.',
  setup:'Seriveri ntiramenyekana.',
  demo_h:'Urugero', refresh:'Bihita bivugururwa'
 }
};
let lang = localStorage.getItem('twese_lang') || 'en';
const t = k => (T[lang] && T[lang][k] != null) ? T[lang][k] : (T.en[k] != null ? T.en[k] : k);
function applyStatic() {
  document.documentElement.lang = lang === 'rw' ? 'rw' : 'en';
  document.querySelectorAll('[data-i18n]').forEach(el => el.textContent = t(el.dataset.i18n));
  $('#lang').textContent = lang === 'en' ? 'RW' : 'EN';
}
$('#lang').onclick = () => { lang = lang === 'en' ? 'rw' : 'en'; localStorage.setItem('twese_lang', lang); applyStatic(); route(); };
document.querySelectorAll('[data-scroll]').forEach(a => a.addEventListener('click', e => {
  e.preventDefault(); const id = a.dataset.scroll;
  const go = () => document.getElementById(id)?.scrollIntoView({behavior:'smooth'});
  if (location.hash && location.hash !== '#/') { location.hash = '#/'; setTimeout(go, 80); } else go();
}));

/* ---------- API ---------- */
async function rpc(fn, args) {
  if (!C.url || !C.key) throw new Error('setup');
  const r = await fetch(`${C.url}/rest/v1/rpc/${fn}`, {
    method: 'POST', headers: { apikey: C.key, 'Content-Type': 'application/json' }, body: JSON.stringify(args || {})
  });
  const body = await r.json().catch(() => null);
  if (!r.ok) throw new Error((body && body.message) || 'error');
  return body;
}
const errMsg = e => ({ invalid_phone: t('e_phone'), missing_name: t('e_name'), invalid_amount: t('e_amount'), setup: t('setup'),
  missing_fields: t('e_name'), event_not_found: t('not_found'), not_authorised: t('not_auth') }[e.message] || t('e_generic'));

/* ---------- UI helpers ---------- */
function toast(msg) { const el = $('#toast'); el.textContent = msg; el.hidden = false; clearTimeout(toast._t); toast._t = setTimeout(() => el.hidden = true, 2600); }
function modal(html) { const m = $('#modal'); m.innerHTML = `<div class="box" role="dialog" aria-modal="true">${html}</div>`; m.hidden = false;
  m.onclick = e => { if (e.target === m) closeModal(); }; return m; }
function closeModal() { const m = $('#modal'); m.hidden = true; m.innerHTML = ''; }
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
const initials = n => (n || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('');
const kindLabel = k => t('k_' + (k || 'other'));
const dateStr = d => d ? new Date(d + 'T12:00:00').toLocaleDateString(lang === 'rw' ? 'fr-RW' : 'en-GB', { weekday:'long', day:'numeric', month:'long', year:'numeric' }) : '';
function copyBtn(root) { root.querySelectorAll('[data-copy]').forEach(b => b.onclick = async () => {
  const v = $(b.dataset.copy).value; try { await navigator.clipboard.writeText(v); } catch { $(b.dataset.copy).select(); document.execCommand('copy'); }
  toast(t('copied')); }); }
function chipGroup(root, name, onPick) { root.querySelectorAll(`[data-chip="${name}"]`).forEach(c => c.onclick = () => {
  root.querySelectorAll(`[data-chip="${name}"]`).forEach(x => x.setAttribute('aria-pressed', 'false'));
  c.setAttribute('aria-pressed', 'true'); onPick(c.dataset.v); }); }
const waLink = text => 'https://wa.me/?text=' + encodeURIComponent(text);
const loading = () => { app.innerHTML = '<div class="empty"><div class="spin"></div></div>'; };

/* ---------- Pages ---------- */
function home() {
  document.title = 'Twese — Pledges, contributions & RSVPs for Rwandan events';
  const demo = C.demo ? `<a class="btn btn-ghost" href="#/e/${esc(C.demo)}">${t('hero_cta2')}</a>` : '';
  app.innerHTML = `
  <section class="hero">
    <div>
      <span class="eyebrow">${t('hero_eyebrow')}</span>
      <h1>${t('hero_h')}</h1>
      <p class="lead">${t('hero_p')}</p>
      <div class="ctas"><a class="btn" href="#/new">${t('cta_create')} →</a>${demo}</div>
      <p class="muted small">${t('hero_note')}</p>
    </div>
    <div class="mock" aria-hidden="true">
      <span class="tag">${t('demo_h')}</span>
      <div class="muted small">${t('k_wedding')} · 14.02.2027 · Kigali</div>
      <h3 style="font-size:1.35rem;margin:6px 0 14px">Aline &amp; Eric</h3>
      <div class="row"><b>6,450,000 RWF</b><span class="muted small">${t('of_goal')} 8,000,000</span></div>
      <div class="bar"><i style="width:81%"></i></div>
      <div class="row small muted"><span>142 ${t('supporters')}</span><span>318 ${t('attending').toLowerCase()}</span></div>
      <hr style="border:0;border-top:1px solid var(--line);margin:16px 0">
      ${[['Diane M.','100,000','Imana ibahe umugisha!'],['Jean Paul K.','50,000',''],[t('anon'),'200,000','']].map(([n,a,m])=>`
      <div class="item" style="display:flex;gap:10px;margin-bottom:12px"><div class="av">${initials(n)}</div><div><b>${n}</b> <span class="pill">${a} RWF</span>${m?`<div class="muted small">${m}</div>`:''}</div></div>`).join('')}
    </div>
  </section>
  <section class="section" id="how">
    <h2>${t('how_h')}</h2>
    <div class="grid3">${[1,2,3].map(i=>`<div class="card"><div class="num">${i}</div><h3>${t('how_'+i+'h')}</h3><p class="muted">${t('how_'+i+'p')}</p></div>`).join('')}</div>
  </section>
  <section class="section">
    <h2>${t('why_h')}</h2>
    <div class="grid2">${[1,2,3,4].map(i=>`<div class="card"><h3>${t('why_'+i)}</h3><p class="muted" style="margin:0">${t('why_'+i+'p')}</p></div>`).join('')}</div>
  </section>
  <section class="section" id="pricing">
    <h2>${t('pricing_h')}</h2>
    <div class="grid3">
      <div class="card"><div class="price">${t('p_free')}</div><p class="muted">${t('p_free_p')}</p></div>
      <div class="card"><div class="price">${t('p_fee')}</div><p class="muted">${t('p_fee_p')}</p></div>
      <div class="card"><div class="price">${t('p_pro')}</div><p class="muted">${t('p_pro_p')}</p><span class="pill gold">${t('p_soon')}</span></div>
    </div>
  </section>
  <section class="section faq">
    <h2>${t('faq_h')}</h2>
    ${[1,2,3,4].map(i=>`<details><summary>${t('faq_'+i+'q')}</summary><p class="muted" style="margin:10px 0 0">${t('faq_'+i+'a')}</p></details>`).join('')}
  </section>
  <section class="section"><div class="card row" style="flex-wrap:wrap">
    <div><h3>${t('planners_h')}</h3><p class="muted" style="margin:0">${t('planners_p')}</p></div>
    <a class="btn btn-gold" href="#/join">${t('join')}</a></div></section>`;
}

function newEvent() {
  document.title = t('new_h') + ' — Twese';
  const kinds = ['wedding','introduction','birthday','graduation','fundraiser','other'];
  app.innerHTML = `<div class="narrow"><h1 style="font-size:2rem">${t('new_h')}</h1><p class="muted">${t('new_p')}</p>
  <form id="f" class="card" novalidate>
    <div class="f"><label>${t('f_kind')}</label><div class="chips">${kinds.map((k,i)=>`<button type="button" class="chip" data-chip="kind" data-v="${k}" aria-pressed="${i===0}">${kindLabel(k)}</button>`).join('')}</div></div>
    <div class="f"><label for="title">${t('f_title')}</label><input id="title" required maxlength="120" placeholder="${t('f_title_ph')}"></div>
    <div class="f"><label for="hosts">${t('f_hosts')}</label><input id="hosts" maxlength="120" placeholder="${t('f_hosts_ph')}"></div>
    <div class="two"><div class="f"><label for="date">${t('f_date')}</label><input id="date" type="date"></div>
    <div class="f"><label for="venue">${t('f_venue')}</label><input id="venue" maxlength="120" placeholder="${t('f_venue_ph')}"></div></div>
    <div class="f"><label for="goal">${t('f_goal')}</label><input id="goal" inputmode="numeric" placeholder="5,000,000"></div>
    <div class="f"><label for="story">${t('f_story')}</label><textarea id="story" maxlength="1000" placeholder="${t('f_story_ph')}"></textarea></div>
    <div class="two"><div class="f"><label for="org">${t('f_org')}</label><input id="org" required maxlength="80" autocomplete="name"></div>
    <div class="f"><label for="phone">${t('f_phone')}</label><input id="phone" required inputmode="tel" placeholder="078 123 4567" autocomplete="tel"></div></div>
    <button class="btn btn-block" id="go">${t('f_create')}</button><div class="err" id="err" hidden></div>
  </form></div>`;
  let kind = 'wedding'; chipGroup(app, 'kind', v => kind = v);
  const f = $('#f'), num = v => parseInt(String(v).replace(/\D/g, ''), 10) || 0;
  $('#goal').addEventListener('input', e => { const n = num(e.target.value); e.target.value = n ? fmt(n) : ''; });
  f.onsubmit = async e => {
    e.preventDefault(); const err = $('#err'); err.hidden = true;
    if (!$('#title').value.trim() || !$('#org').value.trim()) { err.textContent = t('e_name'); err.hidden = false; return; }
    $('#go').disabled = true;
    try {
      const r = await rpc('create_event', { p: { kind, title: $('#title').value, hosts: $('#hosts').value, event_date: $('#date').value,
        venue: $('#venue').value, goal: num($('#goal').value), story: $('#story').value, organiser_name: $('#org').value, organiser_phone: $('#phone').value } });
      try { const mine = JSON.parse(localStorage.getItem('twese_admin') || '{}'); mine[r.slug] = r.token; localStorage.setItem('twese_admin', JSON.stringify(mine)); } catch {}
      location.hash = `#/created/${r.slug}/${r.token}`;
    } catch (x) { err.textContent = errMsg(x); err.hidden = false; $('#go').disabled = false; }
  };
}

function created(slug, token) {
  const g = `${base()}#/e/${slug}`, a = `${base()}#/a/${slug}/${token}`;
  app.innerHTML = `<div class="narrow"><div class="card">
    <h1 style="font-size:1.8rem">${t('created_h')}</h1><p class="muted">${t('created_p')}</p>
    <div class="f"><label>${t('guest_link')}</label><div class="copy"><input id="gl" readonly value="${esc(g)}"><button class="btn btn-sm btn-ghost" data-copy="#gl">${t('copy')}</button></div></div>
    <div class="f"><label>${t('admin_link')}</label><div class="copy"><input id="al" readonly value="${esc(a)}"><button class="btn btn-sm btn-ghost" data-copy="#al">${t('copy')}</button></div></div>
    <div class="share" style="margin-top:18px"><a class="btn" href="#/a/${esc(slug)}/${esc(token)}">${t('open_dash')}</a>
    <a class="btn btn-ghost" href="#/e/${esc(slug)}">${t('open_page')}</a>
    <a class="btn btn-ghost" target="_blank" rel="noopener" href="${waLink(g)}">${t('share_wa')}</a></div></div></div>`;
  copyBtn(app);
}

function progress(ev) {
  const goal = +ev.goal || 0;
  return `<div class="row"><b style="font-size:1.6rem">${rwf(ev.paid)}</b><span class="muted small">${goal ? `${t('of_goal')} ${rwf(goal)}` : t('raised')}</span></div>
  <div class="bar"><i style="width:${goal ? pct(ev.paid, goal) : (ev.pledged ? pct(ev.paid, ev.pledged) : 0)}%"></i></div>
  <div class="row small muted"><span>${fmt(ev.supporters)} ${t('supporters')} · ${t('pledged')}: ${rwf(ev.pledged)}</span><span>${fmt(ev.attending)} ${t('attending').toLowerCase()}</span></div>`;
}

async function eventPage(slug) {
  loading();
  let ev; try { ev = await rpc('get_event', { p_slug: slug }); } catch (x) { app.innerHTML = `<div class="empty">${errMsg(x)}</div>`; return; }
  if (!ev) { app.innerHTML = `<div class="empty"><h2>${t('not_found')}</h2><a href="#/">Twese</a></div>`; return; }
  document.title = `${ev.title} — Twese`;
  const mine = JSON.parse(localStorage.getItem('twese_p_' + slug) || 'null');
  const amounts = [5000, 10000, 20000, 50000, 100000];
  const link = `${base()}#/e/${slug}`;
  app.innerHTML = `
  <div class="ev-head"><span class="pill gold">${kindLabel(ev.kind)}</span>
    <h1 style="margin-top:12px">${esc(ev.title)}</h1>
    <div class="muted">${[esc(ev.hosts), dateStr(ev.event_date), esc(ev.venue)].filter(Boolean).join(' · ')}</div></div>
  <div class="ev-grid">
    <div>
      <div class="card">${progress(ev)}</div>
      ${ev.story ? `<div class="card" style="margin-top:18px"><p style="white-space:pre-line;margin:0">${esc(ev.story)}</p><p class="muted small" style="margin:10px 0 0">— ${esc(ev.organiser_name)}</p></div>` : ''}
      ${mine ? `<div class="card" style="margin-top:18px;border-color:var(--g)"><h3>${t('your_pledge')}</h3>
        <div class="row"><span>${esc(mine.name)}</span><span class="pill">${rwf(mine.amount)}</span></div>
        <div class="row muted small" style="margin-top:6px"><span>${t('th_paid')}: ${rwf(mine.paid || 0)}</span><span>${t('balance')}: ${rwf(Math.max(0, mine.amount - (mine.paid || 0)))}</span></div>
        ${mine.amount - (mine.paid || 0) > 0 ? `<button class="btn btn-block" style="margin-top:12px" id="paybal">${t('pay_balance')}</button>` : `<p style="margin:10px 0 0" class="center"><b>${t('thanks')}</b></p>`}</div>` : ''}
      <div class="card" style="margin-top:18px"><h3>${t('wall_h')}</h3>
        <div class="wall">${ev.wall.length ? ev.wall.map(w => `<div class="item"><div class="av">${initials(w.name || t('anon'))}</div><div>
          <b>${esc(w.name || t('anon'))}</b> ${w.paid > 0 ? `<span class="pill">${rwf(w.paid)} ${t('paid')}</span>` : ''} ${w.amount > w.paid ? `<span class="pill gold">${rwf(w.amount - w.paid)} ${t('pledge_word')}</span>` : ''}
          ${w.message ? `<div class="muted small">${esc(w.message)}</div>` : ''}</div></div>`).join('') : `<p class="muted">${t('wall_empty')}</p>`}</div></div>
      <div class="share" style="margin-top:18px"><a class="btn btn-ghost btn-sm" target="_blank" rel="noopener" href="${waLink(ev.title + ' — ' + link)}">${t('share_wa')}</a>
        <input id="sl" type="hidden" value="${esc(link)}"><button class="btn btn-ghost btn-sm" data-copy="#sl">${t('copy')}</button></div>
    </div>
    <div class="sticky"><form id="pf" class="card" novalidate><h3>${t('pledge_h')}</h3>
      <div class="f"><label for="pn">${t('f_name')}</label><input id="pn" maxlength="80" autocomplete="name" value="${esc(mine?.name || '')}"></div>
      <div class="f"><label for="pp">${t('f_phone2')}</label><input id="pp" inputmode="tel" placeholder="078 123 4567" autocomplete="tel"></div>
      <div class="f"><label>${t('rsvp')}</label><div class="chips">${['yes','maybe','no'].map(v=>`<button type="button" class="chip" data-chip="rsvp" data-v="${v}" aria-pressed="${v==='yes'}">${t(v)}</button>`).join('')}</div></div>
      <div class="f" id="gw"><label for="pg">${t('guests')}</label><input id="pg" type="number" min="1" max="20" value="1"></div>
      <div class="f"><label>${t('f_amount')}</label><div class="chips">${amounts.map(a=>`<button type="button" class="chip" data-chip="amt" data-v="${a}" aria-pressed="${a===20000}">${fmt(a)}</button>`).join('')}<button type="button" class="chip" data-chip="amt" data-v="custom" aria-pressed="false">${t('custom')}</button></div>
        <input id="pa" inputmode="numeric" style="margin-top:8px" hidden placeholder="RWF"></div>
      <div class="f"><label for="pm">${t('f_msg')}</label><textarea id="pm" maxlength="280" style="min-height:64px"></textarea></div>
      <label class="check f"><input type="checkbox" id="anon"> ${t('f_anon')}</label>
      <button class="btn btn-block" data-mode="now">${t('pay_now')}</button>
      <button class="btn btn-ghost btn-block" style="margin-top:8px" data-mode="later">${t('pay_later')}</button>
      <button class="btn btn-ghost btn-block btn-sm" style="margin-top:8px;border:0" data-mode="rsvp">${t('rsvp_only')}</button>
      <div class="err" id="perr" hidden></div></form></div>
  </div>`;
  copyBtn(app);
  let rsvp = 'yes', amt = 20000;
  chipGroup(app, 'rsvp', v => { rsvp = v; $('#gw').hidden = v === 'no'; });
  chipGroup(app, 'amt', v => { const c = v === 'custom'; $('#pa').hidden = !c; amt = c ? 0 : +v; if (c) $('#pa').focus(); });
  $('#pa').addEventListener('input', e => { const n = parseInt(e.target.value.replace(/\D/g, ''), 10) || 0; amt = n; e.target.value = n ? fmt(n) : ''; });
  if ($('#paybal')) $('#paybal').onclick = () => momo(slug, mine, mine.amount - (mine.paid || 0), mine.phone || '');
  const form = $('#pf'); let mode = 'now';
  form.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => mode = b.dataset.mode);
  form.onsubmit = async e => {
    e.preventDefault(); const err = $('#perr'); err.hidden = true;
    const name = $('#pn').value.trim(), phone = $('#pp').value.trim(), amount = mode === 'rsvp' ? 0 : amt;
    if (!name) { err.textContent = t('e_name'); err.hidden = false; return; }
    if (mode !== 'rsvp' && amount < 100) { err.textContent = t('e_amount'); err.hidden = false; return; }
    form.querySelectorAll('button').forEach(b => b.disabled = true);
    try {
      const r = await rpc('add_pledge', { p_slug: slug, p: { name, phone, amount, message: $('#pm').value, anonymous: $('#anon').checked, rsvp, guests: rsvp === 'no' ? 0 : +$('#pg').value || 1 } });
      const rec = { id: r.pledge_id, name, phone, amount, paid: 0 };
      localStorage.setItem('twese_p_' + slug, JSON.stringify(rec));
      if (mode === 'now') momo(slug, rec, amount, phone); else { toast(t('thanks')); eventPage(slug); }
    } catch (x) { err.textContent = errMsg(x); err.hidden = false; form.querySelectorAll('button').forEach(b => b.disabled = false); }
  };
}

/* Sandbox Mobile Money flow (simulates a USSD push + confirmation). */
function momo(slug, rec, amount, phone) {
  const m = modal(`<div class="row"><h3 style="margin:0">${t('momo_h')}</h3><span class="pill gold">${t('momo_test')}</span></div>
    <div class="momo" style="margin-top:14px"><i>M</i><span>MTN MoMo · Airtel Money</span></div>
    <div class="f"><label for="mp">${t('f_phone2')}</label><input id="mp" inputmode="tel" value="${esc(phone)}" placeholder="078 123 4567"></div>
    <div class="f"><label>${t('momo_amount')}</label><input id="ma" inputmode="numeric" value="${fmt(amount)}"></div>
    <button class="btn btn-block" id="mgo">${t('momo_go')}</button>
    <button class="btn btn-ghost btn-block" style="margin-top:8px" id="mx">${t('cancel')}</button><div class="err" id="merr" hidden></div>`);
  const done = () => { closeModal(); eventPage(slug); };
  $('#mx', m).onclick = done;
  $('#ma', m).addEventListener('input', e => { const n = parseInt(e.target.value.replace(/\D/g, ''), 10) || 0; e.target.value = n ? fmt(n) : ''; });
  $('#mgo', m).onclick = async () => {
    const p = $('#mp', m).value, a = parseInt($('#ma', m).value.replace(/\D/g, ''), 10) || 0, err = $('#merr', m);
    if (a < 100) { err.textContent = t('e_amount'); err.hidden = false; return; }
    if (p.replace(/\D/g, '').length < 9) { err.textContent = t('e_phone'); err.hidden = false; return; }
    $('.box', m).innerHTML = `<div class="center"><div class="spin"></div><h3>${t('momo_wait')}</h3><p class="muted small">${t('momo_wait_p')}</p></div>`;
    await new Promise(r => setTimeout(r, 2200));
    try {
      const r = await rpc('pay_test', { p_pledge: rec.id, p_amount: a, p_phone: p });
      rec.paid = (rec.paid || 0) + a; rec.amount = Math.max(rec.amount, rec.paid); rec.phone = p;
      localStorage.setItem('twese_p_' + slug, JSON.stringify(rec));
      $('.box', m).innerHTML = `<div class="center"><div class="ok">✓</div><h3>${t('momo_ok')}</h3><p><b>${rwf(a)}</b></p>
        <p class="muted small">${t('momo_ref')}: ${esc(r.ref)} · ${t('momo_test')}</p><p>${t('thanks')}</p>
        <button class="btn btn-block" id="mclose">${t('close')}</button></div>`;
      $('#mclose', m).onclick = done;
    } catch (x) {
      $('.box', m).innerHTML = `<div class="center"><h3>${errMsg(x)}</h3><button class="btn btn-block" id="mclose">${t('close')}</button></div>`;
      $('#mclose', m).onclick = done;
    }
  };
}

let dashTimer;
async function dashboard(slug, token, filter = 'all', silent = false) {
  if (!silent) loading();
  let d; try { d = await rpc('get_dashboard', { p_slug: slug, p_token: token }); }
  catch (x) { app.innerHTML = `<div class="empty"><h2>${errMsg(x)}</h2></div>`; return; }
  document.title = `${t('dash_h')} · ${d.title}`;
  const link = `${base()}#/e/${slug}`;
  const rows = d.pledges.filter(p => filter === 'all' ? true : filter === 'unpaid' ? p.amount - p.paid > 0 : p.amount > 0 && p.paid >= p.amount);
  const rsvpPill = r => `<span class="pill ${r === 'yes' ? '' : r === 'no' ? 'red' : 'grey'}">${t(r)}</span>`;
  app.innerHTML = `
  <div style="margin:28px 0 8px" class="row"><div><span class="muted small">${t('dash_h')} · ${kindLabel(d.kind)}</span><h1 style="font-size:2rem;margin:4px 0">${esc(d.title)}</h1>
    <div class="muted small">${[dateStr(d.event_date), esc(d.venue)].filter(Boolean).join(' · ')}</div></div>
    <a class="btn btn-ghost btn-sm" href="#/e/${esc(slug)}">${t('open_page')}</a></div>
  <div class="stats">
    <div class="stat"><b>${rwf(d.pledged)}</b><span>${t('pledged')}</span></div>
    <div class="stat"><b style="color:var(--g)">${rwf(d.paid)}</b><span>${t('collected')}</span></div>
    <div class="stat"><b style="color:#9A7000">${rwf(Math.max(0, d.pledged - d.paid))}</b><span>${t('outstanding')}</span></div>
    <div class="stat"><b>${fmt(d.attending)}</b><span>${t('attending')}</span></div></div>
  <div class="card">${progress(d)}</div>
  <div class="card" style="margin-top:18px">
    <div class="copy"><input id="gl" readonly value="${esc(link)}"><button class="btn btn-sm btn-ghost" data-copy="#gl">${t('copy')}</button>
    <a class="btn btn-sm" target="_blank" rel="noopener" href="${waLink(d.title + ' — ' + link)}">${t('share_wa')}</a></div></div>
  <div class="card" style="margin-top:18px">
    <div class="toolbar"><div class="chips">${['all','unpaid','paid_f'].map(f => `<button class="chip" data-f="${f === 'paid_f' ? 'paid' : f}" aria-pressed="${(f === 'paid_f' ? 'paid' : f) === filter}">${t(f)}</button>`).join('')}</div>
      <div class="row"><span class="muted small">${t('refresh')}</span><button class="btn btn-ghost btn-sm" id="csv">${t('export')}</button></div></div>
    ${rows.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>${t('th_guest')}</th><th>${t('th_rsvp')}</th><th>${t('th_pledged')}</th><th>${t('th_paid')}</th><th>${t('th_bal')}</th><th>${t('th_act')}</th></tr></thead><tbody>
      ${rows.map(p => { const bal = Math.max(0, p.amount - p.paid); return `<tr>
        <td><b>${esc(p.name)}</b>${p.anonymous ? ' <span class="pill grey">anon</span>' : ''}<div class="muted small">${esc(p.phone || '')}</div>${p.message ? `<div class="small">“${esc(p.message)}”</div>` : ''}</td>
        <td>${rsvpPill(p.rsvp)}${p.rsvp === 'yes' ? ` <span class="small muted">×${p.guests}</span>` : ''}</td>
        <td>${fmt(p.amount)}</td><td>${fmt(p.paid)}</td><td>${bal ? `<b style="color:#9A7000">${fmt(bal)}</b>` : '<span class="pill">✓</span>'}</td>
        <td style="white-space:nowrap">${bal && p.phone ? `<a class="btn btn-sm btn-ghost" target="_blank" rel="noopener" href="https://wa.me/${esc(p.phone)}?text=${encodeURIComponent(remindText(p, d, link))}">${t('remind')}</a>` : ''}
          ${bal > 0 || p.amount === 0 ? `<button class="btn btn-sm btn-ghost" data-rec="${p.id}" data-bal="${bal}">${t('record')}</button>` : ''}</td></tr>`; }).join('')}
    </tbody></table></div>` : `<p class="empty">${t('no_pledges')}</p>`}
  </div>`;
  copyBtn(app);
  app.querySelectorAll('[data-f]').forEach(b => b.onclick = () => dashboard(slug, token, b.dataset.f, true));
  $('#csv').onclick = () => csv(d);
  app.querySelectorAll('[data-rec]').forEach(b => b.onclick = () => recordCash(slug, token, b.dataset.rec, +b.dataset.bal, filter));
  clearInterval(dashTimer);
  dashTimer = setInterval(() => { if (location.hash.startsWith(`#/a/${slug}/`) && $('#modal').hidden) dashboard(slug, token, filter, true); else if (!location.hash.startsWith('#/a/')) clearInterval(dashTimer); }, 20000);
}
const remindText = (p, d, link) => lang === 'rw'
  ? `Muraho ${p.name}, turabashimira cyane ku musanzu wa ${rwf(p.amount)} mwasezeranye ku birori "${d.title}". Asigaye ni ${rwf(p.amount - p.paid)}. Mushobora kwishyura hano: ${link} Murakoze!`
  : `Hello ${p.name}, thank you so much for your pledge of ${rwf(p.amount)} towards "${d.title}". The remaining balance is ${rwf(p.amount - p.paid)}. You can pay securely here: ${link} Thank you!`;
function recordCash(slug, token, id, bal, filter) {
  const m = modal(`<h3>${t('record_h')}</h3>
    <div class="f"><label>${t('momo_amount')}</label><input id="ra" inputmode="numeric" value="${bal ? fmt(bal) : ''}"></div>
    <div class="f"><label>${t('method')}</label><select id="rm"><option value="cash">${t('cash')}</option><option value="bank">${t('bank')}</option></select></div>
    <button class="btn btn-block" id="rs">${t('save')}</button><button class="btn btn-ghost btn-block" style="margin-top:8px" id="rx">${t('cancel')}</button><div class="err" id="rerr" hidden></div>`);
  $('#rx', m).onclick = closeModal;
  $('#rs', m).onclick = async () => {
    const a = parseInt($('#ra', m).value.replace(/\D/g, ''), 10) || 0;
    try { await rpc('admin_record_payment', { p_slug: slug, p_token: token, p_pledge: id, p_amount: a, p_method: $('#rm', m).value });
      closeModal(); toast('✓'); dashboard(slug, token, filter, true);
    } catch (x) { const e = $('#rerr', m); e.textContent = errMsg(x); e.hidden = false; }
  };
}
function csv(d) {
  const q = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = [['Name','Phone','RSVP','Guests','Pledged','Paid','Balance','Message','Date'].join(',')]
    .concat(d.pledges.map(p => [p.name, p.phone, p.rsvp, p.guests, p.amount, p.paid, Math.max(0, p.amount - p.paid), p.message, p.created_at].map(q).join(',')));
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['﻿' + lines.join('\n')], { type: 'text/csv' }));
  a.download = `${d.slug}-twese.csv`; a.click();
}

function join() {
  app.innerHTML = `<div class="narrow"><h1 style="font-size:2rem">${t('join_h')}</h1><p class="muted">${t('planners_p')}</p>
  <form id="jf" class="card" novalidate>
    <div class="f"><label for="jn">${t('f_name')}</label><input id="jn" maxlength="80" autocomplete="name"></div>
    <div class="f"><label for="jp">${t('f_phone2')}</label><input id="jp" inputmode="tel" placeholder="078 123 4567"></div>
    <div class="f"><label for="jr">${t('role')}</label><select id="jr">${['planner','venue','committee','vendor','other'].map(r => `<option value="${r}">${t('r_' + r)}</option>`).join('')}</select></div>
    <button class="btn btn-block">${t('join')}</button><div class="err" id="jerr" hidden></div></form></div>`;
  $('#jf').onsubmit = async e => {
    e.preventDefault();
    try { await rpc('join_waitlist', { p_name: $('#jn').value, p_phone: $('#jp').value, p_role: $('#jr').value });
      app.innerHTML = `<div class="narrow card center"><div class="ok">✓</div><h2>${t('join_ok')}</h2><a class="btn" href="#/">Twese</a></div>`;
    } catch (x) { const el = $('#jerr'); el.textContent = errMsg(x); el.hidden = false; }
  };
}

/* ---------- Router ---------- */
function route() {
  clearInterval(dashTimer); closeModal();
  const parts = (location.hash.replace(/^#\/?/, '') || '').split('/').map(decodeURIComponent);
  window.scrollTo(0, 0);
  switch (parts[0]) {
    case 'new': return newEvent();
    case 'created': return created(parts[1], parts[2]);
    case 'e': return eventPage(parts[1]);
    case 'a': return dashboard(parts[1], parts[2]);
    case 'join': return join();
    default: return home();
  }
}
window.addEventListener('hashchange', route);
applyStatic(); route();
})();
