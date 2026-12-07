/* Twese — single-page app. No build step. Data via Supabase RPC (see supabase/*.sql). */
(() => {
'use strict';
const C = window.TWESE || {};
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const app = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt = n => new Intl.NumberFormat('en-US').format(Math.round(n || 0));
const rwf = n => fmt(n) + ' RWF';
const pct = (a, b) => b > 0 ? Math.min(100, Math.round(a / b * 100)) : 0;
const num = v => parseInt(String(v ?? '').replace(/\D/g, ''), 10) || 0;
const base = () => location.href.split('#')[0].split('?')[0];
const local = p => p ? String(p).replace(/^250/, '0') : '';
const jget = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const jset = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

/* ---------- i18n ---------- */
const T = {
 en: {
  nav_how:'How it works', nav_pricing:'Pricing', nav_mine:'My events', cta_create:'Create your event',
  foot_tag:'Together, every contribution counts.', foot_privacy:'Privacy', foot_terms:'Terms', foot_contact:'Contact',
  foot_legal:'Kigali, Rwanda. Guests pay organisers directly by mobile money; Twese never holds your funds.',
  hero_eyebrow:'Built for weddings & events in Rwanda',
  hero_h:'Every pledge, every franc, every guest. One link.',
  hero_p:'Twese replaces the committee notebook and the WhatsApp chaos. Guests pledge, pay your MoMo and RSVP in one place, and you see exactly who promised, who paid and who is coming.',
  hero_cta2:'See a live example', hero_note:'Free to start · No app to install · Works on any phone',
  how_h:'How it works', how_1h:'Create your event', how_1p:'Add your names, date, venue, contribution goal and the MoMo number guests should pay. About 60 seconds.',
  how_2h:'Share one link', how_2p:'Send it on WhatsApp or send personal QR invitations. Guests pledge, pay your MoMo now or later, and confirm whether they are coming.',
  how_3h:'Track everything', how_3p:'Your private dashboard shows pledged, collected, outstanding and attending. Confirm payments, send reminders and check guests in at the door.',
  why_h:'Why committees switch to Twese',
  why_1:'No more lost pledges', why_1p:'Every promise is recorded with a name, phone and amount, not just remembered.',
  why_2:'Transparent for the family', why_2p:'Totals update live, so there is no doubt about where contributions went.',
  why_3:'Know your headcount', why_3p:'Personal invitations with QR codes, RSVPs and door check-in, so catering is planned on real numbers.',
  why_4:'Reminders that work', why_4p:'Polite, pre-written WhatsApp reminders for every unpaid pledge.',
  pricing_h:'Simple pricing', p_free:'Free', p_free_p:'Event page, pledges, MoMo payments straight to you, RSVPs, committee dashboard and reminders.',
  p_pro:'49,000 RWF', p_pro_per:'per event', p_pro_p:'Pro: personal QR invitations, door check-in scanner, committee team access and Excel export.',
  p_launch:'Free during launch', p_partner:'Partners', p_partner_p:'Wedding planners and venues: run many events from one place with your team. Revenue share on every event you bring.',
  faq_h:'Questions',
  faq_1q:'Does Twese hold our money?', faq_1a:'No. Guests pay straight to your MoMo number or MoMo Pay code. Twese records pledges and payments, and your committee confirms each payment before it counts.',
  faq_2q:'Do guests need an app or account?', faq_2a:'No. They open the link, pledge, pay with mobile money and RSVP.',
  faq_3q:'Can we record cash contributions too?', faq_3a:'Yes. Record cash or bank transfers from the dashboard so the total is always complete.',
  faq_4q:'How does door check-in work?', faq_4a:'Each invited guest gets a personal link with a QR code. At the entrance, your team scans it with any phone camera from the check-in page, and the dashboard counts arrivals live.',
  planners_h:'Wedding planner, venue or committee lead?', planners_p:'Join the partner programme: Pro free for your events and a revenue share when Twese payments go live.',
  join:'Join the partner programme',
  new_h:'Create your event', new_p:'Ready in 60 seconds. You get a public link for guests and a private link for your committee.',
  f_kind:'Type of event', f_title:'Event title', f_title_ph:'e.g. Aline & Eric’s Wedding', f_hosts:'Hosts / family', f_hosts_ph:'e.g. Families of Mugisha & Uwase',
  f_date:'Date', f_venue:'Venue', f_venue_ph:'e.g. Kigali Serena Hotel', f_goal:'Contribution goal (RWF)', f_story:'Message to guests',
  f_story_ph:'Thank your guests and tell them what their contribution supports.',
  f_org:'Your name', f_phone:'Your phone', f_create:'Create event',
  f_pay_h:'Where guests pay', f_pay_p:'Money goes straight to you. Add a MoMo number, a MoMo Pay code, or both.',
  f_momo:'MoMo number', f_momo_name:'Name on the MoMo account', f_momo_code:'MoMo Pay merchant code (optional)',
  k_wedding:'Wedding', k_introduction:'Introduction (Gusaba)', k_birthday:'Birthday', k_graduation:'Graduation', k_fundraiser:'Community support', k_other:'Other',
  created_h:'Your event is live 🎉', created_p:'Share the guest link. Keep the dashboard link private: anyone with it can see phone numbers and confirm payments. It is also saved under “My events” on this device.',
  guest_link:'Guest link (share this)', admin_link:'Committee dashboard (keep private)', copy:'Copy', copied:'Copied',
  open_dash:'Open dashboard', open_page:'View guest page', share_wa:'Share on WhatsApp',
  raised:'collected', of_goal:'of', pledged:'Pledged', collected:'Collected', outstanding:'Outstanding', attending:'Attending', supporters:'supporters', to_confirm:'To confirm',
  pledge_h:'Contribute or pledge', f_name:'Your name', f_phone2:'Phone number', f_amount:'Amount (RWF)', custom:'Other',
  f_msg:'Message for the hosts (optional)', f_anon:'Hide my name on the public wall', rsvp:'Will you attend?',
  yes:'Yes', maybe:'Maybe', no:'No', pending:'No reply', guests:'Number of guests (including you)',
  pay_now:'Pledge & pay now', pay_later:'Pledge now, pay later', rsvp_only:'Just RSVP',
  agree:'By continuing you agree to the Terms and Privacy policy.',
  wall_h:'Wall of love', wall_empty:'Be the first to contribute.', anon:'A well-wisher', paid:'paid', pledge_word:'pledged',
  your_pledge:'Your pledge', balance:'Balance', awaiting:'Awaiting confirmation', pay_balance:'Pay the balance', thanks:'Murakoze! Thank you.',
  pay_h:'Pay with Mobile Money', pay_amount:'Amount', pay_code:'MoMo Pay code', pay_number:'Send to MoMo number', pay_name:'Account name',
  pay_dial:'Dial', pay_or_app:'Or use your MoMo app. Always check the account name before you confirm.',
  pay_ref:'Transaction ID from the MoMo SMS (optional)', pay_sent:'I’ve sent it', pay_cancel:'I’ll pay later',
  pay_none:'The organiser hasn’t added MoMo details yet. Your pledge is saved, and you can pay later.',
  pay_ok_h:'Thank you!', pay_ok_p:'The committee will confirm your payment shortly.', close:'Close', cancel:'Cancel',
  dash_h:'Committee dashboard', tab_money:'Contributions', tab_guests:'Guests & invitations', tab_door:'Check-in', tab_settings:'Settings',
  all:'All', unpaid:'Unpaid', paid_f:'Fully paid', export:'Export Excel',
  confirm_h:'Payments to confirm', confirm_p:'Check each one against your MoMo messages, then confirm.', confirm:'Confirm', reject:'Reject', none_confirm:'Nothing to confirm.',
  th_guest:'Guest', th_rsvp:'RSVP', th_pledged:'Pledged', th_paid:'Paid', th_bal:'Balance', th_seats:'Seats', th_in:'Arrived',
  remind:'Remind', record:'Record payment', record_h:'Record a payment', method:'Method', cash:'Cash', bank:'Bank transfer', momo:'MoMo (received)', save:'Save', saved:'Saved',
  no_pledges:'No pledges yet. Share your guest link to get started.', not_found:'Event not found.', not_auth:'This link is not valid or has been removed.',
  inv_add_h:'Add guests', inv_add_p:'One guest per line: name, phone, seats. Example: Uwase Diane, 0788123456, 2', inv_add:'Add to guest list', inv_added:'guests added',
  invited:'Invited', declined:'Declined', checked_in:'Checked in', print:'Print QR invitations', send:'Send', qr:'QR', remove:'Remove', sure:'Are you sure?',
  no_invitees:'No guests yet. Paste your guest list above, then send each person their personal invitation.',
  door_h:'Door check-in', door_p:'Open the scanner on any phone at the entrance. For door staff, create a check-in link under Settings → Team: it can only scan and check in.',
  door_open:'Open check-in scanner', scan_start:'Start camera', scan_stop:'Stop camera', scan_search:'Search a name or code', scan_none:'No invitation with that code.',
  scan_cam:'Camera not available. Use search instead.', arrived:'arrived', check_in:'Check in', undo:'Undo check-in', expected:'expected',
  set_event:'Event details', set_team:'Team', set_team_p:'Give committee members their own link. Admins see everything except Settings; check-in staff can only scan at the door.',
  role_admin:'Admin', role_checkin:'Check-in staff', label:'Name', add:'Add', team_none:'No team members yet.',
  danger:'Delete event', danger_p:'This permanently deletes the event, pledges, payments and guest list. It cannot be undone.', danger_type:'Type DELETE to confirm',
  deleted:'Event deleted.',
  inv_dear:'Dear', inv_invite:'You are warmly invited to', inv_for:'This invitation admits', inv_people:'guest(s)', inv_qr:'Show this QR code at the entrance.',
  inv_how_many:'How many of you will come?', inv_cal:'Add to calendar', inv_map:'Open map', inv_contrib:'Contribute or pledge',
  inv_thanks_yes:'Wonderful, we can’t wait to see you!', inv_thanks_no:'Thank you for letting us know.', inv_msg:'Hello {name}, you are warmly invited to {title}. Your personal invitation and RSVP: {link}',
  mine_h:'My events', mine_p:'Dashboards you created or opened on this device.', mine_none:'No events on this device yet.', forget:'Remove from this device',
  join_h:'Twese partner programme', role:'You are a…', r_planner:'Wedding planner', r_venue:'Venue', r_committee:'Committee lead', r_vendor:'Vendor', r_other:'Other',
  join_ok:'Thank you! We’ll call you within 48 hours.',
  contact_h:'Contact us', contact_p:'Questions, support or partnerships. We reply within one working day.', f_message:'Message', send_msg:'Send message', contact_ok:'Message sent. We’ll get back to you soon.',
  e_phone:'Please enter a valid phone number, e.g. 078 123 4567.', e_generic:'Something went wrong. Please try again.', e_name:'Please enter your name.', e_amount:'Please choose an amount of at least 100 RWF.',
  setup:'Service temporarily unavailable.', refresh:'Updates automatically'
 },
 rw: {
  nav_how:'Uko bikora', nav_pricing:'Ibiciro', nav_mine:'Ibirori byanjye', cta_create:'Tangiza ibirori byawe',
  foot_tag:'Twese hamwe, buri musanzu urabarwa.', foot_privacy:'Ibanga', foot_terms:'Amabwiriza', foot_contact:'Twandikire',
  foot_legal:'Kigali, u Rwanda. Abashyitsi bishyura abateguye ibirori kuri MoMo; Twese ntibika amafaranga yanyu.',
  hero_eyebrow:'Byakorewe ubukwe n’ibirori mu Rwanda',
  hero_h:'Buri sezerano, buri faranga, buri mushyitsi. Ihuza rimwe.',
  hero_p:'Twese isimbura ikayi ya komite n’akajagari ka WhatsApp. Abashyitsi basezerana, bishyura kuri MoMo yawe kandi bemeza ko bazaza, nawe ukabona neza uwasezeranye, uwishyuye n’uzaza.',
  hero_cta2:'Reba urugero', hero_note:'Gutangira ni ubuntu · Nta porogaramu yo gushyiramo · Ikora kuri telefone iyo ari yo yose',
  how_h:'Uko bikora', how_1h:'Tangiza ibirori', how_1p:'Shyiramo amazina, itariki, aho bizabera, intego na nimero ya MoMo abashyitsi bazishyuraho.',
  how_2h:'Sangiza ihuza rimwe', how_2p:'Ryohereze kuri WhatsApp cyangwa wohereze ubutumire bufite QR. Abashyitsi basezerana, bishyura kandi bemeza ko bazaza.',
  how_3h:'Kurikirana byose', how_3p:'Dashboard yerekana ibyasezeranyijwe, ibyakusanyijwe, ibisigaye n’abazaza. Emeza ubwishyu, ibutsa, kandi wakire abashyitsi ku muryango.',
  why_h:'Impamvu komite zihitamo Twese',
  why_1:'Nta sezerano ryibagirana', why_1p:'Buri sezerano ryandikwa n’izina, telefone n’amafaranga.',
  why_2:'Umucyo ku muryango', why_2p:'Imibare ihita ivugururwa, nta gushidikanya aho imisanzu yagiye.',
  why_3:'Menya umubare w’abashyitsi', why_3p:'Ubutumire bwihariye bufite QR, kwemeza kuza no kwakira ku muryango.',
  why_4:'Kwibutsa gukora', why_4p:'Ubutumwa bwa WhatsApp bwiteguye ku musanzu wose utarishyurwa.',
  pricing_h:'Ibiciro byoroshye', p_free:'Ubuntu', p_free_p:'Urupapuro rw’ibirori, amasezerano, kwishyura kuri MoMo yawe, kwemeza kuza, dashboard no kwibutsa.',
  p_pro:'49,000 RWF', p_pro_per:'ku birori', p_pro_p:'Pro: ubutumire bufite QR, gusikana ku muryango, abagize komite na Excel.',
  p_launch:'Ubuntu mu gihe cyo gutangiza', p_partner:'Abafatanyabikorwa', p_partner_p:'Abategura ubukwe n’amasalle: kurikirana ibirori byinshi hamwe n’ikipe yawe.',
  faq_h:'Ibibazo',
  faq_1q:'Twese ibika amafaranga yacu?', faq_1a:'Oya. Abashyitsi bishyura kuri nimero yawe ya MoMo cyangwa MoMo Pay. Twese irandika gusa, komite ikemeza buri bwishyu.',
  faq_2q:'Abashyitsi bakeneye porogaramu?', faq_2a:'Oya. Bafungura ihuza, basezerana, bishyura kuri MoMo kandi bemeza ko bazaza.',
  faq_3q:'Dushobora kwandika amafaranga y’intoki?', faq_3a:'Yego. Yandike muri dashboard kugira ngo igiteranyo kibe cyuzuye.',
  faq_4q:'Kwakira ku muryango bikora bite?', faq_4a:'Buri mutumirwa abona ihuza rye rifite QR. Ku muryango, ikipe yawe irayisikana na telefone, dashboard ikabara abahageze.',
  planners_h:'Uri umutegura-bukwe, ufite salle cyangwa uyobora komite?', planners_p:'Injira muri gahunda y’abafatanyabikorwa: Pro ku buntu ku birori byawe.',
  join:'Injira mu bafatanyabikorwa',
  new_h:'Tangiza ibirori byawe', new_p:'Umunota umwe. Ubona ihuza ry’abashyitsi n’ihuza ryihariye rya komite.',
  f_kind:'Ubwoko bw’ibirori', f_title:'Izina ry’ibirori', f_title_ph:'urugero: Ubukwe bwa Aline na Eric', f_hosts:'Abatumira / umuryango', f_hosts_ph:'urugero: Imiryango ya Mugisha na Uwase',
  f_date:'Itariki', f_venue:'Aho bizabera', f_venue_ph:'urugero: Kigali Serena Hotel', f_goal:'Intego y’imisanzu (RWF)', f_story:'Ubutumwa ku bashyitsi',
  f_story_ph:'Shimira abashyitsi ubabwire icyo umusanzu wabo uzafasha.',
  f_org:'Izina ryawe', f_phone:'Telefone yawe', f_create:'Tangiza',
  f_pay_h:'Aho abashyitsi bishyura', f_pay_p:'Amafaranga aza kuri wowe ako kanya. Shyiramo nimero ya MoMo, kode ya MoMo Pay, cyangwa byombi.',
  f_momo:'Nimero ya MoMo', f_momo_name:'Izina riri kuri konti ya MoMo', f_momo_code:'Kode ya MoMo Pay (si ngombwa)',
  k_wedding:'Ubukwe', k_introduction:'Gusaba', k_birthday:'Isabukuru', k_graduation:'Kurangiza amashuri', k_fundraiser:'Gufashanya', k_other:'Ibindi',
  created_h:'Ibirori byawe biratangiye 🎉', created_p:'Sangiza ihuza ry’abashyitsi. Ihuza rya dashboard rigumane ibanga. Ribitswe kandi muri “Ibirori byanjye” kuri iyi telefone.',
  guest_link:'Ihuza ry’abashyitsi (sangiza)', admin_link:'Dashboard ya komite (ibanga)', copy:'Koporora', copied:'Byakoporowe',
  open_dash:'Fungura dashboard', open_page:'Reba urupapuro rw’abashyitsi', share_wa:'Sangiza kuri WhatsApp',
  raised:'byakusanyijwe', of_goal:'kuri', pledged:'Byasezeranyijwe', collected:'Byakusanyijwe', outstanding:'Ibisigaye', attending:'Abazaza', supporters:'abatanze', to_confirm:'Ibyo kwemeza',
  pledge_h:'Tanga cyangwa usezerane umusanzu', f_name:'Izina ryawe', f_phone2:'Nimero ya telefone', f_amount:'Amafaranga (RWF)', custom:'Ayandi',
  f_msg:'Ubutumwa ku batumira (si ngombwa)', f_anon:'Ntugaragaze izina ryanjye', rsvp:'Uzaza?',
  yes:'Yego', maybe:'Birashoboka', no:'Oya', pending:'Ntarasubiza', guests:'Umubare w’abazaza (nawe urimo)',
  pay_now:'Sezerana kandi wishyure', pay_later:'Sezerana, uzishyure nyuma', rsvp_only:'Emeza ko uzaza gusa',
  agree:'Ukomeje, wemeye Amabwiriza n’Ibanga.',
  wall_h:'Urukuta rw’urukundo', wall_empty:'Ba uwa mbere gutanga.', anon:'Umugiraneza', paid:'yishyuwe', pledge_word:'yasezeranyijwe',
  your_pledge:'Isezerano ryawe', balance:'Asigaye', awaiting:'Bitegereje kwemezwa', pay_balance:'Ishyura asigaye', thanks:'Murakoze cyane!',
  pay_h:'Ishyura kuri Mobile Money', pay_amount:'Amafaranga', pay_code:'Kode ya MoMo Pay', pay_number:'Ohereza kuri nimero ya MoMo', pay_name:'Izina rya konti',
  pay_dial:'Kanda', pay_or_app:'Cyangwa ukoreshe porogaramu ya MoMo. Banza urebe izina rya konti mbere yo kwemeza.',
  pay_ref:'Nimero y’igikorwa iri muri SMS ya MoMo (si ngombwa)', pay_sent:'Narohereje', pay_cancel:'Nzishyura nyuma',
  pay_none:'Uwateguye ibirori ntarashyiramo MoMo. Isezerano ryawe ryabitswe, uzishyura nyuma.',
  pay_ok_h:'Murakoze!', pay_ok_p:'Komite iremeza ubwishyu bwawe vuba.', close:'Funga', cancel:'Hagarika',
  dash_h:'Dashboard ya komite', tab_money:'Imisanzu', tab_guests:'Abatumirwa', tab_door:'Ku muryango', tab_settings:'Igenamiterere',
  all:'Byose', unpaid:'Batarishyura', paid_f:'Barishyuye', export:'Kuramo Excel',
  confirm_h:'Ubwishyu bwo kwemeza', confirm_p:'Bigereranye n’ubutumwa bwa MoMo, hanyuma wemeze.', confirm:'Emeza', reject:'Anga', none_confirm:'Nta byo kwemeza.',
  th_guest:'Umushyitsi', th_rsvp:'Azaza', th_pledged:'Yasezeranye', th_paid:'Yishyuye', th_bal:'Asigaye', th_seats:'Imyanya', th_in:'Yahageze',
  remind:'Ibutsa', record:'Andika ubwishyu', record_h:'Andika ubwishyu', method:'Uburyo', cash:'Intoki', bank:'Banki', momo:'MoMo (yakiriwe)', save:'Bika', saved:'Byabitswe',
  no_pledges:'Nta masezerano arabaho. Sangiza ihuza ry’abashyitsi.', not_found:'Ibirori ntibibonetse.', not_auth:'Iri huza ntiryemewe cyangwa ryavanyweho.',
  inv_add_h:'Ongeraho abatumirwa', inv_add_p:'Umwe ku murongo: izina, telefone, imyanya. Urugero: Uwase Diane, 0788123456, 2', inv_add:'Ongera ku rutonde', inv_added:'bongewemo',
  invited:'Batumiwe', declined:'Ntibazaza', checked_in:'Bahageze', print:'Capa ubutumire bwa QR', send:'Ohereza', qr:'QR', remove:'Kuraho', sure:'Urabyizeye?',
  no_invitees:'Nta batumirwa. Shyiramo urutonde hejuru, hanyuma wohereze buri wese ubutumire bwe.',
  door_h:'Kwakira ku muryango', door_p:'Fungura scanner kuri telefone iyo ari yo yose ku muryango. Ku bakira abashyitsi, kora ihuza muri Igenamiterere → Ikipe.',
  door_open:'Fungura scanner', scan_start:'Fungura kamera', scan_stop:'Funga kamera', scan_search:'Shakisha izina cyangwa kode', scan_none:'Nta butumire bufite iyo kode.',
  scan_cam:'Kamera ntiboneka. Koresha gushakisha.', arrived:'bahageze', check_in:'Mwakire', undo:'Siba kwakirwa', expected:'bategerejwe',
  set_event:'Amakuru y’ibirori', set_team:'Ikipe', set_team_p:'Ha buri wese muri komite ihuza rye. Admin abona byose uretse Igenamiterere; abakira ku muryango basikana gusa.',
  role_admin:'Admin', role_checkin:'Ukira ku muryango', label:'Izina', add:'Ongeraho', team_none:'Nta bagize ikipe.',
  danger:'Siba ibirori', danger_p:'Ibi bisiba burundu ibirori, amasezerano, ubwishyu n’urutonde rw’abatumirwa.', danger_type:'Andika DELETE wemeze',
  deleted:'Ibirori byasibwe.',
  inv_dear:'Nshuti', inv_invite:'Mwatumiwe cyane mu', inv_for:'Ubu butumire ni ubw’', inv_people:'umuntu/abantu', inv_qr:'Erekana iyi QR ku muryango.',
  inv_how_many:'Muzaza muri bangahe?', inv_cal:'Shyira kuri kalendari', inv_map:'Reba ikarita', inv_contrib:'Tanga cyangwa usezerane',
  inv_thanks_yes:'Ni byiza cyane, tuzabakira neza!', inv_thanks_no:'Murakoze kutumenyesha.', inv_msg:'Muraho {name}, mwatumiwe cyane mu {title}. Ubutumire bwanyu no kwemeza kuza: {link}',
  mine_h:'Ibirori byanjye', mine_p:'Dashboard wakoze cyangwa wafunguye kuri iyi telefone.', mine_none:'Nta birori biri kuri iyi telefone.', forget:'Kuraho kuri iyi telefone',
  join_h:'Gahunda y’abafatanyabikorwa', role:'Uri…', r_planner:'Umutegura-bukwe', r_venue:'Salle', r_committee:'Uyobora komite', r_vendor:'Ucuruza serivisi', r_other:'Ibindi',
  join_ok:'Murakoze! Tuzabahamagara mu masaha 48.',
  contact_h:'Twandikire', contact_p:'Ibibazo, ubufasha cyangwa ubufatanye. Dusubiza mu munsi umwe w’akazi.', f_message:'Ubutumwa', send_msg:'Ohereza', contact_ok:'Ubutumwa bwoherejwe.',
  e_phone:'Andika nimero ya telefone nyayo, urugero 078 123 4567.', e_generic:'Habaye ikibazo. Ongera ugerageze.', e_name:'Andika izina ryawe.', e_amount:'Hitamo nibura 100 RWF.',
  setup:'Serivisi ntiboneka by’agateganyo.', refresh:'Bihita bivugururwa'
 }
};
let lang = localStorage.getItem('twese_lang') || 'en';
const t = (k, vars) => { let s = (T[lang] && T[lang][k] != null) ? T[lang][k] : (T.en[k] != null ? T.en[k] : k);
  if (vars) Object.keys(vars).forEach(v => s = s.replace('{' + v + '}', vars[v])); return s; };
function applyStatic() {
  document.documentElement.lang = lang === 'rw' ? 'rw' : 'en';
  $$('[data-i18n]').forEach(el => el.textContent = t(el.dataset.i18n));
  $('#lang').textContent = lang === 'en' ? 'RW' : 'EN';
  $('#nav-mine').hidden = !Object.keys(jget('twese_admin', {})).length;
}
$('#lang').onclick = () => { lang = lang === 'en' ? 'rw' : 'en'; localStorage.setItem('twese_lang', lang); applyStatic(); route(); };
$$('[data-scroll]').forEach(a => a.addEventListener('click', e => {
  e.preventDefault(); const id = a.dataset.scroll;
  const go = () => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  if (location.hash && location.hash !== '#/') { location.hash = '#/'; setTimeout(go, 120); } else go();
}));

/* ---------- API ---------- */
async function rpc(fn, args) {
  if (!C.url || !C.key) throw new Error('setup');
  let r;
  try { r = await fetch(`${C.url}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: C.key, 'Content-Type': 'application/json' }, body: JSON.stringify(args || {}) }); }
  catch { throw new Error('network'); }
  const body = await r.json().catch(() => null);
  if (!r.ok) throw new Error((body && body.message) || 'error');
  return body;
}
const errMsg = e => ({ invalid_phone: t('e_phone'), missing_name: t('e_name'), invalid_amount: t('e_amount'), setup: t('setup'),
  missing_fields: t('e_name'), event_not_found: t('not_found'), not_authorised: t('not_auth'), invite_not_found: t('scan_none') }[e.message] || t('e_generic'));

/* ---------- UI helpers ---------- */
function toast(msg) { const el = $('#toast'); el.textContent = msg; el.hidden = false; clearTimeout(toast._t); toast._t = setTimeout(() => el.hidden = true, 2600); }
function modal(html, wide) { const m = $('#modal'); m.innerHTML = `<div class="box${wide ? ' wide' : ''}" role="dialog" aria-modal="true">${html}</div>`; m.hidden = false;
  m.onclick = e => { if (e.target === m) closeModal(); }; return m; }
function closeModal() { const m = $('#modal'); m.hidden = true; m.innerHTML = ''; }
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
const initials = n => (n || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('');
const kindLabel = k => t('k_' + (k || 'other'));
const dateStr = d => d ? new Date(d + 'T12:00:00').toLocaleDateString(lang === 'rw' ? 'fr-FR' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : '';
async function copyText(v) { try { await navigator.clipboard.writeText(v); } catch { const i = document.createElement('textarea'); i.value = v; document.body.appendChild(i); i.select(); document.execCommand('copy'); i.remove(); } toast(t('copied')); }
function bindCopy(root) { $$('[data-copy]', root).forEach(b => b.onclick = () => copyText(b.dataset.copy)); }
function chipGroup(root, name, onPick) { $$(`[data-chip="${name}"]`, root).forEach(c => c.onclick = () => {
  $$(`[data-chip="${name}"]`, root).forEach(x => x.setAttribute('aria-pressed', 'false')); c.setAttribute('aria-pressed', 'true'); onPick(c.dataset.v); }); }
const waLink = (text, phone) => `https://wa.me/${phone || ''}?text=` + encodeURIComponent(text);
const loading = () => { app.innerHTML = '<div class="empty"><div class="spin"></div></div>'; };
const moneyInput = el => el.addEventListener('input', () => { const n = num(el.value); el.value = n ? fmt(n) : ''; });
const scripts = {};
const loadScript = src => scripts[src] || (scripts[src] = new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { delete scripts[src]; no(new Error('network')); }; document.head.appendChild(s); }));
const LIB = { qr: 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js', jsqr: 'https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.min.js', xlsx: 'https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js' };
async function qrSvg(text) { await loadScript(LIB.qr); const q = window.qrcode(0, 'M'); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); }
const inviteUrl = code => `${base()}#/i/${code}`;
function remember(slug, token) { const m = jget('twese_admin', {}); m[slug] = token; jset('twese_admin', m); $('#nav-mine').hidden = false; }
const notFound = msg => { app.innerHTML = `<div class="empty"><h2>${esc(msg)}</h2><p><a class="btn btn-ghost" href="#/">Twese</a></p></div>`; };

/* ---------- Home ---------- */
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
      <div class="muted small">${t('k_wedding')} · 14.02.2027 · Kigali</div>
      <h3 style="font-size:1.35rem;margin:6px 0 14px">Aline &amp; Eric</h3>
      <div class="row"><b>6,450,000 RWF</b><span class="muted small">${t('of_goal')} 8,000,000</span></div>
      <div class="bar"><i style="width:81%"></i></div>
      <div class="row small muted"><span>142 ${t('supporters')}</span><span>318 ${t('attending').toLowerCase()}</span></div>
      <hr class="hr">
      ${[['Diane M.', '100,000', 'Imana ibahe umugisha!'], ['Jean Paul K.', '50,000', ''], [t('anon'), '200,000', '']].map(([n, a, m]) => `
      <div style="display:flex;gap:10px;margin-bottom:12px"><div class="av">${initials(n)}</div><div><b>${n}</b> <span class="pill">${a} RWF</span>${m ? `<div class="muted small">${m}</div>` : ''}</div></div>`).join('')}
    </div>
  </section>
  <section class="section" id="how">
    <h2>${t('how_h')}</h2>
    <div class="grid3">${[1, 2, 3].map(i => `<div class="card"><div class="num">${i}</div><h3>${t('how_' + i + 'h')}</h3><p class="muted">${t('how_' + i + 'p')}</p></div>`).join('')}</div>
  </section>
  <section class="section">
    <h2>${t('why_h')}</h2>
    <div class="grid2">${[1, 2, 3, 4].map(i => `<div class="card"><h3>${t('why_' + i)}</h3><p class="muted" style="margin:0">${t('why_' + i + 'p')}</p></div>`).join('')}</div>
  </section>
  <section class="section" id="pricing">
    <h2>${t('pricing_h')}</h2>
    <div class="grid3">
      <div class="card"><div class="price">${t('p_free')}</div><p class="muted">${t('p_free_p')}</p></div>
      <div class="card feat"><div class="price"><s class="muted">${t('p_pro')}</s> <span class="pill">${t('p_launch')}</span></div><p class="muted small" style="margin:2px 0 8px">${t('p_pro_per')}</p><p class="muted">${t('p_pro_p')}</p></div>
      <div class="card"><div class="price">${t('p_partner')}</div><p class="muted">${t('p_partner_p')}</p><a href="#/join">${t('join')} →</a></div>
    </div>
  </section>
  <section class="section faq">
    <h2>${t('faq_h')}</h2>
    ${[1, 2, 3, 4].map(i => `<details><summary>${t('faq_' + i + 'q')}</summary><p class="muted" style="margin:10px 0 0">${t('faq_' + i + 'a')}</p></details>`).join('')}
  </section>
  <section class="section"><div class="card row wrapx">
    <div><h3>${t('planners_h')}</h3><p class="muted" style="margin:0">${t('planners_p')}</p></div>
    <a class="btn btn-gold" href="#/join">${t('join')}</a></div></section>`;
}

/* ---------- Event form (create + settings) ---------- */
const KINDS = ['wedding', 'introduction', 'birthday', 'graduation', 'fundraiser', 'other'];
function eventFields(ev = {}, create = true) {
  return `
    <div class="f"><label>${t('f_kind')}</label><div class="chips">${KINDS.map(k => `<button type="button" class="chip" data-chip="kind" data-v="${k}" aria-pressed="${(ev.kind || 'wedding') === k}">${kindLabel(k)}</button>`).join('')}</div></div>
    <div class="f"><label for="title">${t('f_title')}</label><input id="title" required maxlength="120" placeholder="${t('f_title_ph')}" value="${esc(ev.title)}"></div>
    <div class="f"><label for="hosts">${t('f_hosts')}</label><input id="hosts" maxlength="120" placeholder="${t('f_hosts_ph')}" value="${esc(ev.hosts)}"></div>
    <div class="two"><div class="f"><label for="date">${t('f_date')}</label><input id="date" type="date" value="${esc(ev.event_date)}"></div>
    <div class="f"><label for="venue">${t('f_venue')}</label><input id="venue" maxlength="120" placeholder="${t('f_venue_ph')}" value="${esc(ev.venue)}"></div></div>
    <div class="f"><label for="goal">${t('f_goal')}</label><input id="goal" inputmode="numeric" placeholder="5,000,000" value="${ev.goal ? fmt(ev.goal) : ''}"></div>
    <div class="f"><label for="story">${t('f_story')}</label><textarea id="story" maxlength="1000" placeholder="${t('f_story_ph')}">${esc(ev.story)}</textarea></div>
    ${create ? `<div class="two"><div class="f"><label for="org">${t('f_org')}</label><input id="org" required maxlength="80" autocomplete="name"></div>
    <div class="f"><label for="phone">${t('f_phone')}</label><input id="phone" required inputmode="tel" placeholder="078 123 4567" autocomplete="tel"></div></div>` : ''}
    <div class="subcard"><h3 style="margin-bottom:4px">${t('f_pay_h')}</h3><p class="muted small">${t('f_pay_p')}</p>
    <div class="two"><div class="f"><label for="momo">${t('f_momo')}</label><input id="momo" inputmode="tel" placeholder="078 123 4567" value="${esc(local(ev.momo_number))}"></div>
    <div class="f"><label for="momoname">${t('f_momo_name')}</label><input id="momoname" maxlength="80" value="${esc(ev.momo_name)}"></div></div>
    <div class="f" style="margin:0"><label for="momocode">${t('f_momo_code')}</label><input id="momocode" inputmode="numeric" maxlength="12" value="${esc(ev.momo_code)}"></div></div>`;
}
function readEventFields(root, kind) {
  return { kind, title: $('#title', root).value, hosts: $('#hosts', root).value, event_date: $('#date', root).value, venue: $('#venue', root).value,
    goal: num($('#goal', root).value), story: $('#story', root).value, momo_number: $('#momo', root).value, momo_name: $('#momoname', root).value, momo_code: $('#momocode', root).value };
}
function newEvent() {
  document.title = t('new_h') + ' — Twese';
  app.innerHTML = `<div class="narrow"><h1 class="h1s">${t('new_h')}</h1><p class="muted">${t('new_p')}</p>
  <form id="f" class="card" novalidate>${eventFields()}
    <button class="btn btn-block" id="go" style="margin-top:16px">${t('f_create')}</button><p class="muted small center" style="margin:10px 0 0">${agreeLine()}</p><div class="err" id="err" hidden></div>
  </form></div>`;
  let kind = 'wedding'; chipGroup(app, 'kind', v => kind = v); moneyInput($('#goal'));
  $('#phone').addEventListener('change', () => { if (!$('#momo').value) $('#momo').value = $('#phone').value; });
  $('#org').addEventListener('change', () => { if (!$('#momoname').value) $('#momoname').value = $('#org').value; });
  $('#f').onsubmit = async e => {
    e.preventDefault(); const err = $('#err'); err.hidden = true;
    if (!$('#title').value.trim() || !$('#org').value.trim()) { err.textContent = t('e_name'); err.hidden = false; return; }
    $('#go').disabled = true;
    try {
      const r = await rpc('create_event', { p: { ...readEventFields(app, kind), organiser_name: $('#org').value, organiser_phone: $('#phone').value } });
      remember(r.slug, r.token); location.hash = `#/created/${r.slug}/${r.token}`;
    } catch (x) { err.textContent = errMsg(x); err.hidden = false; $('#go').disabled = false; }
  };
}
const agreeLine = () => `<a href="#/terms">${t('foot_terms')}</a> · <a href="#/privacy">${t('foot_privacy')}</a> — ${t('agree')}`;

function created(slug, token) {
  const g = `${base()}#/e/${slug}`, a = `${base()}#/a/${slug}/${token}`;
  app.innerHTML = `<div class="narrow"><div class="card">
    <h1 class="h1s">${t('created_h')}</h1><p class="muted">${t('created_p')}</p>
    <div class="f"><label>${t('guest_link')}</label><div class="copy"><input readonly value="${esc(g)}"><button class="btn btn-sm btn-ghost" data-copy="${esc(g)}">${t('copy')}</button></div></div>
    <div class="f"><label>${t('admin_link')}</label><div class="copy"><input readonly value="${esc(a)}"><button class="btn btn-sm btn-ghost" data-copy="${esc(a)}">${t('copy')}</button></div></div>
    <div class="share" style="margin-top:18px"><a class="btn" href="#/a/${esc(slug)}/${esc(token)}">${t('open_dash')}</a>
    <a class="btn btn-ghost" href="#/e/${esc(slug)}">${t('open_page')}</a>
    <a class="btn btn-ghost" target="_blank" rel="noopener" href="${waLink(g)}">${t('share_wa')}</a></div></div></div>`;
  bindCopy(app);
}

/* ---------- Guest event page ---------- */
function progress(ev) {
  const goal = +ev.goal || 0;
  return `<div class="row"><b style="font-size:1.6rem">${rwf(ev.paid)}</b><span class="muted small">${goal ? `${t('of_goal')} ${rwf(goal)}` : t('raised')}</span></div>
  <div class="bar"><i style="width:${goal ? pct(ev.paid, goal) : (ev.pledged ? pct(ev.paid, ev.pledged) : 0)}%"></i></div>
  <div class="row small muted"><span>${fmt(ev.supporters)} ${t('supporters')} · ${t('pledged')}: ${rwf(ev.pledged)}</span><span>${fmt(ev.attending)} ${t('attending').toLowerCase()}</span></div>`;
}
const hasMomo = ev => !!(ev.momo_number || ev.momo_code);

async function eventPage(slug) {
  loading();
  let ev; try { ev = await rpc('get_event', { p_slug: slug }); } catch (x) { return notFound(errMsg(x)); }
  if (!ev) return notFound(t('not_found'));
  document.title = `${ev.title} — Twese`;
  const mine = jget('twese_p_' + slug, null);
  const inv = sessionStorage.getItem('twese_inv_' + slug);
  const invName = sessionStorage.getItem('twese_invname_' + slug) || '';
  const amounts = [5000, 10000, 20000, 50000, 100000];
  const link = `${base()}#/e/${slug}`;
  const bal = mine ? Math.max(0, mine.amount - (mine.paid || 0) - (mine.reported || 0)) : 0;
  app.innerHTML = `
  <div class="ev-head"><span class="pill gold">${kindLabel(ev.kind)}</span>
    <h1 style="margin-top:12px">${esc(ev.title)}</h1>
    <div class="muted">${[esc(ev.hosts), dateStr(ev.event_date), esc(ev.venue)].filter(Boolean).join(' · ')}</div></div>
  <div class="ev-grid">
    <div>
      <div class="card">${progress(ev)}</div>
      ${ev.story ? `<div class="card mt"><p style="white-space:pre-line;margin:0">${esc(ev.story)}</p><p class="muted small" style="margin:10px 0 0">— ${esc(ev.organiser_name)}</p></div>` : ''}
      ${mine ? `<div class="card mt" style="border-color:var(--g)"><h3>${t('your_pledge')}</h3>
        <div class="row"><span>${esc(mine.name)}</span><span class="pill">${rwf(mine.amount)}</span></div>
        <div class="row muted small" style="margin-top:6px"><span>${t('th_paid')}: ${rwf(mine.paid || 0)}</span><span>${t('balance')}: ${rwf(bal)}</span></div>
        ${mine.reported ? `<div class="small" style="margin-top:6px"><span class="pill gold">${t('awaiting')}: ${rwf(mine.reported)}</span></div>` : ''}
        ${bal > 0 && hasMomo(ev) ? `<button class="btn btn-block" style="margin-top:12px" id="paybal">${t('pay_balance')}</button>` : (bal === 0 ? `<p style="margin:10px 0 0" class="center"><b>${t('thanks')}</b></p>` : '')}</div>` : ''}
      <div class="card mt"><h3>${t('wall_h')}</h3>
        <div class="wall">${ev.wall.length ? ev.wall.map(w => `<div class="item"><div class="av">${initials(w.name || t('anon'))}</div><div>
          <b>${esc(w.name || t('anon'))}</b> ${w.paid > 0 ? `<span class="pill">${rwf(w.paid)} ${t('paid')}</span>` : ''} ${w.amount > w.paid ? `<span class="pill gold">${rwf(w.amount - w.paid)} ${t('pledge_word')}</span>` : ''}
          ${w.message ? `<div class="muted small">${esc(w.message)}</div>` : ''}</div></div>`).join('') : `<p class="muted">${t('wall_empty')}</p>`}</div></div>
      <div class="share mt"><a class="btn btn-ghost btn-sm" target="_blank" rel="noopener" href="${waLink(ev.title + ' — ' + link)}">${t('share_wa')}</a>
        <button class="btn btn-ghost btn-sm" data-copy="${esc(link)}">${t('copy')}</button></div>
    </div>
    <div class="sticky"><form id="pf" class="card" novalidate><h3>${t('pledge_h')}</h3>
      <div class="f"><label for="pn">${t('f_name')}</label><input id="pn" maxlength="80" autocomplete="name" value="${esc(mine?.name || invName)}"></div>
      <div class="f"><label for="pp">${t('f_phone2')}</label><input id="pp" inputmode="tel" placeholder="078 123 4567" autocomplete="tel" value="${esc(mine?.phone || '')}"></div>
      <div class="f"><label>${t('rsvp')}</label><div class="chips">${['yes', 'maybe', 'no'].map(v => `<button type="button" class="chip" data-chip="rsvp" data-v="${v}" aria-pressed="${v === 'yes'}">${t(v)}</button>`).join('')}</div></div>
      <div class="f" id="gw"><label for="pg">${t('guests')}</label><input id="pg" type="number" min="1" max="20" value="1"></div>
      <div class="f"><label>${t('f_amount')}</label><div class="chips">${amounts.map(a => `<button type="button" class="chip" data-chip="amt" data-v="${a}" aria-pressed="${a === 20000}">${fmt(a)}</button>`).join('')}<button type="button" class="chip" data-chip="amt" data-v="custom" aria-pressed="false">${t('custom')}</button></div>
        <input id="pa" inputmode="numeric" style="margin-top:8px" hidden placeholder="RWF"></div>
      <div class="f"><label for="pm">${t('f_msg')}</label><textarea id="pm" maxlength="280" style="min-height:64px"></textarea></div>
      <label class="check f"><input type="checkbox" id="anon"> ${t('f_anon')}</label>
      ${hasMomo(ev) ? `<button class="btn btn-block" data-mode="now">${t('pay_now')}</button>` : ''}
      <button class="btn ${hasMomo(ev) ? 'btn-ghost' : ''} btn-block" style="margin-top:8px" data-mode="later">${t('pay_later')}</button>
      <button class="btn btn-ghost btn-block btn-sm" style="margin-top:8px;border:0" data-mode="rsvp">${t('rsvp_only')}</button>
      <p class="muted small center" style="margin:8px 0 0">${agreeLine()}</p>
      <div class="err" id="perr" hidden></div></form></div>
  </div>`;
  bindCopy(app);
  let rsvp = 'yes', amt = 20000;
  chipGroup(app, 'rsvp', v => { rsvp = v; $('#gw').hidden = v === 'no'; });
  chipGroup(app, 'amt', v => { const c = v === 'custom'; $('#pa').hidden = !c; amt = c ? num($('#pa').value) : +v; if (c) $('#pa').focus(); });
  $('#pa').addEventListener('input', e => { amt = num(e.target.value); e.target.value = amt ? fmt(amt) : ''; });
  if ($('#paybal')) $('#paybal').onclick = () => payModal(slug, ev, mine, bal);
  const form = $('#pf'); let mode = 'later';
  $$('[data-mode]', form).forEach(b => b.onclick = () => mode = b.dataset.mode);
  form.onsubmit = async e => {
    e.preventDefault(); const err = $('#perr'); err.hidden = true;
    const name = $('#pn').value.trim(), phone = $('#pp').value.trim(), amount = mode === 'rsvp' ? 0 : amt;
    if (!name) { err.textContent = t('e_name'); err.hidden = false; return; }
    if (mode !== 'rsvp' && amount < 100) { err.textContent = t('e_amount'); err.hidden = false; return; }
    $$('button', form).forEach(b => b.disabled = true);
    try {
      const r = await rpc('add_pledge', { p_slug: slug, p: { name, phone, amount, message: $('#pm').value, anonymous: $('#anon').checked, rsvp, guests: rsvp === 'no' ? 0 : +$('#pg').value || 1, invite_code: inv || '' } });
      const rec = { id: r.pledge_id, name, phone, amount, paid: 0, reported: 0 };
      jset('twese_p_' + slug, rec);
      if (mode === 'now') payModal(slug, ev, rec, amount); else { toast(t('thanks')); eventPage(slug); }
    } catch (x) { err.textContent = errMsg(x); err.hidden = false; $$('button', form).forEach(b => b.disabled = false); }
  };
}

function payModal(slug, ev, rec, amount) {
  const done = () => { closeModal(); eventPage(slug); };
  if (!hasMomo(ev)) { const m = modal(`<h3>${t('pay_h')}</h3><p class="muted">${t('pay_none')}</p><button class="btn btn-block" id="mx">${t('close')}</button>`); $('#mx', m).onclick = done; return; }
  const ussd = a => {
    const out = [];
    if (ev.momo_code) out.push({ label: t('pay_code'), value: ev.momo_code, code: `*182*8*1*${ev.momo_code}*${a}#` });
    if (ev.momo_number) out.push({ label: t('pay_number'), value: local(ev.momo_number), code: `*182*1*1*${local(ev.momo_number)}*${a}#` });
    return out;
  };
  const render = a => ussd(a).map(o => `<div class="paybox"><div class="row"><span class="muted small">${o.label}</span><button type="button" class="link" data-copy="${esc(o.value)}">${t('copy')}</button></div>
     <div class="payval">${esc(o.value)}</div>
     <a class="btn btn-sm btn-gold btn-block" href="tel:${o.code.replace(/#/g, '%23')}">${t('pay_dial')} ${esc(o.code)}</a></div>`).join('');
  const m = modal(`<h3>${t('pay_h')}</h3>
    <div class="f"><label for="ma">${t('pay_amount')}</label><input id="ma" inputmode="numeric" value="${fmt(amount)}"></div>
    <div id="ways">${render(amount)}</div>
    ${ev.momo_name ? `<p class="small" style="margin:10px 0 4px">${t('pay_name')}: <b>${esc(ev.momo_name)}</b></p>` : ''}
    <p class="muted small">${t('pay_or_app')}</p>
    <div class="f"><label for="mref">${t('pay_ref')}</label><input id="mref" maxlength="60"></div>
    <button class="btn btn-block" id="mgo">${t('pay_sent')}</button>
    <button class="btn btn-ghost btn-block" style="margin-top:8px" id="mx">${t('pay_cancel')}</button><div class="err" id="merr" hidden></div>`);
  bindCopy(m);
  $('#mx', m).onclick = done;
  $('#ma', m).addEventListener('input', e => { const n = num(e.target.value); e.target.value = n ? fmt(n) : ''; $('#ways', m).innerHTML = render(n || 0); bindCopy($('#ways', m)); });
  $('#mgo', m).onclick = async () => {
    const a = num($('#ma', m).value), err = $('#merr', m);
    if (a < 100) { err.textContent = t('e_amount'); err.hidden = false; return; }
    $('#mgo', m).disabled = true;
    try {
      await rpc('report_payment', { p_pledge: rec.id, p_amount: a, p_ref: $('#mref', m).value });
      rec.reported = (rec.reported || 0) + a; rec.amount = Math.max(rec.amount, (rec.paid || 0) + rec.reported); jset('twese_p_' + slug, rec);
      $('.box', m).innerHTML = `<div class="center"><div class="ok">✓</div><h3>${t('pay_ok_h')}</h3><p><b>${rwf(a)}</b></p><p class="muted">${t('pay_ok_p')}</p>
        <button class="btn btn-block" id="mclose">${t('close')}</button></div>`;
      $('#mclose', m).onclick = done;
    } catch (x) { err.textContent = errMsg(x); err.hidden = false; $('#mgo', m).disabled = false; }
  };
}

/* ---------- Personal invitation ---------- */
async function invitePage(code) {
  loading();
  let iv; try { iv = await rpc('get_invite', { p_code: code }); } catch (x) { return notFound(errMsg(x)); }
  if (!iv) return notFound(t('scan_none'));
  document.title = `${iv.title} — ${iv.name}`;
  sessionStorage.setItem('twese_inv_' + iv.slug, iv.code); sessionStorage.setItem('twese_invname_' + iv.slug, iv.name);
  const svg = await qrSvg(iv.code).catch(() => '');
  const map = iv.venue ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(iv.venue)}` : '';
  app.innerHTML = `<div class="invite">
    <div class="inv-card">
      <span class="pill gold">${kindLabel(iv.kind)}</span>
      <p class="muted" style="margin:18px 0 4px">${t('inv_dear')} <b class="ink">${esc(iv.name)}</b>,</p>
      ${iv.hosts ? `<p class="muted" style="margin:0">${esc(iv.hosts)}</p>` : ''}
      <p class="muted" style="margin:6px 0 0">${t('inv_invite')}</p>
      <h1 class="inv-title">${esc(iv.title)}</h1>
      <p class="inv-meta">${[dateStr(iv.event_date), esc(iv.venue)].filter(Boolean).join('<br>')}</p>
      ${iv.story ? `<p class="muted" style="white-space:pre-line">${esc(iv.story)}</p>` : ''}
      <p class="small">${t('inv_for')} <b>${iv.seats}</b> ${t('inv_people')}</p>
      <div class="share" style="justify-content:center">${iv.event_date ? `<button class="btn btn-ghost btn-sm" id="ics">${t('inv_cal')}</button>` : ''}${map ? `<a class="btn btn-ghost btn-sm" target="_blank" rel="noopener" href="${map}">${t('inv_map')}</a>` : ''}</div>
    </div>
    <div class="card mt"><h3>${t('rsvp')}</h3>
      <div class="chips">${['yes', 'maybe', 'no'].map(v => `<button type="button" class="chip" data-chip="ir" data-v="${v}" aria-pressed="${iv.rsvp === v}">${t(v)}</button>`).join('')}</div>
      <div class="f" id="hm" ${iv.rsvp === 'yes' && iv.seats > 1 ? '' : 'hidden'} style="margin-top:12px"><label for="hmn">${t('inv_how_many')}</label>
        <select id="hmn">${Array.from({ length: iv.seats }, (_, i) => `<option ${i + 1 === (iv.attending || iv.seats) ? 'selected' : ''}>${i + 1}</option>`).join('')}</select></div>
      <p id="rmsg" class="muted" style="margin:10px 0 0">${iv.rsvp === 'yes' ? t('inv_thanks_yes') : iv.rsvp === 'no' ? t('inv_thanks_no') : ''}</p></div>
    <div class="card mt center"><div class="qr">${svg}</div><p class="muted small" style="margin:8px 0 0">${t('inv_qr')}</p><p class="code">${esc(iv.code)}</p></div>
    <a class="btn btn-block mt" href="#/e/${esc(iv.slug)}">${t('inv_contrib')} →</a></div>`;
  const save = async v => {
    try { await rpc('rsvp_invite', { p_code: iv.code, p_rsvp: v, p_attending: +$('#hmn').value || 1 });
      $('#rmsg').textContent = v === 'yes' ? t('inv_thanks_yes') : v === 'no' ? t('inv_thanks_no') : t('saved'); }
    catch (x) { toast(errMsg(x)); }
  };
  let cur = iv.rsvp;
  chipGroup(app, 'ir', v => { cur = v; $('#hm').hidden = !(v === 'yes' && iv.seats > 1); save(v); });
  $('#hmn').onchange = () => cur === 'yes' && save('yes');
  if ($('#ics')) $('#ics').onclick = () => {
    const d = iv.event_date.replace(/-/g, ''), n = new Date(iv.event_date + 'T12:00:00'); n.setDate(n.getDate() + 1);
    const d2 = n.toISOString().slice(0, 10).replace(/-/g, ''), e = s => String(s || '').replace(/[,;\\]/g, m => '\\' + m).replace(/\n/g, '\\n');
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Twese//EN', 'BEGIN:VEVENT', `UID:${iv.code}@twese`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`,
      `DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${d2}`, `SUMMARY:${e(iv.title)}`, `LOCATION:${e(iv.venue)}`, `DESCRIPTION:${e(inviteUrl(iv.code))}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    download(new Blob([ics], { type: 'text/calendar' }), `${iv.slug}.ics`);
  };
}
function download(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }

/* ---------- Dashboard ---------- */
let dashTimer, dashState = {};
async function dashboard(slug, token, tab = 'money', silent = false) {
  if (!silent) loading();
  let d; try { d = await rpc('get_dashboard', { p_slug: slug, p_token: token }); }
  catch (x) { return notFound(errMsg(x)); }
  remember(slug, token);
  document.title = `${t('dash_h')} · ${d.title}`;
  if (tab === 'settings' && d.role !== 'owner') tab = 'money';
  dashState = { slug, token, tab, d, filter: dashState.slug === slug ? dashState.filter || 'all' : 'all' };
  const tabs = [['money', t('tab_money')], ['guests', t('tab_guests')], ['door', t('tab_door')]].concat(d.role === 'owner' ? [['settings', t('tab_settings')]] : []);
  const pending = d.payments.filter(p => p.status === 'reported');
  app.innerHTML = `
  <div class="dash-head row wrapx"><div><span class="muted small">${t('dash_h')} · ${kindLabel(d.kind)}${d.role !== 'owner' ? ` · ${t('role_' + d.role)}` : ''}</span><h1 class="h1s" style="margin:4px 0">${esc(d.title)}</h1>
    <div class="muted small">${[dateStr(d.event_date), esc(d.venue)].filter(Boolean).join(' · ')}</div></div>
    <a class="btn btn-ghost btn-sm" href="#/e/${esc(slug)}">${t('open_page')}</a></div>
  <nav class="tabs" role="tablist">${tabs.map(([k, l]) => `<a role="tab" aria-selected="${k === tab}" href="#/a/${esc(slug)}/${esc(token)}/${k}">${l}${k === 'money' && pending.length ? ` <span class="badge">${pending.length}</span>` : ''}</a>`).join('')}</nav>
  <div id="tab"></div>`;
  const el = $('#tab');
  ({ money: tabMoney, guests: tabGuests, door: tabDoor, settings: tabSettings })[tab](el, d, slug, token, pending);
  bindCopy(app);
  clearInterval(dashTimer);
  if (tab === 'money' || tab === 'guests') dashTimer = setInterval(() => {
    const busy = !$('#modal').hidden || (document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName));
    if (location.hash.startsWith(`#/a/${slug}/`) && !busy) dashboard(slug, token, tab, true);
  }, 20000);
}
const rsvpPill = r => `<span class="pill ${r === 'yes' ? '' : r === 'no' ? 'red' : 'grey'}">${t(r)}</span>`;
const refresh = () => dashboard(dashState.slug, dashState.token, dashState.tab, true);

function tabMoney(el, d, slug, token, pending) {
  const link = `${base()}#/e/${slug}`, f = dashState.filter;
  const rows = d.pledges.filter(p => f === 'all' ? true : f === 'unpaid' ? p.amount - p.paid > 0 : p.amount > 0 && p.paid >= p.amount);
  el.innerHTML = `
  <div class="stats">
    <div class="stat"><b>${rwf(d.pledged)}</b><span>${t('pledged')}</span></div>
    <div class="stat"><b style="color:var(--g)">${rwf(d.paid)}</b><span>${t('collected')}</span></div>
    <div class="stat"><b style="color:#9A7000">${rwf(Math.max(0, d.pledged - d.paid))}</b><span>${t('outstanding')}</span></div>
    <div class="stat"><b>${fmt(d.attending)}</b><span>${t('attending')}</span></div></div>
  <div class="card">${progress(d)}</div>
  <div class="card mt"><div class="copy"><input readonly value="${esc(link)}"><button class="btn btn-sm btn-ghost" data-copy="${esc(link)}">${t('copy')}</button>
    <a class="btn btn-sm" target="_blank" rel="noopener" href="${waLink(d.title + ' — ' + link)}">${t('share_wa')}</a></div></div>
  <div class="card mt ${pending.length ? 'attn' : ''}"><div class="row"><h3 style="margin:0">${t('confirm_h')}${pending.length ? ` <span class="badge">${pending.length}</span>` : ''}</h3></div>
    ${pending.length ? `<p class="muted small">${t('confirm_p')}</p>${pending.map(p => `<div class="prow"><div><b>${esc(p.name)}</b> · ${rwf(p.amount)}<div class="muted small">${esc(local(p.phone))}${p.note ? ` · ID ${esc(p.note)}` : ''} · ${new Date(p.created_at).toLocaleString()}</div></div>
      <div class="share"><button class="btn btn-sm" data-ok="${p.id}">${t('confirm')}</button><button class="btn btn-sm btn-ghost" data-no="${p.id}">${t('reject')}</button></div></div>`).join('')}` : `<p class="muted small" style="margin:6px 0 0">${t('none_confirm')}</p>`}</div>
  <div class="card mt">
    <div class="toolbar"><div class="chips">${[['all', 'all'], ['unpaid', 'unpaid'], ['paid', 'paid_f']].map(([v, l]) => `<button class="chip" data-f="${v}" aria-pressed="${v === f}">${t(l)}</button>`).join('')}</div>
      <div class="row"><span class="muted small">${t('refresh')}</span><button class="btn btn-ghost btn-sm" id="xls">${t('export')}</button></div></div>
    ${rows.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>${t('th_guest')}</th><th>${t('th_rsvp')}</th><th>${t('th_pledged')}</th><th>${t('th_paid')}</th><th>${t('th_bal')}</th><th></th></tr></thead><tbody>
      ${rows.map(p => { const bal = Math.max(0, p.amount - p.paid); return `<tr>
        <td><b>${esc(p.name)}</b>${p.anonymous ? ' <span class="pill grey">anon</span>' : ''}<div class="muted small">${esc(local(p.phone))}</div>${p.message ? `<div class="small">“${esc(p.message)}”</div>` : ''}</td>
        <td>${rsvpPill(p.rsvp)}${p.rsvp === 'yes' ? ` <span class="small muted">×${p.guests}</span>` : ''}</td>
        <td>${fmt(p.amount)}</td><td>${fmt(p.paid)}</td><td>${bal ? `<b style="color:#9A7000">${fmt(bal)}</b>` : '<span class="pill">✓</span>'}</td>
        <td class="nowrap">${bal && p.phone ? `<a class="btn btn-sm btn-ghost" target="_blank" rel="noopener" href="${waLink(remindText(p, d, link), p.phone)}">${t('remind')}</a>` : ''}
          ${bal > 0 || p.amount === 0 ? `<button class="btn btn-sm btn-ghost" data-rec="${p.id}" data-bal="${bal}">${t('record')}</button>` : ''}</td></tr>`; }).join('')}
    </tbody></table></div>` : `<p class="empty">${t('no_pledges')}</p>`}
  </div>`;
  $$('[data-f]', el).forEach(b => b.onclick = () => { dashState.filter = b.dataset.f; refresh(); });
  $('#xls', el).onclick = () => exportXlsx(d);
  $$('[data-rec]', el).forEach(b => b.onclick = () => recordPay(slug, token, b.dataset.rec, +b.dataset.bal));
  $$('[data-ok],[data-no]', el).forEach(b => b.onclick = async () => {
    b.disabled = true;
    try { await rpc('confirm_payment', { p_slug: slug, p_token: token, p_payment: b.dataset.ok || b.dataset.no, p_accept: !!b.dataset.ok }); toast('✓'); refresh(); }
    catch (x) { toast(errMsg(x)); b.disabled = false; }
  });
}
function payLine(d) { const w = []; if (d.momo_code) w.push(`MoMo Pay ${d.momo_code}`); if (d.momo_number) w.push(`MoMo ${local(d.momo_number)}${d.momo_name ? ' (' + d.momo_name + ')' : ''}`); return w.join(' / '); }
const remindText = (p, d, link) => { const bal = rwf(p.amount - p.paid), pay = payLine(d);
  return lang === 'rw'
    ? `Muraho ${p.name}, turabashimira cyane ku musanzu wa ${rwf(p.amount)} mwasezeranye ku birori "${d.title}". Asigaye ni ${bal}.${pay ? ' Mwakwishyura kuri ' + pay + '.' : ''} Amakuru yose: ${link} Murakoze!`
    : `Hello ${p.name}, thank you so much for your pledge of ${rwf(p.amount)} towards "${d.title}". The remaining balance is ${bal}.${pay ? ' You can pay to ' + pay + '.' : ''} Details: ${link} Thank you!`; };
function recordPay(slug, token, id, bal) {
  const m = modal(`<h3>${t('record_h')}</h3>
    <div class="f"><label>${t('pay_amount')}</label><input id="ra" inputmode="numeric" value="${bal ? fmt(bal) : ''}"></div>
    <div class="f"><label>${t('method')}</label><select id="rm"><option value="cash">${t('cash')}</option><option value="momo_direct">${t('momo')}</option><option value="bank">${t('bank')}</option></select></div>
    <button class="btn btn-block" id="rs">${t('save')}</button><button class="btn btn-ghost btn-block" style="margin-top:8px" id="rx">${t('cancel')}</button><div class="err" id="rerr" hidden></div>`);
  moneyInput($('#ra', m)); $('#rx', m).onclick = closeModal;
  $('#rs', m).onclick = async () => {
    try { await rpc('admin_record_payment', { p_slug: slug, p_token: token, p_pledge: id, p_amount: num($('#ra', m).value), p_method: $('#rm', m).value }); closeModal(); toast('✓'); refresh(); }
    catch (x) { const e = $('#rerr', m); e.textContent = errMsg(x); e.hidden = false; }
  };
}
async function exportXlsx(d) {
  try { await loadScript(LIB.xlsx); } catch { return toast(t('e_generic')); }
  const X = window.XLSX, wb = X.utils.book_new();
  const sheet = (rows, name) => X.utils.book_append_sheet(wb, X.utils.json_to_sheet(rows.length ? rows : [{}]), name);
  sheet(d.pledges.map(p => ({ Name: p.name, Phone: local(p.phone), RSVP: p.rsvp, Guests: p.guests, Pledged: p.amount, Paid: p.paid, Balance: Math.max(0, p.amount - p.paid), Message: p.message || '', Date: new Date(p.created_at).toLocaleString() })), 'Contributions');
  sheet(d.payments.map(p => ({ Name: p.name, Amount: p.amount, Method: p.method, Status: p.status, 'MoMo ID': p.note || '', Reference: p.ref, Date: new Date(p.created_at).toLocaleString() })), 'Payments');
  sheet(d.invitees.map(i => ({ Name: i.name, Phone: local(i.phone), Seats: i.seats, RSVP: i.rsvp, Attending: i.attending, 'Checked in': i.checked_in, Code: i.code, Link: inviteUrl(i.code) })), 'Guests');
  X.writeFile(wb, `${d.slug}-twese.xlsx`);
}

function tabGuests(el, d, slug, token) {
  const inv = d.invitees, s = k => inv.filter(i => i.rsvp === k);
  const seatsYes = s('yes').reduce((a, i) => a + i.attending, 0);
  el.innerHTML = `
  <div class="stats">
    <div class="stat"><b>${fmt(inv.length)}</b><span>${t('invited')} · ${fmt(inv.reduce((a, i) => a + i.seats, 0))} ${t('th_seats').toLowerCase()}</span></div>
    <div class="stat"><b style="color:var(--g)">${fmt(seatsYes)}</b><span>${t('attending')} (${s('yes').length})</span></div>
    <div class="stat"><b>${fmt(s('pending').length + s('maybe').length)}</b><span>${t('pending')} / ${t('maybe')}</span></div>
    <div class="stat"><b>${fmt(d.checked_in)}</b><span>${t('checked_in')}</span></div></div>
  <div class="card"><h3>${t('inv_add_h')}</h3><p class="muted small">${t('inv_add_p')}</p>
    <textarea id="list" placeholder="Uwase Diane, 0788123456, 2&#10;Mugisha Eric, 0722000111, 1"></textarea>
    <div class="share" style="margin-top:10px"><button class="btn" id="addl">${t('inv_add')}</button></div></div>
  <div class="card mt"><div class="toolbar"><h3 style="margin:0">${t('invited')} (${inv.length})</h3>
    <div class="share">${inv.length ? `<a class="btn btn-ghost btn-sm" href="#/print/${esc(slug)}/${esc(token)}" target="_blank" rel="noopener">${t('print')}</a><button class="btn btn-ghost btn-sm" id="xls">${t('export')}</button>` : ''}</div></div>
    ${inv.length ? `<input id="q" placeholder="${t('scan_search')}" style="margin-bottom:8px"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>${t('th_guest')}</th><th>${t('th_seats')}</th><th>${t('th_rsvp')}</th><th>${t('th_in')}</th><th></th></tr></thead><tbody>
      ${inv.map(i => `<tr data-n="${esc((i.name + ' ' + i.code).toLowerCase())}"><td><b>${esc(i.name)}</b><div class="muted small">${esc(local(i.phone))} · ${esc(i.code)}</div></td><td>${i.seats}</td>
        <td>${rsvpPill(i.rsvp)}${i.rsvp === 'yes' ? ` <span class="small muted">×${i.attending}</span>` : ''}</td><td>${i.checked_in ? `<span class="pill">${i.checked_in}</span>` : '—'}</td>
        <td class="nowrap"><a class="btn btn-sm" target="_blank" rel="noopener" href="${waLink(t('inv_msg', { name: i.name, title: d.title, link: inviteUrl(i.code) }), i.phone || '')}">${t('send')}</a>
        <button class="btn btn-sm btn-ghost" data-copy="${esc(inviteUrl(i.code))}">${t('copy')}</button>
        <button class="btn btn-sm btn-ghost" data-qr="${esc(i.code)}" data-name="${esc(i.name)}">${t('qr')}</button>
        <button class="btn btn-sm btn-ghost danger" data-del="${i.id}">${t('remove')}</button></td></tr>`).join('')}
    </tbody></table></div>` : `<p class="empty">${t('no_invitees')}</p>`}</div>`;
  $('#addl', el).onclick = async () => {
    const list = $('#list', el).value.split(/\n+/).map(l => l.split(/[,;\t]/).map(x => x.trim())).filter(a => a[0])
      .map(([name, phone, seats]) => ({ name, phone: phone || '', seats: num(seats) || 1 }));
    if (!list.length) return;
    $('#addl', el).disabled = true;
    try { let n = 0; for (let i = 0; i < list.length; i += 500) n += (await rpc('add_invitees', { p_slug: slug, p_token: token, p_list: list.slice(i, i + 500) })).added;
      toast(`${n} ${t('inv_added')}`); refresh(); }
    catch (x) { toast(errMsg(x)); $('#addl', el).disabled = false; }
  };
  if ($('#q', el)) $('#q', el).oninput = e => { const q = e.target.value.toLowerCase(); $$('tr[data-n]', el).forEach(r => r.hidden = !r.dataset.n.includes(q)); };
  if ($('#xls', el)) $('#xls', el).onclick = () => exportXlsx(d);
  $$('[data-qr]', el).forEach(b => b.onclick = async () => { const svg = await qrSvg(b.dataset.qr).catch(() => '');
    const m = modal(`<div class="center"><h3>${esc(b.dataset.name)}</h3><div class="qr">${svg}</div><p class="code">${esc(b.dataset.qr)}</p><button class="btn btn-block" id="qx">${t('close')}</button></div>`); $('#qx', m).onclick = closeModal; });
  $$('[data-del]', el).forEach(b => b.onclick = async () => { if (!confirm(t('sure'))) return;
    try { await rpc('remove_invitee', { p_slug: slug, p_token: token, p_invitee: b.dataset.del }); refresh(); } catch (x) { toast(errMsg(x)); } });
}

function tabDoor(el, d, slug, token) {
  const expected = d.invitees.reduce((a, i) => a + (i.rsvp === 'yes' ? i.attending : 0), 0);
  el.innerHTML = `<div class="stats"><div class="stat"><b style="color:var(--g)">${fmt(d.checked_in)}</b><span>${t('checked_in')}</span></div>
    <div class="stat"><b>${fmt(expected)}</b><span>${t('expected')}</span></div><div class="stat"><b>${fmt(d.invited)}</b><span>${t('invited')}</span></div></div>
    <div class="card"><h3>${t('door_h')}</h3><p class="muted">${t('door_p')}</p><a class="btn" href="#/c/${esc(slug)}/${esc(token)}">${t('door_open')} →</a></div>`;
}

function tabSettings(el, d, slug, token) {
  const tl = a => a.role === 'checkin' ? `${base()}#/c/${slug}/${a.token}` : `${base()}#/a/${slug}/${a.token}`;
  el.innerHTML = `
  <form id="sf" class="card" novalidate><h3>${t('set_event')}</h3>${eventFields(d, false)}
    <button class="btn" style="margin-top:16px">${t('save')}</button><div class="err" id="serr" hidden></div></form>
  <div class="card mt"><h3>${t('set_team')}</h3><p class="muted small">${t('set_team_p')}</p>
    ${d.admins.length ? d.admins.map(a => `<div class="prow"><div><b>${esc(a.label)}</b> <span class="pill ${a.role === 'admin' ? '' : 'grey'}">${t('role_' + a.role)}</span></div>
      <div class="share"><button class="btn btn-sm btn-ghost" data-copy="${esc(tl(a))}">${t('copy')}</button><a class="btn btn-sm btn-ghost" target="_blank" rel="noopener" href="${waLink(d.title + ' — ' + tl(a))}">WhatsApp</a><button class="btn btn-sm btn-ghost danger" data-rm="${a.id}">${t('remove')}</button></div></div>`).join('') : `<p class="muted small">${t('team_none')}</p>`}
    <div class="two" style="margin-top:12px"><input id="al" maxlength="60" placeholder="${t('label')}"><div class="copy"><select id="ar"><option value="admin">${t('role_admin')}</option><option value="checkin">${t('role_checkin')}</option></select><button class="btn btn-sm" id="aa">${t('add')}</button></div></div></div>
  <div class="card mt dangerzone"><h3>${t('danger')}</h3><p class="muted small">${t('danger_p')}</p>
    <div class="copy"><input id="dt" placeholder="${t('danger_type')}"><button class="btn btn-sm danger-btn" id="dd">${t('danger')}</button></div></div>`;
  let kind = d.kind; chipGroup(el, 'kind', v => kind = v); moneyInput($('#goal', el));
  $('#sf', el).onsubmit = async e => { e.preventDefault(); const err = $('#serr', el); err.hidden = true;
    try { await rpc('update_event', { p_slug: slug, p_token: token, p: readEventFields(el, kind) }); toast(t('saved')); refresh(); }
    catch (x) { err.textContent = errMsg(x); err.hidden = false; } };
  $('#aa', el).onclick = async () => {
    try { await rpc('add_admin', { p_slug: slug, p_token: token, p_label: $('#al', el).value, p_role: $('#ar', el).value }); toast(t('saved')); refresh(); }
    catch (x) { toast(errMsg(x)); } };
  $$('[data-rm]', el).forEach(b => b.onclick = async () => { if (!confirm(t('sure'))) return;
    try { await rpc('remove_admin', { p_slug: slug, p_token: token, p_admin: b.dataset.rm }); refresh(); } catch (x) { toast(errMsg(x)); } });
  $('#dd', el).onclick = async () => { if ($('#dt', el).value.trim() !== 'DELETE') { $('#dt', el).focus(); return; }
    try { await rpc('delete_event', { p_slug: slug, p_token: token }); const m = jget('twese_admin', {}); delete m[slug]; jset('twese_admin', m); toast(t('deleted')); location.hash = '#/mine'; }
    catch (x) { toast(errMsg(x)); } };
}

/* ---------- Check-in scanner ---------- */
let scanStop = null;
async function checkinPage(slug, token) {
  loading();
  let d; try { d = await rpc('checkin_list', { p_slug: slug, p_token: token }); } catch (x) { return notFound(errMsg(x)); }
  document.title = `${t('door_h')} · ${d.title}`;
  const list = d.invitees, byCode = c => list.find(i => i.code === c);
  const stats = () => { const inn = list.reduce((a, i) => a + i.checked_in, 0), exp = list.reduce((a, i) => a + (i.rsvp === 'yes' ? i.attending : 0), 0);
    $('#cst').innerHTML = `<b>${fmt(inn)}</b> ${t('arrived')} · ${fmt(exp)} ${t('expected')} · ${fmt(list.length)} ${t('invited').toLowerCase()}`; };
  app.innerHTML = `<div class="narrow" style="margin-top:20px"><span class="muted small">${t('door_h')}</span><h1 class="h1s" style="margin:4px 0">${esc(d.title)}</h1>
    <p class="muted" id="cst"></p>
    <div class="card"><div class="scan" id="scan" hidden><video id="vid" playsinline muted></video><div class="frame"></div></div>
      <div class="share"><button class="btn" id="cam">${t('scan_start')}</button></div>
      <input id="q" class="mt" placeholder="${t('scan_search')}" autocomplete="off"><div id="res" class="mt"></div></div></div>`;
  stats();
  const card = i => {
    const m = modal(`<div class="center"><div class="av big">${initials(i.name)}</div><h2 style="margin:10px 0 4px">${esc(i.name)}</h2>
      <p class="muted">${t('th_seats')}: <b>${i.seats}</b> · ${t('th_rsvp')}: ${t(i.rsvp)}${i.rsvp === 'yes' ? ' ×' + i.attending : ''}</p>
      ${i.checked_in ? `<p><span class="pill">${i.checked_in} ${t('arrived')}</span></p>` : ''}
      <div class="chips" style="justify-content:center;margin:14px 0">${Array.from({ length: i.seats }, (_, k) => `<button class="btn ${k + 1 === (i.rsvp === 'yes' ? i.attending : i.seats) ? '' : 'btn-ghost'}" data-n="${k + 1}">${t('check_in')} ${k + 1}</button>`).join('')}</div>
      ${i.checked_in ? `<button class="btn btn-ghost btn-sm" data-n="0">${t('undo')}</button>` : ''}
      <button class="btn btn-ghost btn-block mt" id="cx">${t('close')}</button></div>`);
    $('#cx', m).onclick = closeModal;
    $$('[data-n]', m).forEach(b => b.onclick = async () => {
      try { const r = await rpc('checkin', { p_slug: slug, p_token: token, p_code: i.code, p_count: +b.dataset.n }); i.checked_in = r.checked_in;
        closeModal(); toast(`✓ ${i.name} — ${r.checked_in}`); stats(); search(); } catch (x) { toast(errMsg(x)); } });
  };
  const search = () => { const q = $('#q').value.trim().toLowerCase();
    const hits = q ? list.filter(i => i.name.toLowerCase().includes(q) || i.code.toLowerCase().includes(q)).slice(0, 20) : [];
    $('#res').innerHTML = hits.map(i => `<button class="prow pbtn" data-c="${esc(i.code)}"><span><b>${esc(i.name)}</b> <span class="muted small">${esc(i.code)} · ${i.seats}</span></span>${i.checked_in ? `<span class="pill">${i.checked_in} ✓</span>` : rsvpPill(i.rsvp)}</button>`).join('');
    $$('[data-c]', $('#res')).forEach(b => b.onclick = () => card(byCode(b.dataset.c))); };
  $('#q').oninput = search;
  const onCode = raw => { const c = (String(raw).match(/[A-Z2-9]{8}$/) || [String(raw).trim().toUpperCase()])[0]; const i = byCode(c);
    if (i) card(i); else toast(t('scan_none')); };
  $('#cam').onclick = async () => {
    if (scanStop) { scanStop(); return; }
    let stream; try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }); } catch { return toast(t('scan_cam')); }
    const v = $('#vid'); v.srcObject = stream; await v.play(); $('#scan').hidden = false; $('#cam').textContent = t('scan_stop');
    let det = null; if ('BarcodeDetector' in window) { try { det = new window.BarcodeDetector({ formats: ['qr_code'] }); } catch {} }
    if (!det) await loadScript(LIB.jsqr).catch(() => {});
    const cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true });
    let live = true, last = '', lastAt = 0;
    scanStop = () => { live = false; stream.getTracks().forEach(tr => tr.stop()); $('#scan') && ($('#scan').hidden = true); $('#cam') && ($('#cam').textContent = t('scan_start')); scanStop = null; };
    const tick = async () => {
      if (!live) return;
      if ($('#modal').hidden && v.readyState >= 2) {
        let val = '';
        try {
          if (det) { const r = await det.detect(v); val = r[0]?.rawValue || ''; }
          else if (window.jsQR) { cv.width = v.videoWidth; cv.height = v.videoHeight; cx.drawImage(v, 0, 0); const img = cx.getImageData(0, 0, cv.width, cv.height); val = window.jsQR(img.data, img.width, img.height)?.data || ''; }
        } catch {}
        if (val && (val !== last || Date.now() - lastAt > 4000)) { last = val; lastAt = Date.now(); if (navigator.vibrate) navigator.vibrate(60); onCode(val); }
      }
      setTimeout(tick, 250);
    };
    tick();
  };
}

/* ---------- Printable invitations ---------- */
async function printPage(slug, token) {
  loading();
  let d; try { d = await rpc('get_dashboard', { p_slug: slug, p_token: token }); } catch (x) { return notFound(errMsg(x)); }
  await loadScript(LIB.qr).catch(() => {});
  const cards = await Promise.all(d.invitees.map(async i => `<div class="pcard"><div class="muted small">${kindLabel(d.kind)}</div><h3>${esc(d.title)}</h3>
    <div class="small">${[dateStr(d.event_date), esc(d.venue)].filter(Boolean).join(' · ')}</div>
    <div class="qr">${await qrSvg(inviteUrl(i.code)).catch(() => '')}</div><b>${esc(i.name)}</b><div class="small muted">${t('th_seats')}: ${i.seats} · ${esc(i.code)}</div></div>`));
  document.body.classList.add('printing');
  app.innerHTML = `<div class="noprint row wrapx" style="margin:20px 0"><h1 class="h1s" style="margin:0">${esc(d.title)} · ${d.invitees.length}</h1><button class="btn" onclick="print()">${t('print')}</button></div><div class="pgrid">${cards.join('')}</div>`;
}

/* ---------- My events, partners, contact, legal ---------- */
async function mine() {
  const m = jget('twese_admin', {}), slugs = Object.keys(m);
  app.innerHTML = `<div class="narrow"><h1 class="h1s">${t('mine_h')}</h1><p class="muted">${t('mine_p')}</p><div id="ml">${slugs.length ? '<div class="spin"></div>' : `<div class="card empty">${t('mine_none')}<p><a class="btn" href="#/new">${t('cta_create')}</a></p></div>`}</div></div>`;
  if (!slugs.length) return;
  const evs = await Promise.all(slugs.map(s => rpc('get_event', { p_slug: s }).catch(() => null)));
  $('#ml').innerHTML = slugs.map((s, k) => { const e = evs[k]; if (!e) return '';
    return `<div class="card mt"><div class="row wrapx"><div><b>${esc(e.title)}</b><div class="muted small">${[dateStr(e.event_date), esc(e.venue)].filter(Boolean).join(' · ')}</div>
      <div class="small" style="margin-top:4px">${rwf(e.paid)} ${t('raised')} · ${fmt(e.attending)} ${t('attending').toLowerCase()}</div></div>
      <div class="share"><a class="btn btn-sm" href="#/a/${esc(s)}/${esc(m[s])}">${t('open_dash')}</a><button class="btn btn-sm btn-ghost" data-forget="${esc(s)}">${t('forget')}</button></div></div></div>`; }).join('');
  $$('[data-forget]').forEach(b => b.onclick = () => { const x = jget('twese_admin', {}); delete x[b.dataset.forget]; jset('twese_admin', x); applyStatic(); mine(); });
}
function formPage(kind) {
  const isJoin = kind === 'join';
  app.innerHTML = `<div class="narrow"><h1 class="h1s">${t(isJoin ? 'join_h' : 'contact_h')}</h1><p class="muted">${t(isJoin ? 'planners_p' : 'contact_p')}</p>
  <form id="jf" class="card" novalidate>
    <div class="f"><label for="jn">${t('f_name')}</label><input id="jn" maxlength="80" autocomplete="name"></div>
    <div class="f"><label for="jp">${t('f_phone2')}</label><input id="jp" inputmode="tel" placeholder="078 123 4567" autocomplete="tel"></div>
    ${isJoin ? `<div class="f"><label for="jr">${t('role')}</label><select id="jr">${['planner', 'venue', 'committee', 'vendor', 'other'].map(r => `<option value="${r}">${t('r_' + r)}</option>`).join('')}</select></div>`
      : `<div class="f"><label for="jm">${t('f_message')}</label><textarea id="jm" maxlength="1000"></textarea></div>`}
    <button class="btn btn-block">${t(isJoin ? 'join' : 'send_msg')}</button><p class="muted small center" style="margin:10px 0 0">${agreeLine()}</p><div class="err" id="jerr" hidden></div></form></div>`;
  $('#jf').onsubmit = async e => {
    e.preventDefault();
    try {
      if (isJoin) await rpc('join_waitlist', { p_name: $('#jn').value, p_phone: $('#jp').value, p_role: $('#jr').value });
      else await rpc('send_contact', { p_name: $('#jn').value, p_phone: $('#jp').value, p_message: $('#jm').value });
      app.innerHTML = `<div class="narrow card center"><div class="ok">✓</div><h2>${t(isJoin ? 'join_ok' : 'contact_ok')}</h2><a class="btn" href="#/">Twese</a></div>`;
    } catch (x) { const el = $('#jerr'); el.textContent = errMsg(x); el.hidden = false; }
  };
}
function legal(kind) {
  const P = {
    privacy: ['Privacy policy', 'Last updated: 7 December 2026', [
      ['Who we are', 'Twese is an events contribution service operated from Kigali, Rwanda. This policy explains how we handle personal data under Law N° 058/2021 relating to the protection of personal data and privacy.'],
      ['What we collect', 'Organisers: name, phone number, event details and the MoMo details they choose to show guests. Guests: name, phone number, pledge amount, RSVP, number of guests, optional message, and payments they report. Invited guests: the name, phone and seat count entered by the organiser. We do not collect card or bank details, and we never receive mobile-money PINs.'],
      ['Why we use it', 'To run the event page, record pledges and payments, manage invitations and check-in, show organisers their dashboard, and send the messages you start yourself (for example WhatsApp reminders). We do not sell personal data or use it for third-party advertising.'],
      ['Who can see it', 'Public event pages show names (unless a guest chooses to be anonymous), amounts and messages, never phone numbers. Phone numbers are visible only to the event’s committee through private dashboard links. Our hosting provider (Supabase) processes data on our behalf.'],
      ['Where it is stored', 'Data is stored by Supabase on servers in the European Union, protected by encryption in transit and access controls. We are completing registration with Rwanda’s National Cyber Security Authority (NCSA) and will obtain any authorisation required for storage outside Rwanda, or move storage to Rwanda.'],
      ['How long we keep it', 'Event data is kept for up to 24 months after the event date so committees can reconcile, then deleted or anonymised. Organisers can delete an event and all of its data at any time from Settings.'],
      ['Your rights', 'You can ask to access, correct or delete your data, object to processing, or withdraw consent. Contact us through the Contact page; we respond within 30 days. You may also complain to the NCSA.']]],
    terms: ['Terms of use', 'Last updated: 7 December 2026', [
      ['The service', 'Twese lets organisers publish an event page, collect pledges and RSVPs, manage invitations and check-in, and track contributions. Twese is a record-keeping tool: it is not a bank, payment service provider or escrow.'],
      ['Payments', 'Guests pay organisers directly using the mobile-money number or MoMo Pay code the organiser provides. Twese never receives or holds these funds. Payments a guest reports are shown as “awaiting confirmation” until the committee confirms them against its own MoMo records. Organisers are responsible for the accuracy of their payment details.'],
      ['Organiser responsibilities', 'Organisers must only publish genuine events, use contributions for the stated purpose, keep their dashboard links private, and obtain guests’ consent before adding their contact details to a guest list.'],
      ['Acceptable use', 'Do not use Twese for fraud, illegal fundraising, harassment or spam. We may remove events that break these terms or the law.'],
      ['Pricing', 'The core service is free. Pro features are free during the launch period; we will announce any pricing change in advance, and it will never apply retroactively to an event already created.'],
      ['Liability', 'Twese is provided “as is”. We are not responsible for disputes between organisers and guests, or for payments made outside the confirmation process. Nothing in these terms limits rights you have under Rwandan law.'],
      ['Contact', 'Questions about these terms: use the Contact page.']]]
  }[kind];
  document.title = P[0] + ' — Twese';
  app.innerHTML = `<div class="narrow legal"><h1 class="h1s">${P[0]}</h1><p class="muted small">${P[1]}</p>${P[2].map(([h, p]) => `<h3>${h}</h3><p>${p}</p>`).join('')}<p><a href="#/contact">${t('foot_contact')} →</a></p></div>`;
}

/* ---------- Router ---------- */
function route() {
  clearInterval(dashTimer); closeModal(); if (scanStop) scanStop(); document.body.classList.remove('printing');
  const parts = (location.hash.replace(/^#\/?/, '') || '').split('/').map(decodeURIComponent);
  window.scrollTo(0, 0);
  switch (parts[0]) {
    case 'new': return newEvent();
    case 'created': return created(parts[1], parts[2]);
    case 'e': return eventPage(parts[1]);
    case 'i': return invitePage(parts[1]);
    case 'a': return dashboard(parts[1], parts[2], parts[3] || 'money');
    case 'c': return checkinPage(parts[1], parts[2]);
    case 'print': return printPage(parts[1], parts[2]);
    case 'mine': return mine();
    case 'join': return formPage('join');
    case 'contact': return formPage('contact');
    case 'privacy': case 'terms': return legal(parts[0]);
    default: return home();
  }
}
window.addEventListener('hashchange', route);
applyStatic(); route();
})();
