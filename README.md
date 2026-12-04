# Indai's R.T.W. Online Catalog

A separate, mobile-friendly public clothing catalog and private admin interface for Indai's R.T.W. and General Merchandise.

## Features

- Public product browsing with category filtering and search
- Public listings show only products marked `available`
- No public prices; customers see "Message us for price"
- Admin login through Firebase Authentication
- Admin can add, edit, mark sold, and delete listings
- Product images uploaded to Cloudinary
- Firestore security rules must be configured separately in Firebase Console

## Local setup

1. Install Node.js (LTS).
2. Copy `.env.example` to `.env.local`.
3. Add the Firebase Web App config values from Firebase Console > Project settings > Your apps.
4. Confirm the Cloudinary cloud name and unsigned upload preset in `.env.local`.
5. Add your Facebook Page URL to `VITE_FACEBOOK_PAGE_URL`.
6. Run:

```bash
npm install
npm run dev
```

For a production build:

```bash
npm run build
npm run preview
```

## Important security notes

- Never commit `.env.local`, Firebase service-account keys, or Cloudinary API secrets.
- Firebase browser API keys are client identifiers, not admin credentials; enforce access with Firestore rules.
- The admin UI relies on Firebase Authentication and Firestore rules. Do not treat hidden UI as security.
- The Cloudinary unsigned upload preset is public to anyone who discovers it. Restrict formats, file size, and allowed upload options in Cloudinary. For stronger controls, later route uploads through a trusted authenticated backend.
- Configure a dedicated admin-only Firebase account. Do not enable public account registration from this app.
