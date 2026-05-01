# 2-bit Engineering

Business site for 2-bit Engineering — web dev, API/backend, and design/UI services. Full-stack Next.js 15 + TypeScript + PostgreSQL + Prisma + Auth.js.

See [HANDOFF.md](HANDOFF.md) for the architecture decisions, data model, and full implementation plan.

---

## Prerequisites

- **Node.js 20+** (tested on 24)
- **Docker Desktop** (for local Postgres) — or a Postgres 16 instance you can reach via a connection string
- **Git**

---

## Local setup

### 1. Clone + install

```bash
git clone <repo-url>
cd 2-bit
npm install
```

`npm install` runs `prisma generate` automatically via the `postinstall` hook.

### 2. Start Postgres

```bash
docker compose up -d
```

This starts a `postgres:16` container named `twobit-pg` on port 5432 with a named volume `pgdata` for persistence. Config lives in [docker-compose.yaml](docker-compose.yaml).

- Stop (keep data): `docker compose stop`
- Start again: `docker compose start`
- Stop + remove container (keep data): `docker compose down`
- Wipe everything including data: `docker compose down -v` (then re-run `migrate` + `seed`)

Already have Postgres? Skip this and just make sure `DATABASE_URL` in `.env` points at it.

### 3. Create `.env`

```bash
cp .env.example .env
```

Then fill in:

| Var | How to get it |
|---|---|
| `DATABASE_URL` | Matches the Docker container above: `postgresql://postgres:postgres@localhost:5432/twobit?schema=public` |
| `AUTH_SECRET` | Run `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"` |
| `AUTH_URL` | `http://localhost:3000` for dev |
| `NEWSAPI_KEY` | Free key from [newsapi.org](https://newsapi.org) — powers the home-page tech-news strip |
| `GMAIL_USER` / `GMAIL_APP_PASSWORD` | Gmail account that sends signup verification codes (and future password-reset emails). Set the sender Gmail to use 2-Step Verification, then create an [App password](https://myaccount.google.com/apppasswords) and paste the 16-char value here. **Optional in dev** — leave both empty to log codes to the server console instead. Free Gmail caps at ~500 sends/day. |
| `EMAIL_FROM` | Optional. Defaults to `GMAIL_USER`. Use a `"Display Name <address>"` string to control the From header, e.g. `2-bit Engineering <noreply@gmail.com>`. |
| `ADMIN_NOTIFY_EMAIL` | Optional. Who receives "New lead" notification emails when the contact form is submitted. Defaults to `GMAIL_USER` if blank (sends to the same Gmail that's doing the sending). |
| `SEED_ADMIN_*` | Defaults are fine for dev; change `SEED_ADMIN_PASSWORD` before running seed if you care |

`.env` is gitignored — never commit real secrets.

### 4. Apply migrations + seed

```bash
npx prisma migrate deploy   # applies the existing migrations
npm run db:seed             # creates admin user + sample services/portfolio
```

> Use `npx prisma migrate dev` **only** when you're changing the schema and need to generate a new migration. For pulling down a fresh clone, `migrate deploy` is the right command.

### 5. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Default test account

Created by `npm run db:seed`:

- **Email:** `admin@twobit.local`
- **Password:** `changeme` (or whatever you set in `SEED_ADMIN_PASSWORD`)
- **Role:** `ADMIN`

Change the password via the admin dashboard (or DB) before using anywhere public.

---

## Inspecting the database

### Prisma Studio (recommended)
```bash
npm run db:studio
```
Opens a browser GUI at `http://localhost:5555`.

### VS Code — "PostgreSQL" extension
Add a connection with host `localhost`, port `5432`, database `twobit`, user `postgres`, password `postgres`.

### Raw psql inside the container
```bash
docker exec -it twobit-pg psql -U postgres -d twobit
```

Prisma uses PascalCase / camelCase for tables and columns, so raw SQL must quote them: `SELECT * FROM "User";`.

---

## Scripts

| Script | What it does |
|---|---|
| `npm run dev` | Next.js dev server with hot reload |
| `npm run build` | Production build |
| `npm run start` | Run the production build |
| `npm run lint` | ESLint |
| `npm run db:migrate` | `prisma migrate dev` — create + apply a new migration |
| `npm run db:deploy` | `prisma migrate deploy` — apply migrations (prod / fresh clone) |
| `npm run db:seed` | Run `prisma/seed.ts` |
| `npm run db:studio` | Prisma Studio GUI |

---

## Project layout

```
src/
├── app/                       # Next.js App Router (pages + api routes)
│   ├── layout.tsx             # Nav + main + Footer shell
│   ├── page.tsx               # Home (Hero + NewsStrip — blueprint rebuild pending)
│   ├── globals.css            # Tailwind + glass-blue design tokens
│   ├── login/ signup/         # Auth UI
│   ├── dashboard/             # requireUser; signed-in landing
│   ├── contact/               # Standalone contact form (also nav target)
│   ├── services/              # Public services list
│   ├── portfolio/             # Public index + [slug] case study
│   ├── admin/                 # requireAdmin: overview, leads, services, pricing, portfolio
│   └── api/                   # auth, signup, news, contact, leads, services, tiers, portfolio
├── components/                # Nav, Footer (contact info + founders), Hero, NewsStrip, forms, cards
│   └── admin/                 # LeadsTable, ServiceEditor, TierEditor, PortfolioEditor
└── lib/
    ├── prisma.ts              # PrismaClient singleton
    ├── auth.ts                # NextAuth v5 (Credentials provider)
    ├── authz.ts               # requireUser / requireAdmin helpers
    ├── news.ts                # Server-only NewsAPI fetch + 15-min cache
    └── validators.ts          # Zod schemas (incl. leadUpdateSchema, tierSchema)

prisma/
├── schema.prisma              # Data model — source of truth
├── migrations/                # Generated SQL history
└── seed.ts                    # Initial admin + sample services/portfolio

legacy/                        # Original static prototype (reference while porting; safe to delete later)
```

---

## Page structure

Most of the site lives on the **home page** as scroll sections, reached via anchor links in the nav (`/#services`, `/#about`, `/#pricing`, `/#faq`, `/#contact`). The blueprint is a single scrolling marketing page,not a menu of thin listing pages.

Real separate pages are reserved for content that needs its own URL:
- `/portfolio` and `/portfolio/[slug]` — project case studies (each has its own metadata and is shareable)
- `/login`, `/signup`, `/dashboard` — auth and customer account
- `/admin/*` — admin area

**Why:** anchors can't rank in search or be shared as a direct link to one section. Portfolio case studies get real pages because each one is a standalone piece of content people will link to by name.

See [HANDOFF.md §4a](HANDOFF.md) for the full decision and its impact on the file tree.

---

## Troubleshooting

**`Can't reach database server at localhost:5432`**
Container isn't running. `docker ps` to check. `docker compose start` to start it.

**`Environment variable not found: DATABASE_URL`**
You haven't created `.env` yet, or it's missing `DATABASE_URL`. See Step 3.

**Migration prompts "Are you sure you want to reset the database?"**
You ran `migrate dev` when the schema diverged from the migrations. For a clean clone use `migrate deploy` instead.

**Prisma Client types not showing in the editor**
Run `npx prisma generate`. It's also triggered automatically by `npm install`.

**`npx prisma generate` fails with `EPERM ... query_engine-windows.dll.node` on Windows**
A `node` process (usually a `next dev` worker that survived Ctrl+C) is holding the engine DLL. In PowerShell: `Get-Process node` to find them, `Stop-Process -Id <id> -Force` to kill, then clear leftover temp files in `node_modules\.prisma\client\` matching `*.tmp*`, and retry. See `MEMORY.md` notes if Claude Code is configured.

---

## Status

### Done

- **Scaffolding & theme** — Next.js 15 + TypeScript + Tailwind + Prisma; glass-blue palette in tokens / CSS vars; component utility classes (`btn-glass`, `glass-card`, `glass-surface`, `nav-link`, `eyebrow`, `h-display`).
- **Database** — Postgres 16 in Docker (`docker-compose.yaml`), Prisma schema, applied migrations, seed for admin + sample services / pricing tiers / portfolio.
- **Auth** — NextAuth v5 Credentials provider, bcrypt hashing (cost 12), `/login` + `/signup` + `/dashboard`. Role-aware post-login redirect (admins → `/admin`, users → `/dashboard`).
- **Per-user inquiries on the dashboard** — `Lead.userId` relation; contact form attaches `userId` when signed in; dashboard backfills past leads by email match.
- **Public marketing surface** — services + portfolio (with `/[slug]` case studies), contact form + Lead capture, server-side NewsAPI proxy with 15-min cache.
- ** home-page blueprint** — single scrolling page with Hero / Services / About / Portfolio / Pricing / FAQ / Testimonials / News / Newsletter / Contact (DB-driven where applicable). Visual polish is now site-wide; admin pages inherit the same tokens.
- **Mobile burger nav** — top-anchored glass-card dropdown below `lg`. Esc / link-click / backdrop-click all close.
- **Admin dashboard** — overview cards, Leads (NEW/READ/ARCHIVED + delete), Services CRUD, **Pricing tiers CRUD**, Portfolio CRUD, Marketplace placeholder.
- **Footer** — brand + tagline + social icons, founders column, contact column with `mailto:`/`tel:` links (current `contact.email` is still a placeholder).
- **Marketplace placeholder surface** — public `/marketplace` Coming-soon page; admins auto-redirect to `/admin/marketplace`, which is a placeholder shell structured to evolve into the real listings editor (sidebar entry + overview card included).
- **Email verification on signup** — Gmail SMTP via nodemailer (Google App Password); new `VerificationToken` model; 6-digit numeric code emailed (15-minute TTL); `/verify` page renders **6 separate digit boxes** with auto-advance, backspace navigation, paste-to-fill, and auto-submit on the 6th digit; login is blocked until verified, with `/api/auth/email-status` probe + resend flow + "Enter your code" deep-link on `/login`. Gmail credentials are optional in dev — `src/lib/email.ts` falls back to logging the code to the server console.
- **Lead email notifications** — when the contact form is submitted, an email is fired to `ADMIN_NOTIFY_EMAIL` (falls back to `GMAIL_USER`) with the sender's name, email, and message. Fire-and-forget so a flaky sender never blocks the 201 response. Dev fallback prints to server console if Gmail creds are absent.

### Next (priority order)

1. **Password reset** — reuses the email-verification token infrastructure + Gmail sender; "Forgot password?" link on `/login`, request + reset routes, 15-min token TTL like signup.
2. **Verified-domain email sender** — owner-supplied. Free Gmail-as-transactional-sender deliverability is poor (recipients land in spam). Buying a domain and switching the sender to Resend / SES with SPF + DKIM + DMARC is the real fix; until then, recipients should mark the first verification email "Not spam" to train Gmail.
3. **Marketplace listings** — `Listing` model + admin editor at `/admin/marketplace` (drops into the placeholder's existing shell) + a Live-mode flag that flips `/marketplace` from Coming-soon to a real grid. Carts / checkout / payments explicitly deferred.
4. VPS deploy notes (PM2 / Nginx / Let's Encrypt).
5. `/api/upload` + file picker for portfolio images (admin currently only accepts pasted URLs).
6. `/api/subscribe` + `Subscriber` table to wire up the newsletter form (UI in place, posts to `#contact` until then).
7. Owner-supplied values in the footer — real social URLs and a valid `mailto:` (the placeholder `2-bit-engineering.com` is missing the local part).
8. Swap `ADMIN_NOTIFY_EMAIL` link in notification email from `localhost:3000` to the real production domain once VPS deploy is live.

See [HANDOFF.md §9](HANDOFF.md) for the full pending table and [§10](HANDOFF.md) for step-by-step plans.
