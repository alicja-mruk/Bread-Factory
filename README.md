# Chlebek

A bread journal for bakers. Add photos of every loaf together with flour, ingredients, process, weight, oven settings and star ratings. Share the photos to WhatsApp/Instagram, save them, or e-mail them. Runs on iOS, Android and the web from one Expo codebase.

## Features

- Multiple photos per bread (library or camera), compressed to 1600 px before upload
- Details: name, date, flour, weight (g), hydration %, starter/yeast, ingredient list with grams, process notes, oven °C, bake minutes, free notes
- Star ratings: overall, crumb, crust, flavor
- Search by name, flour or ingredient
- Polish (default) and English, switchable in Settings; add more languages by copying `src/i18n/en.ts`
- Light / dark / system theme (Settings)
- Share (system share sheet, with caption), Save to gallery / download, E-mail with the photo attached
- Sign-in with e-mail and password; each baker sees only their own breads

## Cloud backend: Supabase (free)

Supabase provides auth, a Postgres database and photo storage in one place. The free plan covers this use easily:

| Free plan limit | Chlebek with 10 users |
| --- | --- |
| 1 GB file storage | about 4,000 photos at ~250 KB each |
| 500 MB database | text only, practically unlimited |
| 50,000 monthly users | 10 |

Note: free projects are paused after 7 days without activity (one click to resume). The Pro plan ($25/month) removes that if it ever matters.

### Setup (about 10 minutes)

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor**, paste the contents of [supabase/schema.sql](supabase/schema.sql) and run it. This creates the tables, the private photo bucket and the access rules.
3. Open **Project Settings → API** and copy the project URL and the `anon` public key.
4. Copy `.env.example` to `.env` and fill in both values.
5. Optional but recommended for a small team: **Authentication → Providers → Email**, turn off "Confirm email" so people can sign in right after signing up. After your 10 bakers have registered, turn off **Allow new users to sign up** so nobody else can.

## Run it

```bash
npm install
npm run web      # browser
npm run ios      # iOS simulator / device
npm run android  # Android emulator / device
```

Camera, gallery saving and mail attachments need a development build or Expo Go on a real device. They are not available in a plain browser.

## Sharing behaviour per platform

| Action | iOS / Android | Web |
| --- | --- | --- |
| Share | Native share sheet (WhatsApp, Instagram, Messages ...) | Web Share API with the image on phones; downloads the photo on desktop browsers that cannot share files |
| Save | Saves to the photo gallery | Downloads the file |
| E-mail | Mail composer with the photo attached | Downloads the photo and opens your mail app with the text (browsers cannot attach files to `mailto:`) |

## Hosting the web version

```bash
npx expo export --platform web
```

Upload the `dist/` folder to any static host. Cloudflare Pages, Netlify and Vercel all have free plans. Configure it to serve `index.html` for unknown paths (single-page app).

## Sharing breads between bakers

By default every baker only sees their own breads. To make everything visible to all signed-in users, run the three extra read-only policies listed in the comment near the top of `supabase/schema.sql`. Editing and deleting stay limited to each bread's owner.
