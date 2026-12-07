-- Twese migration 002: launch features.
-- Direct MoMo payments (guest reports, committee confirms), invitations with QR,
-- check-in, committee co-admins, event settings, contact messages.
-- Idempotent: safe to run more than once.

-- events: where guests pay
alter table public.events add column if not exists momo_number text;
alter table public.events add column if not exists momo_name text;
alter table public.events add column if not exists momo_code text;

-- payments: reported -> confirmed / rejected
alter table public.payments drop constraint if exists payments_method_check;
alter table public.payments add constraint payments_method_check check (method in ('momo_test','momo_direct','cash','bank'));
alter table public.payments add column if not exists status text not null default 'confirmed';
alter table public.payments drop constraint if exists payments_status_check;
alter table public.payments add constraint payments_status_check check (status in ('reported','confirmed','rejected'));
alter table public.payments add column if not exists note text;
-- the old sandbox rows (demo data) become ordinary confirmed MoMo payments
update public.payments set method = 'momo_direct', is_test = false where method = 'momo_test';
drop function if exists public.pay_test(uuid, bigint, text);

-- committee co-admins
create table if not exists public.event_admins (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  label text not null,
  role text not null check (role in ('admin','checkin')),
  token text not null unique default (replace(gen_random_uuid()::text,'-','') || replace(gen_random_uuid()::text,'-','')),
  created_at timestamptz not null default now()
);
create index if not exists event_admins_event_idx on public.event_admins(event_id);

-- invitations
create table if not exists public.invitees (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  name text not null,
  phone text,
  seats int not null default 1 check (seats between 1 and 20),
  code text not null unique,
  rsvp text not null default 'pending' check (rsvp in ('pending','yes','no','maybe')),
  attending int not null default 0 check (attending between 0 and 20),
  checked_in int not null default 0 check (checked_in between 0 and 20),
  checked_in_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists invitees_event_idx on public.invitees(event_id);
alter table public.pledges add column if not exists invitee_id uuid references public.invitees(id) on delete set null;
create index if not exists pledges_invitee_idx on public.pledges(invitee_id);

alter table public.waitlist add column if not exists message text;

alter table public.event_admins enable row level security;
alter table public.invitees enable row level security;
revoke all on public.event_admins, public.invitees from anon, authenticated;

-- helpers -------------------------------------------------------------------
create or replace function public._code()
returns text language sql volatile set search_path = public as $$
  select string_agg(substr('ABCDEFGHJKMNPQRSTUVWXYZ23456789', 1 + floor(random()*31)::int, 1), '')
  from generate_series(1, 8)
$$;

create or replace function public._role(p_slug text, p_token text, out e_id uuid, out role text)
language plpgsql stable security definer set search_path = public as $$
begin
  select id, 'owner' into e_id, role from events where slug = p_slug and admin_token = p_token;
  if found then return; end if;
  select a.event_id, a.role into e_id, role from event_admins a join events e on e.id = a.event_id
   where e.slug = p_slug and a.token = p_token;
  if not found then raise exception 'not_authorised'; end if;
end $$;

create or replace function public._need(p_slug text, p_token text, p_roles text[])
returns uuid language plpgsql stable security definer set search_path = public as $$
declare r record;
begin
  select * into r from _role(p_slug, p_token);
  if not (r.role = any(p_roles)) then raise exception 'not_authorised'; end if;
  return r.e_id;
end $$;

create or replace function public._summary(e public.events)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'slug', e.slug, 'kind', e.kind, 'title', e.title, 'hosts', e.hosts,
    'event_date', e.event_date, 'venue', e.venue, 'goal', e.goal, 'story', e.story,
    'organiser_name', e.organiser_name,
    'momo_number', e.momo_number, 'momo_name', e.momo_name, 'momo_code', e.momo_code,
    'pledged', coalesce((select sum(amount) from pledges where event_id = e.id),0),
    'paid',    coalesce((select sum(paid)   from pledges where event_id = e.id),0),
    'reported', coalesce((select sum(amount) from payments where event_id = e.id and status = 'reported'),0),
    'supporters', (select count(*) from pledges where event_id = e.id and (amount > 0 or paid > 0)),
    'attending',  coalesce((select sum(attending) from invitees where event_id = e.id and rsvp = 'yes'),0)
                + coalesce((select sum(guests) from pledges where event_id = e.id and rsvp = 'yes' and invitee_id is null),0),
    'invited', (select count(*) from invitees where event_id = e.id),
    'checked_in', coalesce((select sum(checked_in) from invitees where event_id = e.id),0)
  )
$$;

-- events ----------------------------------------------------------------------
create or replace function public.create_event(p jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_title text := _clean(p->>'title', 120);
  v_name  text := _clean(p->>'organiser_name', 80);
  v_kind  text := coalesce(_clean(p->>'kind', 20), 'wedding');
  v_goal  bigint := greatest(coalesce((p->>'goal')::bigint, 0), 0);
  v_phone text := _phone(p->>'organiser_phone');
  v_slug  text; v_token text; v_base text;
begin
  if v_title is null or v_name is null then raise exception 'missing_fields'; end if;
  if v_kind not in ('wedding','introduction','birthday','graduation','fundraiser','other') then v_kind := 'other'; end if;
  if v_goal > 1000000000 then raise exception 'goal_too_large'; end if;
  v_base := trim(both '-' from regexp_replace(lower(v_title), '[^a-z0-9]+', '-', 'g'));
  v_base := left(coalesce(nullif(v_base,''), 'event'), 40);
  loop
    v_slug := v_base || '-' || substr(md5(gen_random_uuid()::text), 1, 4);
    exit when not exists (select 1 from events where slug = v_slug);
  end loop;
  v_token := replace(gen_random_uuid()::text,'-','') || replace(gen_random_uuid()::text,'-','');
  insert into events(slug, admin_token, kind, title, hosts, event_date, venue, goal, story, organiser_name, organiser_phone, momo_number, momo_name, momo_code)
  values (v_slug, v_token, v_kind, v_title, _clean(p->>'hosts',120),
          nullif(p->>'event_date','')::date, _clean(p->>'venue',120), v_goal,
          _clean(p->>'story',1000), v_name, v_phone,
          case when _clean(p->>'momo_number',20) is null then v_phone else _phone(p->>'momo_number') end,
          coalesce(_clean(p->>'momo_name',80), v_name),
          nullif(regexp_replace(coalesce(p->>'momo_code',''), '\D', '', 'g'), ''));
  return jsonb_build_object('slug', v_slug, 'token', v_token);
end $$;

create or replace function public.update_event(p_slug text, p_token text, p jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_id uuid := _need(p_slug, p_token, array['owner']); v_kind text := coalesce(_clean(p->>'kind',20),'wedding');
begin
  if _clean(p->>'title',120) is null then raise exception 'missing_fields'; end if;
  if v_kind not in ('wedding','introduction','birthday','graduation','fundraiser','other') then v_kind := 'other'; end if;
  update events set kind = v_kind, title = _clean(p->>'title',120), hosts = _clean(p->>'hosts',120),
    event_date = nullif(p->>'event_date','')::date, venue = _clean(p->>'venue',120),
    goal = least(greatest(coalesce((p->>'goal')::bigint,0),0), 1000000000), story = _clean(p->>'story',1000),
    momo_number = case when _clean(p->>'momo_number',20) is null then null else _phone(p->>'momo_number') end,
    momo_name = _clean(p->>'momo_name',80),
    momo_code = nullif(regexp_replace(coalesce(p->>'momo_code',''), '\D', '', 'g'), '')
  where id = v_id;
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.delete_event(p_slug text, p_token text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_id uuid := _need(p_slug, p_token, array['owner']);
begin
  delete from events where id = v_id;
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.get_event(p_slug text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare e events;
begin
  select * into e from events where slug = p_slug;
  if not found then return null; end if;
  return _summary(e) || jsonb_build_object('wall', coalesce((
    select jsonb_agg(w order by w->>'created_at' desc) from (
      select jsonb_build_object(
        'name', case when anonymous then null else name end,
        'amount', amount, 'paid', paid, 'message', message, 'created_at', created_at) w
      from pledges where event_id = e.id and (amount > 0 or paid > 0 or message is not null)
      order by created_at desc limit 30) s), '[]'::jsonb));
end $$;

-- pledges & payments ----------------------------------------------------------
create or replace function public.add_pledge(p_slug text, p jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare e events; v_id uuid; v_inv invitees; v_amount bigint := greatest(coalesce((p->>'amount')::bigint,0),0);
  v_name text := _clean(p->>'name', 80); v_rsvp text := coalesce(p->>'rsvp','maybe');
  v_guests int := least(greatest(coalesce((p->>'guests')::int, 1), 0), 20);
begin
  select * into e from events where slug = p_slug;
  if not found then raise exception 'event_not_found'; end if;
  if v_name is null then raise exception 'missing_name'; end if;
  if v_amount > 50000000 then raise exception 'amount_too_large'; end if;
  if v_rsvp not in ('yes','no','maybe') then v_rsvp := 'maybe'; end if;
  if nullif(p->>'invite_code','') is not null then
    select * into v_inv from invitees where code = upper(p->>'invite_code') and event_id = e.id;
  end if;
  insert into pledges(event_id, name, phone, amount, message, anonymous, rsvp, guests, invitee_id)
  values (e.id, v_name, _phone(p->>'phone'), v_amount, _clean(p->>'message', 280),
          coalesce((p->>'anonymous')::boolean, false), v_rsvp, v_guests, v_inv.id)
  returning id into v_id;
  if v_inv.id is not null and v_rsvp <> 'maybe' then
    update invitees set rsvp = v_rsvp, attending = case when v_rsvp = 'yes' then least(v_guests, seats) else 0 end where id = v_inv.id;
  end if;
  return jsonb_build_object('pledge_id', v_id);
end $$;

-- Guest says "I've sent it" after paying the organiser's MoMo directly.
create or replace function public.report_payment(p_pledge uuid, p_amount bigint, p_ref text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare pl pledges;
begin
  select * into pl from pledges where id = p_pledge;
  if not found then raise exception 'pledge_not_found'; end if;
  if p_amount is null or p_amount < 100 or p_amount > 50000000 then raise exception 'invalid_amount'; end if;
  if (select count(*) from payments where pledge_id = pl.id and status = 'reported') >= 5 then raise exception 'too_many_reports'; end if;
  insert into payments(pledge_id, event_id, amount, method, payer_phone, is_test, status, note)
  values (pl.id, pl.event_id, p_amount, 'momo_direct', pl.phone, false, 'reported', _clean(p_ref, 60));
  update pledges set amount = greatest(amount, paid + p_amount) where id = pl.id;
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.confirm_payment(p_slug text, p_token text, p_payment uuid, p_accept boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_id uuid := _need(p_slug, p_token, array['owner','admin']); pay payments;
begin
  select * into pay from payments where id = p_payment and event_id = v_id and status = 'reported';
  if not found then raise exception 'payment_not_found'; end if;
  if p_accept then
    update payments set status = 'confirmed' where id = pay.id;
    update pledges set paid = paid + pay.amount, amount = greatest(amount, paid + pay.amount) where id = pay.pledge_id;
  else
    update payments set status = 'rejected' where id = pay.id;
  end if;
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.admin_record_payment(p_slug text, p_token text, p_pledge uuid, p_amount bigint, p_method text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_id uuid := _need(p_slug, p_token, array['owner','admin']); pl pledges;
begin
  select * into pl from pledges where id = p_pledge and event_id = v_id;
  if not found then raise exception 'pledge_not_found'; end if;
  if p_amount is null or p_amount <= 0 or p_amount > 50000000 then raise exception 'invalid_amount'; end if;
  if p_method not in ('cash','bank','momo_direct') then raise exception 'invalid_method'; end if;
  insert into payments(pledge_id, event_id, amount, method, is_test, status) values (pl.id, v_id, p_amount, p_method, false, 'confirmed');
  update pledges set paid = paid + p_amount, amount = greatest(amount, paid + p_amount) where id = pl.id;
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.get_dashboard(p_slug text, p_token text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare r record; e events;
begin
  select * into r from _role(p_slug, p_token);
  if r.role not in ('owner','admin') then raise exception 'not_authorised'; end if;
  select * into e from events where id = r.e_id;
  return _summary(e) || jsonb_build_object(
    'role', r.role, 'organiser_phone', e.organiser_phone,
    'pledges', coalesce((select jsonb_agg(jsonb_build_object(
        'id', id, 'name', name, 'phone', phone, 'amount', amount, 'paid', paid,
        'message', message, 'anonymous', anonymous, 'rsvp', rsvp, 'guests', guests,
        'created_at', created_at) order by created_at desc)
      from pledges where event_id = e.id), '[]'::jsonb),
    'payments', coalesce((select jsonb_agg(jsonb_build_object(
        'id', pa.id, 'pledge_id', pa.pledge_id, 'name', pl.name, 'phone', pl.phone, 'amount', pa.amount,
        'method', pa.method, 'status', pa.status, 'note', pa.note, 'ref', pa.ref, 'created_at', pa.created_at) order by pa.created_at desc)
      from payments pa join pledges pl on pl.id = pa.pledge_id where pa.event_id = e.id), '[]'::jsonb),
    'invitees', coalesce((select jsonb_agg(jsonb_build_object(
        'id', id, 'name', name, 'phone', phone, 'seats', seats, 'code', code, 'rsvp', rsvp,
        'attending', attending, 'checked_in', checked_in, 'checked_in_at', checked_in_at) order by name)
      from invitees where event_id = e.id), '[]'::jsonb),
    'admins', case when r.role = 'owner' then coalesce((select jsonb_agg(jsonb_build_object(
        'id', id, 'label', label, 'role', role, 'token', token) order by created_at)
      from event_admins where event_id = e.id), '[]'::jsonb) else '[]'::jsonb end);
end $$;

-- team --------------------------------------------------------------------------
create or replace function public.add_admin(p_slug text, p_token text, p_label text, p_role text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_id uuid := _need(p_slug, p_token, array['owner']); v_tok text;
begin
  if _clean(p_label,60) is null then raise exception 'missing_name'; end if;
  if p_role not in ('admin','checkin') then raise exception 'invalid_role'; end if;
  if (select count(*) from event_admins where event_id = v_id) >= 20 then raise exception 'too_many'; end if;
  insert into event_admins(event_id, label, role) values (v_id, _clean(p_label,60), p_role) returning token into v_tok;
  return jsonb_build_object('token', v_tok);
end $$;

create or replace function public.remove_admin(p_slug text, p_token text, p_admin uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_id uuid := _need(p_slug, p_token, array['owner']);
begin
  delete from event_admins where id = p_admin and event_id = v_id;
  return jsonb_build_object('ok', true);
end $$;

-- invitations ---------------------------------------------------------------------
create or replace function public.add_invitees(p_slug text, p_token text, p_list jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_id uuid := _need(p_slug, p_token, array['owner','admin']); x jsonb; n int := 0; v_code text; v_phone text;
begin
  if jsonb_typeof(p_list) <> 'array' or jsonb_array_length(p_list) > 500 then raise exception 'invalid_list'; end if;
  if (select count(*) from invitees where event_id = v_id) + jsonb_array_length(p_list) > 3000 then raise exception 'too_many'; end if;
  for x in select * from jsonb_array_elements(p_list) loop
    continue when _clean(x->>'name',80) is null;
    begin v_phone := case when _clean(x->>'phone',20) is null then null else _phone(x->>'phone') end;
    exception when others then v_phone := null; end;
    loop v_code := _code(); exit when not exists (select 1 from invitees where code = v_code); end loop;
    insert into invitees(event_id, name, phone, seats, code)
    values (v_id, _clean(x->>'name',80), v_phone, least(greatest(coalesce((x->>'seats')::int,1),1),20), v_code);
    n := n + 1;
  end loop;
  return jsonb_build_object('added', n);
end $$;

create or replace function public.remove_invitee(p_slug text, p_token text, p_invitee uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_id uuid := _need(p_slug, p_token, array['owner','admin']);
begin
  delete from invitees where id = p_invitee and event_id = v_id;
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.get_invite(p_code text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare i invitees; e events;
begin
  select * into i from invitees where code = upper(p_code);
  if not found then return null; end if;
  select * into e from events where id = i.event_id;
  return jsonb_build_object('slug', e.slug, 'kind', e.kind, 'title', e.title, 'hosts', e.hosts,
    'event_date', e.event_date, 'venue', e.venue, 'story', e.story, 'organiser_name', e.organiser_name,
    'name', i.name, 'seats', i.seats, 'code', i.code, 'rsvp', i.rsvp, 'attending', i.attending, 'checked_in', i.checked_in);
end $$;

create or replace function public.rsvp_invite(p_code text, p_rsvp text, p_attending int)
returns jsonb language plpgsql security definer set search_path = public as $$
declare i invitees;
begin
  select * into i from invitees where code = upper(p_code);
  if not found then raise exception 'invite_not_found'; end if;
  if p_rsvp not in ('yes','no','maybe') then raise exception 'invalid_rsvp'; end if;
  update invitees set rsvp = p_rsvp,
    attending = case when p_rsvp = 'yes' then least(greatest(coalesce(p_attending,1),1), seats) else 0 end
  where id = i.id;
  return jsonb_build_object('ok', true);
end $$;

-- check-in ------------------------------------------------------------------------
create or replace function public.checkin_list(p_slug text, p_token text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_id uuid := _need(p_slug, p_token, array['owner','admin','checkin']); e events;
begin
  select * into e from events where id = v_id;
  return jsonb_build_object('title', e.title, 'event_date', e.event_date, 'venue', e.venue,
    'invitees', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'name', name, 'seats', seats, 'code', code,
       'rsvp', rsvp, 'attending', attending, 'checked_in', checked_in, 'checked_in_at', checked_in_at) order by name)
     from invitees where event_id = v_id), '[]'::jsonb));
end $$;

create or replace function public.checkin(p_slug text, p_token text, p_code text, p_count int)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_id uuid := _need(p_slug, p_token, array['owner','admin','checkin']); i invitees;
begin
  select * into i from invitees where code = upper(p_code) and event_id = v_id;
  if not found then raise exception 'invite_not_found'; end if;
  update invitees set checked_in = least(greatest(coalesce(p_count,0),0), seats),
    checked_in_at = case when coalesce(p_count,0) > 0 then coalesce(checked_in_at, now()) else null end
  where id = i.id returning * into i;
  return jsonb_build_object('name', i.name, 'seats', i.seats, 'checked_in', i.checked_in);
end $$;

-- contact -------------------------------------------------------------------------
create or replace function public.send_contact(p_name text, p_phone text, p_message text)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if _clean(p_name,80) is null or _clean(p_message,1000) is null then raise exception 'missing_fields'; end if;
  insert into waitlist(name, phone, role, message) values (_clean(p_name,80), _phone(p_phone), 'contact', _clean(p_message,1000));
  return jsonb_build_object('ok', true);
end $$;

-- privileges ----------------------------------------------------------------------
revoke all on function public._role(text,text), public._need(text,text,text[]), public._summary(public.events), public._code() from public, anon, authenticated;
do $$ declare f text; begin
  foreach f in array array[
    'create_event(jsonb)','update_event(text,text,jsonb)','delete_event(text,text)','get_event(text)',
    'add_pledge(text,jsonb)','report_payment(uuid,bigint,text)','confirm_payment(text,text,uuid,boolean)',
    'admin_record_payment(text,text,uuid,bigint,text)','get_dashboard(text,text)',
    'add_admin(text,text,text,text)','remove_admin(text,text,uuid)',
    'add_invitees(text,text,jsonb)','remove_invitee(text,text,uuid)','get_invite(text)','rsvp_invite(text,text,int)',
    'checkin_list(text,text)','checkin(text,text,text,int)','send_contact(text,text,text)','join_waitlist(text,text,text)']
  loop
    execute format('revoke all on function public.%s from public', f);
    execute format('grant execute on function public.%s to anon, authenticated', f);
  end loop;
end $$;
