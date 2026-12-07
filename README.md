# Twese

**Pledges, mobile-money contributions and RSVPs for weddings and events in Rwanda, all in one link.**

Live: https://alaincedro.github.io/twese/

## What it does
- **Organisers** create an event in about 60 seconds. They get a public guest link and a private committee dashboard link.
- **Guests** pledge, pay by MoMo now or later, RSVP with a guest count and leave a message. There's no app or account.
- **Committees** see pledged, collected, outstanding and attending totals live. They can send one-tap WhatsApp reminders, record cash or bank payments, and export a CSV.
- The whole site works in English and Kinyarwanda.

## Stack
- A static single-page app (`index.html`, `styles.css`, `app.js`) with no build step, hosted on GitHub Pages.
- Supabase Postgres (`supabase/schema.sql`):
  - Row Level Security is on for every table, and anonymous clients have no table grants.
  - All access goes through `SECURITY DEFINER` RPC functions that validate input.
  - Guests' phone numbers are only returned to the committee's token-protected dashboard.

## Payments
Payments currently run in **sandbox mode**: MoMo collection is simulated and recorded with `is_test = true`.

For production:
1. Replace `pay_test` with a licensed aggregator's checkout and a webhook in a Supabase Edge Function. Candidates are IremboPay, Pesapal and Flutterwave, all licensed by the National Bank of Rwanda.
2. Funds settle from the aggregator to the organiser. Twese never holds customer money.

## Setup
1. Run `supabase/schema.sql` in the Supabase SQL editor.
2. Put the project URL and publishable key in `config.js`.
