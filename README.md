# Jaika

Jaika - Order Food Online in Assam.

Live: https://jaikafood.vercel.app/ and https://sauravhhh.com/Jaika/
Admin: https://jaikafood.vercel.app/admin/
Backend: Cloudflare Worker jaika-api + D1 (worker.js), linked to Supabase

## Supabase
Project: https://kpozgjzqaynoexgisxen.supabase.co (publishable key in worker.js,
public-safe; override with SUPABASE_URL / SUPABASE_PUBLISHABLE_KEY Worker variables).
One-time setup: run `supabase-schema.sql` in Supabase Dashboard > SQL Editor.
It creates restaurants/menu_items/orders with RLS (public read menu, insert-only
orders) and seeds the 6 restaurants / 24 dishes. After that, jaika-api reads
restaurants/menu from Supabase and mirrors new orders there; D1 remains the
fallback and the source for auth/admin, so Jaika works even before the SQL runs.
Check: https://jaika-api.saurabhh.workers.dev/health (`supabaseTables`,
`database`). A publishable key cannot create tables, so the SQL step is required;
never put the Supabase secret/service key in chat or code.

## Customer sign-in
Email + password accounts (customers/sessions tables in D1, PBKDF2 password hashing).
Google sign-in is wired but off until a Google Web Client ID is set in two places:
1. `GOOGLE_CLIENT_ID` in index.html (auth layer)
2. `GOOGLE_CLIENT_ID` variable on the jaika-api Worker
Add the site origin (https://jaikafood.vercel.app) to the OAuth client's authorized JavaScript origins.

X sign-in is live: OAuth 2.0 authorization code + PKCE (S256), no secret in the
frontend. Client ID is set in worker.js (X_CLIENT_ID_DEFAULT, overridable with the
X_CLIENT_ID Worker variable). Callback: https://jaika-api.saurabhh.workers.dev/auth/x/callback
Secret-free PKCE only works if the X app type is Native App or Single page App
(public client). If the app is a Web App (confidential), set the X_CLIENT_SECRET
secret on the jaika-api Worker (never in chat/code) and token exchange uses Basic auth.

Facebook Login is wired but off until a Facebook App ID is set:
1. Create a Meta app (developers.facebook.com), add Facebook Login, set App
   Domains to jaikafood.vercel.app and Website URL https://jaikafood.vercel.app/
2. `FB_APP_ID` in index.html (auth layer)
3. `FB_APP_ID` variable + `FB_APP_SECRET` secret on the jaika-api Worker
   (secret only in Cloudflare, never in chat/code)
Worker verifies the access token with Graph debug_token before creating a session.
Email permission may need Meta app review before public users can grant it.

GitHub sign-in is wired in code: OAuth app "Jaika", Client ID
Ov23liaVWxzTOLzZ7BS5 (public, set as GITHUB_CLIENT_ID_DEFAULT in worker.js,
overridable with the GITHUB_CLIENT_ID Worker variable). Callback:
https://jaika-api.saurabhh.workers.dev/auth/github/callback
It stays off until the GITHUB_CLIENT_SECRET secret is set on the jaika-api
Worker in Cloudflare (secret only there, never in chat/code; if a secret was
ever pasted in chat, delete it in GitHub and generate a fresh one first).
Check: https://jaika-api.saurabhh.workers.dev/health (`github:true` once set).
