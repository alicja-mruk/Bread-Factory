# Chlebek

A bread journal for bakers. Add photos of every loaf together with flour, ingredients, process, weight, oven settings and star ratings. Share the photos to WhatsApp/Instagram, or save them. Runs on iOS, Android and the web from one Expo codebase.

## Features

- Multiple photos per bread (library or camera), compressed to 1600 px before upload
- Form organised like a baker's workflow, in collapsible sections:
  - Basics: name, type of bread (sourdough, yeasted, rye ...), bake date
  - Formula: ingredient list with grams, marked as flour / water / salt / starter; baker's percentages (flour = 100%), hydration and salt % are calculated live; pre-ferment %
  - Fermentation: dough temperature, autolyse, bulk time and temperature, folds, final proof, cold retard, free process notes
  - Baking: oven temperature and time, baking vessel, steam, core temperature, dough weight vs loaf weight (bake loss is calculated)
  - Evaluation: stars for overall, crust, oven spring, crumb, aroma, flavor, plus notes
- Search by name, flour or ingredient; favourites, tags and sorting (newest, best rated, A to Z)
- Calories estimated from the ingredients (per loaf, per 100 g and per slice), shown in the list and the details
- Bake again: copies a bread into a new one and keeps the history of versions
- Photo labels (dough, loaf, crumb, crust)
- Tools: recipe scaling, water temperature calculator, statistics, compare two bakes, starter log with feedings, fermentation timer with notifications (phone)
- Export: PDF recipe card and CSV of all breads
- Admin: a profile with `is_admin = true` (set in `supabase/admin.sql`, which also covers `seed.sql` for `test@gmail.com`) sees every user's breads, read only, under Tools
- Other bakers: breads marked "Show to other bakers" are visible read-only to every signed-in user
- Polish (default) and English, switchable in Settings; add more languages by copying `src/i18n/en.ts`
- Light / dark / system theme (Settings)
- Share (system share sheet, with caption), Save to gallery / download
- Sign-in with e-mail and password; each baker sees only their own breads

## Usage analytics (optional)

The app can send anonymous usage statistics to [PostHog](https://posthog.com) (EU cloud, free tier). It is off until you set a key:

1. Create a PostHog project (choose the EU region) and copy the project API key.
2. Put it in `.env` as `EXPO_PUBLIC_POSTHOG_KEY` (and in EAS / your web host's environment variables for builds). `EXPO_PUBLIC_POSTHOG_HOST` defaults to `https://eu.i.posthog.com`.

What is recorded: screen names (bread ids are replaced with `:id`) and the events below. The full typed list with every property lives in `src/lib/analytics/index.ts` (`AnalyticsEvents`), so adding an event without its properties does not compile.

| Event | Properties |
|---|---|
| `sign_in` / `sign_up` / `sign_out` / `auth_failed` | method, needs_confirmation, mode and error code |
| `bread_viewed` | bread_type, photos, rating, owner |
| `bread_saved` / `bread_save_failed` | mode (created, edited, bake_again), photos, ingredients, tags, shared, rated, bread_type |
| `bread_deleted`, `bake_again_started`, `starter_archived` | none |
| `favorite_toggled` | on |
| `search_used` | chars, results (never the text) |
| `filters_changed` | favorites, tag, sort |
| `photo_added` / `photo_kind_set` | source, count / kind |
| `timer_started` / `timer_stopped` | stages / finished |
| `plan_reminder_set` | stages, hours_ahead |
| `scale_saved` | factor_pct |
| `shopping_list_shared` | breads, items |
| `starter_created` / `starter_fed` / `starter_reminder_set` | hydration / ratio, amount_g / hours |
| `export` / `export_failed` | format (csv, json, pdf), scope, count / format |
| `import_backup` / `import_failed` | count, skipped / reason |
| `share_photo` | action (share, save) |
| `language_changed` / `theme_changed` / `analytics_toggled` | language / theme / enabled |

Nothing identifies a person: no e-mail, no user id, no bread titles, notes, search text or photos.

Users can switch it off in Settings (shown only when a key is configured); the choice is remembered on the device. Because tracking is anonymous and optional, no cookie banner is used, but check that this fits your own privacy requirements.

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
2. Open **SQL Editor**, paste the contents of [supabase/schema.sql](supabase/schema.sql) and run it. This creates the tables, the private photo bucket and the access rules. There are no migrations: while the app is in development the database is reset by running [supabase/reset.sql](supabase/reset.sql) and then `schema.sql` again. [supabase/seed.sql](supabase/seed.sql) adds example breads, starters and feedings for `test@gmail.com` (change the e-mail in the file to your own).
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

## Project structure

- `src/app` routes (Expo Router), `src/components`, `src/hooks`, `src/lib` (logic, no UI), `src/i18n`, `src/constants`, `src/test` (test helpers).
- A component or module with a test lives in its own folder: `segmented-control/index.tsx` plus `segmented-control/segmented-control.test.tsx`. A single-file component is a plain file (`hero.tsx`). Imports use the folder or file path (`@/components/auth/segmented-control`), never `/index`.

## Tests and checks

```bash
npm test             # unit and component tests (Jest + Testing Library)
npm run typecheck    # TypeScript
npm run lint         # ESLint (also enforces `const x = () => {}` instead of `function x() {}`)
```

Tests live next to the code (`*.test.ts` / `*.test.tsx`). The baker's maths (percentages, hydration, bake loss), form mapping, search, translations (both languages must have the same keys and placeholders), the calendar and the main components are covered. Shared helpers are in `src/test/`.

### End-to-end tests (Playwright)

They drive the real web app in Chromium and talk to your Supabase project.

```bash
npm run e2e          # starts Expo web if it is not running yet
npm run e2e:ui       # interactive runner
```

- `tests/e2e/auth.spec.ts` needs no account: sign-in screen, error toast for an unknown account, password toggle, and that the form does not move when switching between sign-in and register (desktop and phone sizes).
- `tests/e2e/breads.spec.ts` adds four different breads with photos (sourdough, 100% rye, enriched brioche, flatbread), then checks baker's percentages, bake loss, the list, search, editing, the calendar, language switching and deleting. It needs a **dedicated test account**: copy `.env.e2e.example` to `.env.e2e` and fill in `E2E_EMAIL` and `E2E_PASSWORD`. The test breads are titled `E2E ...` and are deleted before and after every run; other breads in the account are not touched.
- `tests/e2e/features.spec.ts` seeds four `E2E ...` breads through the API (same test account), then checks the tools hub, bake planner, shopping list, statistics insights, favourites and sorting, JSON backup download, and bake again with its history. The seeded breads are deleted before and after the run.
- `auth.spec.ts` also checks that the new tool screens ask a signed-out visitor to sign in.

## Sharing behaviour per platform

| Action | iOS / Android | Web |
| --- | --- | --- |
| Share | Native share sheet (WhatsApp, Instagram, Messages ...) | Web Share API with the image on phones; downloads the photo on desktop browsers that cannot share files |
| Save | Saves to the photo gallery | Downloads the file |

## Hosting the web version

```bash
npx expo export --platform web
```

Upload the `dist/` folder to any static host. Cloudflare Pages, Netlify and Vercel all have free plans. Configure it to serve `index.html` for unknown paths (single-page app).

## Sharing breads between bakers

Every bread is private by default. A bread marked as shared becomes readable, with its photos, for all signed-in bakers in the Community tab. Editing and deleting stay limited to the owner.
