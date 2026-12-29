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

- Trip planner: `src/lib/planner` (`cities`, `plan` sums, `hotels` supplier, `partners` outside sites), `src/components/planner.tsx`, `/api/plan/*`, `/go/out`, `/admin/planner`.

## Trip planner rules
- Never show a sample price. A part has a live price, one the traveller typed, or none. Totals say how many parts have no price.
- Live prices are kept in memory for five minutes at most and never saved. A cheapest day is named only when every day is fully priced.
- Hotel prices are off until `NUITEE_KEY` and `STAY_ORIGIN` are set in Coolify. A `sand_` key shows test prices to admins only. `HOTEL_DAILY_LIMIT` caps searches (3,000 by default).
- `/go/out` takes a partner's short name, never a web address. A commission link with the short name `planner-<partner>` is used by itself.
- Results are cheapest first, never by commission. Each part is booked and paid for separately on the provider's site.
- Trains and coaches need signed agreements (National Rail, Distribusion) before live fares can be added.

## Analytics rules
- Google Analytics runs only after a visitor accepts, and only on public pages (`src/lib/analytics.ts`, `src/components/analytics.tsx`). Never load it before a yes, and keep Accept and Reject equal.
- The Tag Manager container already holds the Analytics tag. Adding gtag.js too would count visits twice.
- Advert and user-data consent stay denied. Never pass names, emails or typed text to `track`.
- Adding any other tag or pixel means changing the cookie question and the privacy notice first.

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
- PostOQue (Zinerge's marketing app) publishes articles a person approved there, through `POST /api/postoque`. Each request is signed; `src/lib/postoque.ts` checks it. It can add or change only the articles it sent.
- AI writes drafts only, from the facts given, and nothing publishes with a `[CHECK:` note in it.

## The owner
Doesn't code. Use plain UK English on screen, in errors and in replies. No files to download or upload. Never put keys or passwords in the code, chat or notes: they go in Coolify.

## Design rules
- Forms: use `Field`, or a `.field` with label, box and hint. Hints sit under the box, and `.grid.f` keeps every box in a row level. Labels ending `(£)`, `(%)` or `(optional)` are styled by `src/components/label.tsx`.
- Phones: no sideways-scrolling menus or tabs, banner words never sit on the picture, and icon cards become rows. Look at 390px and 1360px before calling a page done.
