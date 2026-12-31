# Jaika

Jaika - Order Food Online in Assam.

Live: https://jaika-steel.vercel.app/
Admin: https://jaika-steel.vercel.app/admin/
Backend: Cloudflare Worker jaika-api + D1 (worker.js)

## Customer sign-in
Email + password accounts (customers/sessions tables in D1, PBKDF2 password hashing).
Google sign-in is wired but off until a Google Web Client ID is set in two places:
1. `GOOGLE_CLIENT_ID` in index.html (auth layer)
2. `GOOGLE_CLIENT_ID` variable on the jaika-api Worker
Add the site origin (https://jaika-steel.vercel.app) to the OAuth client's authorized JavaScript origins.

X sign-in is live: OAuth 2.0 authorization code + PKCE (S256), no secret in the
frontend. Client ID is set in worker.js (X_CLIENT_ID_DEFAULT, overridable with the
X_CLIENT_ID Worker variable). Callback: https://jaika-api.saurabhh.workers.dev/auth/x/callback
Secret-free PKCE only works if the X app type is Native App or Single page App
(public client). If the app is a Web App (confidential), set the X_CLIENT_SECRET
secret on the jaika-api Worker (never in chat/code) and token exchange uses Basic auth.
