# RYDR

A mobile-first South African ride fare and arrival-time comparison PWA. It compares transparent **estimates** for Uber, Bolt, inDrive and local services in ZAR, using live OSRM routing with an offline Haversine fallback. No scraping and no paid map key.

## Run locally

```bash
npm install
cp .env.example .env.local   # optional: demo mode needs no keys
npm run dev
```

Open `http://localhost:3000`. The app includes Pretoria, Johannesburg and Cape Town test routes and works before any infrastructure is configured.

## Supabase setup

1. Create or select a Supabase project.
2. Run `supabase/migrations/202611290001_rydr_schema.sql` with the Supabase CLI (`supabase db push`) or SQL editor.
3. Copy Project URL and publishable/anon key into `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4. In Authentication → URL Configuration, set your production Site URL and add `http://localhost:3000/**` for local redirects.
5. Email authentication can use password or magic link. Every user-owned table has RLS; public quote snapshots expose estimates only.

Without Supabase, quote comparison remains fully functional; persistence endpoints return a clear demo-mode response.

## Email

Configure any SMTP provider (including Gmail app passwords or Resend SMTP) with `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, and `SMTP_FROM`. Test with:

```bash
curl -X POST http://localhost:3000/api/email/test -H 'content-type: application/json' -d '{"email":"you@example.com"}'
```

Never commit `.env.local`. The connected Gmail account is not accessed by deployed code; SMTP credentials must be added as environment variables.

## Deploy GitHub → Vercel

1. Push this repository to GitHub.
2. In Vercel, import `khumop333-ops/rydr`, framework preset **Next.js**.
3. Add the Supabase and SMTP variables under Project Settings → Environment Variables.
4. Deploy. Set `NEXT_PUBLIC_APP_URL` to the resulting HTTPS URL and add that URL to Supabase Auth redirects.

## APIs

- `POST /api/quotes` — validated route + provider comparison
- `GET|POST /api/trips` — trip history and selection logging
- `GET|POST /api/places`, `DELETE /api/places/[id]` — saved places
- `GET|POST /api/alerts` — fare alerts and confirmation email
- `POST /api/email/test`, `POST /api/trips/[id]/receipt` — transactional email

## Architecture

`src/lib/quotes/` contains the provider adapter contract, deterministic local fare models, route calculation and fallback. `quote_snapshots` and `community_quotes` provide the extension point for observed/live overrides without brittle provider scraping. Prices shown are estimates; provider apps always confirm final fares.

## Live observation desk

RYDR can blend recent, genuine market observations into model estimates. Sign in and open `/ops` to enter a fare and pickup ETA seen in a provider's normal booking flow. Observations expire automatically, are geographically matched within 2 km, and appear as **OBSERVED** with a confidence score. Supabase Realtime is enabled for the observation table.

Data precedence is: official partner feed → recent observed quote → RYDR route estimate. The interface never labels observed or estimated data as official live provider data.

## Native provider handoff

On Android, RYDR uses package-targeted intent links for Uber, Bolt and inDrive. On iOS it uses each provider's registered custom URL scheme and falls back to that provider's App Store listing only when the app is not installed. Pickup and destination coordinates are passed where the provider supports prefilled rides. Desktop users are asked to continue on a phone rather than being silently redirected to a booking website.

## Ride handoff lifecycle

Selecting a ride opens a dedicated pre-launch summary. RYDR builds a typed payload containing the route, service, estimate, pickup ETA, distance and launch timestamp; records authenticated launches in `trip_handoffs`; then makes a best-effort provider-app launch with a timed web fallback. Because providers do not expose a public checkout callback, users confirm the fare they actually saw when returning. Quoted fare, actual fare and delta are retained under user-scoped RLS. Unsigned users retain their confirmation locally on the device.
