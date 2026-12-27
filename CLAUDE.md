# Roamola: project rules

UK travel and hospitality: free tools, checked rules, listings with direct enquiries, commission links and leads for Zinerge. Owned by Zinerge Limited, trading as Roamola. Live at roamola.com. Plan: "Roamola master plan v3"; look: "Roamola UI pack" (links in the claude.ai project "Project Roamola").

## How it runs
- One Next.js 15 app and one Postgres database. Nothing else. Don't add servers without asking.
- Push to `main` → Coolify builds the Dockerfile → live. Work on a branch, open a pull request, merge only when CI passes, then check the live site.
- `npm run check` before every commit. `npm run e2e` needs a local database whose name ends in `_test`.
- `migrations/*.sql` run on every start, into the `app` schema. Never edit one that has shipped; add a new file. The `public` schema holds September test tables: leave them alone.

## Where things are
- `src/app/[region]` public pages. Every one sits under a country: `/uk` today. `src/lib/region.ts` opens another. `/` redirects to `/uk` until then.
- `src/app/account` business portal. `src/app/admin` control room. `src/app/actions` everything that changes data.
- `src/lib/calc.ts` all sums (tested). `src/lib/kinds.ts` listing types: add one here and in the `area` table and it gets a form, page and review queue. `src/lib/tools.ts` + `src/components/tools.tsx` tools.
- `src/lib/content.ts` article text: `[words](aff:code)`, `{{offer:code}}`, `{{tool:slug}}`, `{{free:slug}}`.
- Colours are CSS variables at the top of `globals.css`. The control room is always dark.

## Rules to keep
- Every action starts with `needMember` or `needStaff`. Member queries filter by the signed-in person's id, never an id from the form alone. Editors reach articles, pictures and free guides only.
- Never show invented listings, reviews, numbers or a "connected" state that isn't real.
- Every rule and levy has an official source and a date checked. Read the page before changing either. Levy history is add-only.
- Every commission link goes through `/go/<code>`, carries a label beside it and `rel="sponsored"`. Clicks keep the page and time, nothing about the person.
- A listing goes live only when a person approves it. Any edit takes it off until it's checked again.
- No shared basket, single payable price for two suppliers, or taking guests' money (package travel rules). Whole businesses only for sale. No investment advice. Planners, trips, businesses and jobs need legal advice before opening.
- Leads record what the person agreed to. Never email marketing to someone who didn't tick the box.
- Money is stored in pence. Dates are plain `YYYY-MM-DD`.
- Must work at 320px wide, with touch targets of 43px or more. A test checks every public page.
- AI writes drafts only, from the facts given, and nothing publishes with a `[CHECK:` note in it.

## The owner
Doesn't code. Use plain UK English on screen, in errors and in replies. No files to download or upload. Never put keys or passwords in the code, chat or notes: they go in Coolify.
