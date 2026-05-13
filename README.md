# 2-bit Engineering

Full-stack marketing and platform site for 2-bit Engineering.

**Stack:** Next.js 15 · TypeScript · PostgreSQL · Prisma · Auth.js · Tailwind CSS · Nodemailer (Gmail SMTP)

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

Starts a `postgres:16` container named `twobit-pg` on port 5432 with a named volume `pgdata` for persistence.

- Stop (keep data): `docker compose stop`
- Wipe everything including data: `docker compose down -v` (then re-run `migrate` + `seed`)

### 3. Create `.env`

```bash
cp .env.example .env
```

Fill in the values (see table below). The Docker defaults for `DATABASE_URL` work out of the box.

### 4. Apply migrations + seed

```bash
npx prisma migrate deploy   # applies the existing migrations
npm run db:seed             # creates admin + sample services / portfolio / settings
```

> Use `npx prisma migrate dev` **only** when you're changing the schema and need a new migration. For fresh clones use `migrate deploy`.

### 5. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Admin is at `/admin`.

---

## Environment variables

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | yes | PostgreSQL connection string |
| `AUTH_SECRET` | yes | Random 32-byte string — `openssl rand -base64 32` |
| `AUTH_URL` | yes | Full origin URL — `http://localhost:3000` in dev |
| `NEXT_PUBLIC_SITE_URL` | yes | Public base URL for sitemap + OG tags — same value as `AUTH_URL` |
| `NEWSAPI_KEY` | recommended | NewsAPI key for the home-page tech-news strip |
| `GMAIL_USER` | optional | Gmail sender address for transactional email |
| `GMAIL_APP_PASSWORD` | optional | Google App Password (16 chars, requires 2FA). Without this, codes log to console instead of being emailed. |
| `EMAIL_FROM` | optional | `Display Name <address>` override for the From header |
| `ADMIN_NOTIFY_EMAIL` | optional | Who gets new-lead notifications; falls back to `GMAIL_USER` |
| `SEED_ADMIN_EMAIL` | seed only | Admin email created by `npm run db:seed` |
| `SEED_ADMIN_PASSWORD` | seed only | Admin password — change via `/admin/settings` after first deploy |
| `SEED_ADMIN_NAME` | seed only | Admin display name |

> **Before deploying to production** two variables must change or the app will break:
>
> ```
> AUTH_URL=https://2bitengineering.com
> NEXT_PUBLIC_SITE_URL=https://2bitengineering.com
> ```
>
> `AUTH_URL` — sessions use the origin for cookie scope; localhost breaks them on a real domain.  
> `NEXT_PUBLIC_SITE_URL` — sitemap.xml and OG image tags will point to localhost without this.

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
| `npm run db:studio` | Prisma Studio GUI at `localhost:5555` |

---

## Project layout

```
src/
├── app/
│   ├── layout.tsx             # Nav + main + Footer; global metadata (OG, Twitter card, metadataBase)
│   ├── page.tsx               # Home — single scrolling marketing page
│   ├── globals.css            # Tailwind + glass-blue design tokens
│   ├── not-found.tsx          # Custom 404 page
│   ├── error.tsx              # Runtime error boundary page
│   ├── sitemap.ts             # Dynamic sitemap (reads published portfolio slugs from DB)
│   ├── robots.ts              # robots.txt — blocks /admin/, /dashboard/, /api/
│   ├── icon.tsx               # 32×32 favicon (edge runtime)
│   ├── apple-icon.tsx         # 180×180 Apple touch icon (edge runtime)
│   ├── opengraph-image.tsx    # 1200×630 OG image (edge runtime)
│   ├── about/page.tsx         # About the studio and founders
│   ├── privacy/page.tsx       # Privacy policy
│   ├── login/ signup/         # Auth UI
│   ├── forgot/ reset/         # Password reset flow
│   ├── verify/                # Email verification code entry
│   ├── dashboard/             # requireUser; signed-in landing + past inquiries
│   ├── contact/               # Standalone contact form
│   ├── marketplace/           # Public Coming-soon; admins redirect to /admin/marketplace
│   ├── services/              # Public services list
│   ├── portfolio/             # Public index + [slug] case study
│   ├── admin/                 # requireAdmin: overview, leads, services, pricing, portfolio, marketplace, settings
│   └── api/                   # auth, signup, verify, news, contact, leads, services, tiers, portfolio, account, admin
├── components/
│   ├── Nav.tsx                # Auth-aware server component + mobile burger (About link included)
│   ├── NavLinks.tsx           # Desktop nav links (About link included)
│   ├── MobileMenu.tsx         # Burger dropdown — Esc / backdrop / link-click close
│   ├── Footer.tsx             # DB-backed contact info + social icons; About + Privacy links in footer bar
│   ├── Hero.tsx
│   ├── NewsStrip.tsx          # Client — pointer-drag horizontal scroller
│   ├── LogoLink.tsx
│   ├── ContactForm.tsx
│   ├── NewsletterForm.tsx
│   ├── PortfolioCard.tsx
│   ├── ServiceCard.tsx
│   ├── LoginForm.tsx + SignupForm.tsx + VerifyForm.tsx
│   ├── ForgotPasswordForm.tsx + ResetPasswordForm.tsx
│   └── admin/                 # LeadsTable, ServiceEditor, TierEditor, PortfolioEditor, ChangePasswordForm, SiteSettingsEditor
└── lib/
    ├── prisma.ts              # PrismaClient singleton
    ├── auth.ts                # NextAuth v5 (Credentials provider)
    ├── authz.ts               # requireUser / requireAdmin / getOptionalUser
    ├── news.ts                # Server-only NewsAPI fetch + 15-min cache
    ├── email.ts               # Nodemailer Gmail SMTP — verification, reset, lead notification
    └── validators.ts          # Zod schemas

prisma/
├── schema.prisma              # Data model — source of truth
├── migrations/                # Applied SQL history
└── seed.ts                    # Admin + services + pricing tiers + portfolio + site settings

public/
└── testimonial/               # maysaa.png, elearn.png, lingora.png — client testimonial logos

legacy/                        # Original static prototype (reference; safe to delete)
```

---

## Pages

| URL | Auth | Description |
|---|---|---|
| `/` | public | Home — scrolling marketing page |
| `/about` | public | Studio origin story, founders, values |
| `/services` | public | Full services listing |
| `/portfolio` | public | Portfolio index |
| `/portfolio/[slug]` | public | Individual case study |
| `/marketplace` | public | Coming-soon tech-tools marketplace |
| `/contact` | public | Standalone contact form |
| `/privacy` | public | Privacy policy |
| `/login` `/signup` `/verify` `/forgot` `/reset` | public | Auth flows |
| `/dashboard` | user | Signed-in user: their submitted inquiries |
| `/admin` | admin | Overview + leads, services, pricing, portfolio, marketplace, settings |

---

## VPS deploy checklist

1. Provision a VPS with Node 20+, Postgres 16, PM2, Nginx, Certbot.
2. Clone the repo and create `.env` with **production values** — especially:
   ```
   AUTH_URL=https://2bitengineering.com
   NEXT_PUBLIC_SITE_URL=https://2bitengineering.com
   ```
3. Run:
   ```bash
   npm ci
   npm run db:deploy        # applies migrations — NOT db:migrate
   npm run db:seed          # first deploy only
   npm run build
   pm2 start npm --name 2bit -- start
   pm2 save
   ```
4. Configure Nginx as a reverse proxy to `localhost:3000` and issue a TLS cert via Certbot.
5. Sign in at `/admin` and change the admin password via Settings.

---

## Troubleshooting

**`Can't reach database server at localhost:5432`**
Container isn't running. `docker ps` to check. `docker compose start` to start it.

**`Environment variable not found: DATABASE_URL`**
`.env` is missing or incomplete. Check Step 3.

**Migration prompts "Are you sure you want to reset the database?"**
You ran `migrate dev` when schema diverged from migrations. Use `migrate deploy` for existing migrations.

**Prisma Client types not showing in the editor**
Run `npx prisma generate`. Also runs automatically on `npm install`.

**`npx prisma generate` fails with `EPERM ... query_engine-windows.dll.node` on Windows**
A lingering `node` process is holding the engine DLL. In PowerShell: `Get-Process node`, then `Stop-Process -Id <id> -Force`. Clear leftover `*.tmp*` files in `node_modules\.prisma\client\` and retry.

---

See [HANDOFF.md](HANDOFF.md) for full architecture decisions, data model, and implementation history.
