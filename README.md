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
