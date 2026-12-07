-- Twese database. Run once in the Supabase SQL editor.
-- Security model: RLS is on for every table with no policies, so the public
-- API key can't read or write any table directly. All access goes through the
-- SECURITY DEFINER functions below, which validate input and never return
-- guests' phone numbers on public calls.

-- uses only core functions (gen_random_uuid, md5)

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  admin_token text not null,
  kind text not null default 'wedding',
  title text not null,
  hosts text,
  event_date date,
  venue text,
  goal bigint not null default 0,
  story text,
  organiser_name text not null,
  organiser_phone text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.pledges (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  name text not null,
  phone text,
  amount bigint not null default 0 check (amount >= 0),
  paid bigint not null default 0 check (paid >= 0),
  message text,
  anonymous boolean not null default false,
  rsvp text not null default 'maybe' check (rsvp in ('yes','no','maybe')),
  guests int not null default 1 check (guests between 0 and 20),
  created_at timestamptz not null default now()
);
create index if not exists pledges_event_idx on public.pledges(event_id);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  pledge_id uuid not null references public.pledges(id) on delete cascade,
  event_id uuid not null references public.events(id) on delete cascade,
  amount bigint not null check (amount > 0),
  method text not null check (method in ('momo_test','cash','bank')),
  payer_phone text,
  ref text not null default upper(substr(md5(gen_random_uuid()::text),1,10)),
  is_test boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists payments_event_idx on public.payments(event_id);
create index if not exists payments_pledge_idx on public.payments(pledge_id);

create table if not exists public.waitlist (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  role text not null,
  created_at timestamptz not null default now()
);

alter table public.events   enable row level security;
alter table public.pledges  enable row level security;
alter table public.payments enable row level security;
alter table public.waitlist enable row level security;
revoke all on public.events, public.pledges, public.payments, public.waitlist from anon, authenticated;

-- helpers ---------------------------------------------------------------
create or replace function public._clean(t text, maxlen int)
returns text language sql immutable set search_path = public as $$
  select nullif(left(btrim(coalesce(t,'')), maxlen), '')
$$;

create or replace function public._phone(t text)
returns text language plpgsql immutable set search_path = public as $$
declare d text := regexp_replace(coalesce(t,''), '\D', '', 'g');
begin
  if d ~ '^07[2389]\d{7}$' then return '25' || d; end if;
  if d ~ '^2507[2389]\d{7}$' then return d; end if;
  if length(d) between 9 and 15 then return d; end if;
  raise exception 'invalid_phone';
end $$;

create or replace function public._summary(e public.events)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'slug', e.slug, 'kind', e.kind, 'title', e.title, 'hosts', e.hosts,
    'event_date', e.event_date, 'venue', e.venue, 'goal', e.goal, 'story', e.story,
    'organiser_name', e.organiser_name,
    'pledged', coalesce((select sum(amount) from pledges where event_id = e.id),0),
    'paid',    coalesce((select sum(paid)   from pledges where event_id = e.id),0),
    'supporters', (select count(*) from pledges where event_id = e.id and (amount > 0 or paid > 0)),
    'attending',  coalesce((select sum(guests) from pledges where event_id = e.id and rsvp = 'yes'),0)
  )
$$;

-- public API --------------------------------------------------------------
create or replace function public.create_event(p jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_title text := _clean(p->>'title', 120);
  v_name  text := _clean(p->>'organiser_name', 80);
  v_kind  text := coalesce(_clean(p->>'kind', 20), 'wedding');
  v_goal  bigint := greatest(coalesce((p->>'goal')::bigint, 0), 0);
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
  insert into events(slug, admin_token, kind, title, hosts, event_date, venue, goal, story, organiser_name, organiser_phone)
  values (v_slug, v_token, v_kind, v_title, _clean(p->>'hosts',120),
          nullif(p->>'event_date','')::date, _clean(p->>'venue',120), v_goal,
          _clean(p->>'story',1000), v_name, _phone(p->>'organiser_phone'));
  return jsonb_build_object('slug', v_slug, 'token', v_token);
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

create or replace function public.add_pledge(p_slug text, p jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare e events; v_id uuid; v_amount bigint := greatest(coalesce((p->>'amount')::bigint,0),0);
  v_name text := _clean(p->>'name', 80); v_rsvp text := coalesce(p->>'rsvp','maybe');
begin
  select * into e from events where slug = p_slug;
  if not found then raise exception 'event_not_found'; end if;
  if v_name is null then raise exception 'missing_name'; end if;
  if v_amount > 50000000 then raise exception 'amount_too_large'; end if;
  if v_rsvp not in ('yes','no','maybe') then v_rsvp := 'maybe'; end if;
  insert into pledges(event_id, name, phone, amount, message, anonymous, rsvp, guests)
  values (e.id, v_name, _phone(p->>'phone'), v_amount, _clean(p->>'message', 280),
          coalesce((p->>'anonymous')::boolean, false), v_rsvp,
          least(greatest(coalesce((p->>'guests')::int, 1), 0), 20))
  returning id into v_id;
  return jsonb_build_object('pledge_id', v_id);
end $$;

-- Sandbox payment: simulates a confirmed mobile-money collection.
-- In production this is replaced by a licensed aggregator's webhook
-- (funds go straight to the aggregator, never to Twese).
create or replace function public.pay_test(p_pledge uuid, p_amount bigint, p_phone text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare pl pledges; v_ref text;
begin
  select * into pl from pledges where id = p_pledge;
  if not found then raise exception 'pledge_not_found'; end if;
  if p_amount is null or p_amount < 100 or p_amount > 50000000 then raise exception 'invalid_amount'; end if;
  insert into payments(pledge_id, event_id, amount, method, payer_phone, is_test)
  values (pl.id, pl.event_id, p_amount, 'momo_test', _phone(p_phone), true) returning ref into v_ref;
  update pledges set paid = paid + p_amount, amount = greatest(amount, paid + p_amount) where id = pl.id;
  return jsonb_build_object('ref', v_ref, 'amount', p_amount);
end $$;

create or replace function public.get_dashboard(p_slug text, p_token text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare e events;
begin
  select * into e from events where slug = p_slug and admin_token = p_token;
  if not found then raise exception 'not_authorised'; end if;
  return _summary(e) || jsonb_build_object(
    'organiser_phone', e.organiser_phone,
    'pledges', coalesce((select jsonb_agg(jsonb_build_object(
        'id', id, 'name', name, 'phone', phone, 'amount', amount, 'paid', paid,
        'message', message, 'anonymous', anonymous, 'rsvp', rsvp, 'guests', guests,
        'created_at', created_at) order by created_at desc)
      from pledges where event_id = e.id), '[]'::jsonb),
    'payments', coalesce((select jsonb_agg(jsonb_build_object(
        'pledge_id', pledge_id, 'amount', amount, 'method', method, 'ref', ref,
        'is_test', is_test, 'created_at', created_at) order by created_at desc)
      from payments where event_id = e.id), '[]'::jsonb));
end $$;

create or replace function public.admin_record_payment(p_slug text, p_token text, p_pledge uuid, p_amount bigint, p_method text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare e events; pl pledges;
begin
  select * into e from events where slug = p_slug and admin_token = p_token;
  if not found then raise exception 'not_authorised'; end if;
  select * into pl from pledges where id = p_pledge and event_id = e.id;
  if not found then raise exception 'pledge_not_found'; end if;
  if p_amount is null or p_amount <= 0 or p_amount > 50000000 then raise exception 'invalid_amount'; end if;
  if p_method not in ('cash','bank') then raise exception 'invalid_method'; end if;
  insert into payments(pledge_id, event_id, amount, method, is_test) values (pl.id, e.id, p_amount, p_method, false);
  update pledges set paid = paid + p_amount, amount = greatest(amount, paid + p_amount) where id = pl.id;
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.join_waitlist(p_name text, p_phone text, p_role text)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if _clean(p_name,80) is null then raise exception 'missing_name'; end if;
  insert into waitlist(name, phone, role)
  values (_clean(p_name,80), _phone(p_phone), coalesce(_clean(p_role,40),'other'));
  return jsonb_build_object('ok', true);
end $$;

revoke all on function public._summary(public.events) from public, anon, authenticated;
revoke all on function public.create_event(jsonb), public.get_event(text), public.add_pledge(text,jsonb),
  public.pay_test(uuid,bigint,text), public.get_dashboard(text,text),
  public.admin_record_payment(text,text,uuid,bigint,text), public.join_waitlist(text,text,text) from public;
grant execute on function public.create_event(jsonb), public.get_event(text), public.add_pledge(text,jsonb),
  public.pay_test(uuid,bigint,text), public.get_dashboard(text,text),
  public.admin_record_payment(text,text,uuid,bigint,text), public.join_waitlist(text,text,text) to anon, authenticated;
