# The Quest · Sacred Tierra

A guided preparation journey: **lighter, then stronger, then open.**
Next.js (App Router) + Supabase (accounts, database, privacy rules) + Claude (the Oracle). Deploys on Vercel.

## What's inside
| Area | Path | Notes |
|---|---|---|
| Landing page | `/` | Public invitation |
| Onboarding | `/onboarding` | "Yes, I want this / Not now" for each module, then account or device-only |
| Accounts | `/login` | Email + password, email link, and an invitation Key field |
| Today | `/app` | Level, stage, light (points), streak, next quest, Attunement, a line for today |
| The Quest | `/app/quest`, `/app/quest/[level]` | 10 levels: the Mirror (1–3), the Unburdening (4–6), the Vessel (7–9), the Sealed Door (10). Points move you forward; a guide opens each gate. |
| Library | `/app/library` | Full-text search and a calm reader |
| Oracle | `/app/oracle` | Claude answers only from Library passages, names its sources, never gives medical advice and never discusses the Sanctum |
| Journal | `/app/journal` | Dreams, reflections, gratitude. Private: guides can't read it (enforced in the database) |
| Attunement | `/app/attunement` | Daily Four Bodies check-in and 14-day curve |
| Circle of Keys | `/app/circle` | Earn Keys at level 5 and 9; invitation links |
| Sanctum | `/app/sanctum` | Hidden until the Council seals level 9 |
| Guide dashboard | `/guide` | Seekers, levels, quiet seekers to nudge, "Open gate" button |

Without Supabase keys the app runs in **device-only mode** (progress in the browser), so it can be tried immediately.

## Set up
1. Create a Supabase project. In the SQL editor run `supabase/schema.sql`, then `supabase/seed.sql`.
2. In Supabase > Authentication > URL configuration, set the Site URL to your Vercel domain.
3. Import this repo in Vercel and add the variables from `.env.example`.
4. Make yourself a guide: `update profiles set role = 'guide' where id = (select id from auth.users where email = 'you@example.com');`

## Adding the library
Put one `.md`/`.txt` file per text in a folder (front matter: title, author, tradition, era, themes) and run
`SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node scripts/import-library.mjs ./texts`.

## Local
`npm install && npm run dev`
