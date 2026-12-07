# Twese

**Pledges, mobile-money contributions and RSVPs for weddings and events in Rwanda, all in one link.**

Live: https://alaincedro.github.io/twese/

## What it does
- **Organisers** create an event in about 60 seconds. They get a public guest link and a private committee dashboard link.
- **Guests** pledge, RSVP and pay the organiser's MoMo number or MoMo Pay code directly. There's a one-tap USSD dial, and no app or account is needed. A payment the guest reports shows as "awaiting confirmation" until the committee confirms it.
- **Invitations:** each guest gets a personal link with a QR code, an RSVP and a seat count, a calendar file and a map link. Invitations can be sent by WhatsApp or printed as QR cards.
- **Door check-in:** a phone-camera QR scanner plus name search, with live arrival counts.
- **Committee:**
  - live totals and a queue of payments to confirm
  - WhatsApp reminders and recording cash, bank or MoMo payments
  - Excel export
  - team links for admins and check-in staff, each with their own permissions
  - event settings and permanent deletion of an event
- "My events" on each device, a partner programme, a contact form, and privacy and terms pages (Law 058/2021).
- The whole site works in English and Kinyarwanda.

## Stack
- A static single-page app (`index.html`, `styles.css`, `app.js`) with no build step, hosted on GitHub Pages.
- QR codes, the scanner and Excel export use libraries loaded only when needed.
- Supabase Postgres (`supabase/schema.sql`, then `supabase/migration_002_launch.sql`):
  - Row Level Security is on for every table, and anonymous clients have no table grants.
  - All access goes through `SECURITY DEFINER` RPC functions that validate input and check the caller's role.

## Payments
Guests currently pay organisers directly. Twese never holds funds.

The next step is a licensed aggregator (IremboPay, Pesapal or Flutterwave) for instant MoMo collection. It will be added as an Edge Function with a verified webhook that writes `confirmed` payments.

## Setup
1. Run `supabase/schema.sql`, then `supabase/migration_002_launch.sql`, in the Supabase SQL editor.
2. Put the project URL and publishable key in `config.js`.
