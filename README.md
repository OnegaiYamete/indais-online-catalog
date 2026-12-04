# Indai's R.T.W. Online Catalog

Separate public clothing catalog and private admin interface.

## Features
- Public browsing, search, and category filters
- Public customers see available products only
- No public prices: "Message us for price"
- Firebase email/password admin login
- Admin can add, edit, mark sold, and delete listings
- Product photos uploaded to Cloudinary
- Facebook inquiry link connected to the store page

## Run locally
1. Install Node.js LTS.
2. Run `npm install`.
3. Run `npm run dev`.

Firebase web configuration is in `src/firebase.js`. It contains browser-side configuration only. Never add service-account keys or Cloudinary API secrets to frontend code.

## Security
Firestore rules must remain published. Only the configured admin UID may write products. Cloudinary unsigned upload presets are public to anyone who discovers the preset; restrict formats and file size in Cloudinary settings.