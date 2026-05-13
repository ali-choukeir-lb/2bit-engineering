# 2-bit Engineering — Project Handoff

This doc is a handoff for a coworker picking up the rebuild of the **2-bit Engineering** site. It covers what the project is, the approved architecture, what's already implemented, what's still pending, and a step-by-step plan to continue from where we stopped.

---

## 1. Project Overview

**2-bit Engineering** is a web-solutions business site (web dev, API/backend, design/UI). We are rebuilding a static HTML/CSS/JS prototype into a production-ready full-stack Next.js app.

### Why a rebuild
The original static prototype had blockers for production:
- `legacy/js/login.js` was truncated mid-function — no working auth.
- `legacy/js/api.js` hardcoded a NewsAPI key client-side (exposed).
- No backend, database, contact flow, services/portfolio pages, or admin area.
- No build tooling, dependencies, or deployment config.

### Goal
Ship a full-stack Next.js 15 + TypeScript app with PostgreSQL, Prisma, Auth.js, and Tailwind, deployed on a VPS. Preserve the existing **glass-blue** visual identity and the tech-news feature, but move NewsAPI calls server-side.

---

## 2. Approved Tech Stack

| Layer | Choice | Why |
|---|---|---|
| Framework | Next.js 15 (App Router) | Pages + API routes in one project; fits VPS Node deploy |
| Language | TypeScript (strict) | Type safety DB → API → UI |
| Styling | Tailwind CSS | Port the glass-blue palette to theme tokens |
| Database | PostgreSQL | Relational, well-supported on VPS |
| ORM | Prisma | Type-safe queries + migrations |
| Auth | Auth.js (next-auth v5 beta) — Credentials provider | Real customer accounts, bcrypt hash, JWT session |
| Validation | Zod | Shared schemas for API input + forms |
| Hosting | VPS (Node 20+, PM2/systemd, Nginx + Let's Encrypt) | User's existing infrastructure |

All of these were confirmed with the owner — do not swap without asking.

---

## 3. Repository Layout (current state)

```
2-bit/
├── .env.example                # documented env vars
├── .gitignore                  # proper Next.js/Prisma ignores
├── docker-compose.yaml         # local Postgres 16 (twobit-pg)
├── HANDOFF.md                  # this file
├── README.md                   # setup + deploy notes
├── public/
│   └── testimonial/            # maysaa.png, elearn.png, lingora.png — testimonial card logos
├── next.config.ts              # remotePatterns: https (for news + portfolio images)
├── package.json                # deps listed in §5
├── tsconfig.json               # strict, @/* → ./src/*
├── tailwind.config.ts          # glass-blue palette tokens
├── postcss.config.mjs
├── legacy/                     # OLD prototype, preserved for porting reference
│   ├── index.html
│   ├── login.html
│   ├── css/{style,index,login}.css
│   └── js/{main,api,login}.js
├── prisma/
│   ├── schema.prisma           # written (see §6)
│   ├── migrations/             # 20260420202503_init,
│   │                           # 20260426232727_add_lead_user_relation,
│   │                           # 20260426233554_add_tier_model,
│   │                           # 20260429225758_add_email_verification,
│   │                           # 20260429230606_verification_use_code,
│   │                           # 20260502000000_remove_service_price_tier,
│   │                           # 20260503000000_add_site_setting — all applied
│   └── seed.ts                 # admin + services + tiers + portfolio + site settings
└── src/
    ├── app/
    │   ├── layout.tsx          # Nav + main + Footer; full OG/Twitter metadata, metadataBase
    │   ├── globals.css         # tailwind + CSS vars + component classes
    │   ├── page.tsx            # Home — single scrolling marketing page (real testimonials with logos + star ratings, "How We Work" section)
    │   ├── not-found.tsx       # custom 404 page
    │   ├── error.tsx           # runtime error boundary (branded; logs to console, never leaks details)
    │   ├── sitemap.ts          # dynamic sitemap — reads published portfolio slugs from DB
    │   ├── robots.ts           # robots.txt — blocks /admin/, /dashboard/, /api/
    │   ├── icon.tsx            # 32×32 favicon (edge runtime, "2B" glyph on dark-blue bg)
    │   ├── apple-icon.tsx      # 180×180 Apple touch icon (same design, larger)
    │   ├── opengraph-image.tsx # 1200×630 OG share image (edge runtime)
    │   ├── about/page.tsx      # About page — studio origin, founders, values, CTA
    │   ├── privacy/page.tsx    # Privacy policy
    │   ├── login/page.tsx      # signIn UI (+ ?verified=1, ?reset=1 banners)
    │   ├── signup/page.tsx     # signup UI
    │   ├── verify/page.tsx     # email verification code entry
    │   ├── forgot/page.tsx     # request password-reset code
    │   ├── reset/page.tsx      # enter code + new password
    │   ├── marketplace/page.tsx # public Coming-soon; admins redirect to /admin/marketplace
    │   ├── dashboard/          # requireUser; signed-in landing + user's leads
    │   ├── contact/page.tsx    # standalone contact form
    │   ├── services/page.tsx   # public services list
    │   ├── portfolio/
    │   │   ├── page.tsx        # public portfolio index
    │   │   └── [slug]/page.tsx # case study detail
    │   ├── admin/              # requireAdmin layout + overview/leads/services/pricing/portfolio/marketplace/settings
    │   └── api/
    │       ├── auth/[...nextauth]/route.ts
    │       ├── auth/email-status/route.ts  # probe: exists + verified?
    │       ├── signup/route.ts
    │       ├── verify/route.ts + verify/resend/route.ts
    │       ├── news/route.ts
    │       ├── contact/route.ts
    │       ├── leads/route.ts + leads/[id]/route.ts
    │       ├── services/route.ts + services/[id]/route.ts
    │       ├── tiers/route.ts + tiers/[id]/route.ts
    │       ├── portfolio/route.ts + portfolio/[id]/route.ts
    │       ├── account/password/route.ts   # change password (any authed user)
    │       └── admin/settings/route.ts     # GET + PATCH site settings (admin only)
    ├── components/
    │   ├── Nav.tsx             # async server component; auth-aware + mobile burger
    │   ├── MobileMenu.tsx      # client; burger dropdown with Esc/backdrop/link-click close
    │   ├── Footer.tsx          # async server component; reads contact + socials from DB
    │   ├── Hero.tsx
    │   ├── NewsStrip.tsx       # client, pointer-drag custom scrollbar
    │   ├── LoginForm.tsx       # routes by role after sign-in; unverified-email flow; forgot-password link
    │   ├── SignupForm.tsx
    │   ├── ContactForm.tsx     # client form → /api/contact
    │   ├── VerifyForm.tsx      # 6-digit OTP boxes (auto-advance, paste, auto-submit)
    │   ├── ForgotPasswordForm.tsx
    │   ├── ResetPasswordForm.tsx # 6-digit boxes + new password + confirm
    │   ├── ServiceCard.tsx + PortfolioCard.tsx
    │   └── admin/
    │       ├── LeadsTable.tsx
    │       ├── ServiceEditor.tsx
    │       ├── TierEditor.tsx
    │       ├── PortfolioEditor.tsx
    │       ├── ChangePasswordForm.tsx   # current + new + confirm; POST /api/account/password
    │       └── SiteSettingsEditor.tsx  # contact info + social links; PATCH /api/admin/settings
    └── lib/
        ├── prisma.ts           # PrismaClient singleton
        ├── auth.ts             # NextAuth v5 config (Credentials)
        ├── authz.ts            # requireUser / requireAdmin / getOptionalUser
        ├── news.ts             # server-only NewsAPI fetch + 15-min cache
        ├── email.ts            # nodemailer Gmail SMTP; sendVerificationEmail, sendPasswordResetEmail, sendLeadNotificationEmail
        └── validators.ts       # zod schemas: signupSchema, loginSchema, contactSchema, serviceSchema, portfolioSchema, tierSchema, leadUpdateSchema, verifyResendSchema, verifyCodeSchema, forgotPasswordSchema, resetPasswordSchema, changePasswordSchema, siteSettingsSchema
```

---

## 4. Target File Tree (final)

```
src/app/
├── services/page.tsx
├── portfolio/page.tsx
├── portfolio/[slug]/page.tsx
├── contact/page.tsx
├── login/page.tsx
├── signup/page.tsx
├── dashboard/
│   ├── layout.tsx              # requireUser
│   └── page.tsx
├── admin/
│   ├── layout.tsx              # requireAdmin
│   ├── page.tsx                # overview counts
│   ├── leads/page.tsx
│   ├── services/page.tsx
│   └── portfolio/page.tsx
└── api/
    ├── auth/[...nextauth]/route.ts
    ├── signup/route.ts
    ├── news/route.ts           # proxies NewsAPI
    ├── contact/route.ts
    ├── services/route.ts
    ├── services/[id]/route.ts
    ├── portfolio/route.ts
    └── portfolio/[id]/route.ts

src/components/
├── ServiceCard.tsx
├── PortfolioCard.tsx
├── ContactForm.tsx
├── LoginForm.tsx
├── SignupForm.tsx
└── admin/
    ├── LeadsTable.tsx
    ├── ServiceEditor.tsx
    └── PortfolioEditor.tsx

prisma/
├── schema.prisma               # NEEDS TO BE WRITTEN
└── migrations/                 # generated by `prisma migrate dev`
```

---

## 4a. Page Structure — home anchors vs separate pages

The marketing/sell-side sections live on the **home page** and are reached via anchor links in the nav (`/#services`, `/#about`, `/#pricing`, `/#faq`, `/#contact`). This matches the blueprint — a single scrolling narrative rather than a menu of thin listing pages.

**Anchor sections on the home page** (not separate pages):
- Services
- About / Features / "Why us"
- Pricing
- FAQ
- Testimonials
- Contact (primary flow is the on-page form)
- Newsletter subscribe

**Real pages** (own URL, own metadata):
- `/portfolio` — index of case studies (needs its own URL for pagination/filters later)
- `/portfolio/[slug]` — individual case study (shareable, SEO-ranked per project)
- `/login`, `/signup`, `/dashboard`, `/admin/*` — auth and account surfaces
- `/contact` — optional fallback page only; primary contact is the home-page form/modal

**Why this split:** SEO and deep-linking. A `#services` anchor can't rank independently in Google, and `twobit.eng/#pricing` is awkward to share. Portfolio case studies are the one kind of content people will link to by name, so each gets a real URL with per-project metadata. Everything else is narrative and belongs in the scroll.

**Impact on §9 pending work:** items labelled "public page" for Services/Pricing/FAQ/etc. become **section components rendered on the home page**, not `src/app/<name>/page.tsx` files. The corresponding API routes under `/api/services/*` are unchanged — the admin UI still needs them.

---

## 5. Dependencies (package.json)

```
dependencies:
  @prisma/client ^6.1.0
  bcryptjs ^2.4.3
  next 15.1.3
  next-auth 5.0.0-beta.25
  react 19.0.0
  react-dom 19.0.0
  zod ^3.24.1

devDependencies:
  @types/bcryptjs ^2.4.6
  @types/node ^22.10.5
  @types/react ^19.0.2
  @types/react-dom ^19.0.2
  autoprefixer ^10.4.20
  eslint ^9.17.0
  eslint-config-next 15.1.3
  postcss ^8.4.49
  prisma ^6.1.0
  tailwindcss ^3.4.17
  tsx ^4.19.2
  typescript ^5.7.2

scripts:
  dev, build, start, lint
  db:migrate   → prisma migrate dev
  db:deploy    → prisma migrate deploy
  db:seed      → tsx prisma/seed.ts
  db:studio    → prisma studio
  postinstall  → prisma generate
```

`npm install` has been run — 412 packages installed, Prisma Client v6.19.3 generated. The `postinstall` hook re-runs `prisma generate` automatically on every install.

---

## 6. Data Model (to be written in `prisma/schema.prisma`)

```prisma
generator client { provider = "prisma-client-js" }

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum Role { USER ADMIN }
enum LeadStatus { NEW READ ARCHIVED }

model User {
  id           String   @id @default(cuid())
  email        String   @unique
  passwordHash String
  name         String?
  role         Role     @default(USER)
  createdAt    DateTime @default(now())
  leads        Lead[]
}

model Lead {
  id        String     @id @default(cuid())
  name      String
  email     String
  message   String
  status    LeadStatus @default(NEW)
  createdAt DateTime   @default(now())
  userId    String?
  user      User?      @relation(fields: [userId], references: [id], onDelete: SetNull)

  @@index([status, createdAt])
  @@index([userId, createdAt])
  @@index([email, createdAt])
}

model Tier {
  id        String   @id @default(cuid())
  slug      String   @unique
  name      String
  price     String
  cadence   String
  blurb     String
  features  String[]
  featured  Boolean  @default(false)
  order     Int      @default(0)
  published Boolean  @default(true)
  updatedAt DateTime @updatedAt

  @@index([published, order])
}

model Service {
  id          String   @id @default(cuid())
  slug        String   @unique
  title       String
  description String
  features    String[]
  order       Int      @default(0)
  published   Boolean  @default(true)
  updatedAt   DateTime @updatedAt

  @@index([published, order])
}

model Portfolio {
  id          String   @id @default(cuid())
  slug        String   @unique
  title       String
  summary     String
  description String
  imageUrl    String?
  tech        String[]
  url         String?
  order       Int      @default(0)
  published   Boolean  @default(true)
  updatedAt   DateTime @updatedAt

  @@index([published, order])
}

model SiteSetting {
  id        String   @id        // key e.g. "contact.email"
  value     String
  updatedAt DateTime @updatedAt
}
```

The matching seed script (`prisma/seed.ts`) is already written — it seeds the first admin (bcrypt hash via `SEED_ADMIN_*` env vars), 3 services, **3 pricing tiers (Starter/Growth/Custom, with Growth featured)**, and 1 sample portfolio entry. It has been run against the local DB.

**Lead.userId backfill** — when a signed-in user opens `/dashboard`, the page first runs `prisma.lead.updateMany({ where: { userId: null, email: user.email }, data: { userId: user.id } })` to claim any pre-existing leads that match the user's email. New leads submitted via `/api/contact` while signed in are attached to `userId` directly.

---

## 7. Environment Variables (`.env.example`)

```
DATABASE_URL=postgresql://user:pass@localhost:5432/twobit
AUTH_SECRET=                       # openssl rand -base64 32
AUTH_URL=http://localhost:3000     # ⚠ change to https://2bitengineering.com before deploying
NEXT_PUBLIC_SITE_URL=https://2bitengineering.com  # ⚠ add this before deploying (sitemap + OG tags)
NEWSAPI_KEY=
GMAIL_USER=                        # Gmail sender address
GMAIL_APP_PASSWORD=                # Google App Password (16 chars); both vars required to send real email
EMAIL_FROM=                        # optional "Display Name <address>" override for From header
ADMIN_NOTIFY_EMAIL=                # who gets new-lead notifications; falls back to GMAIL_USER
SEED_ADMIN_EMAIL=admin@twobit.local
SEED_ADMIN_PASSWORD=changeme
SEED_ADMIN_NAME=Site Admin
```

Copy to `.env` locally (don't commit). The NewsAPI key goes **only** on the server now.

> **Pre-deploy must-do:** `AUTH_URL` currently reads `http://localhost:3000` in `.env`. Sessions bind to that origin — they will break in production unless you update it to the real domain. `NEXT_PUBLIC_SITE_URL` is not yet present in `.env` at all; without it the sitemap and OG image tags silently fall back to the hardcoded domain constant, which works but is brittle. Both must be set before the VPS deploy.

---

## 8. What's Already Implemented

### Scaffolding & theme
- `package.json`, `tsconfig.json`, `next.config.ts`, `tailwind.config.ts`, `postcss.config.mjs`, `.gitignore`, `.env.example`
- Glass-blue palette ported to Tailwind theme tokens + CSS variables in `globals.css`
- Component utility classes: `.btn-glass`, `.glass-surface`, `.glass-footer`, `.nav-link`

### App shell
- `src/app/layout.tsx` — Nav + main + Footer with `flex min-h-screen flex-col`
- `src/app/page.tsx` — Home page (Hero + NewsStrip)
- `src/components/Nav.tsx` — auth-aware server component; shows Login when signed out, Dashboard/Admin + Sign-out form when signed in
- `src/components/Footer.tsx`
- `src/components/Hero.tsx`
- `src/components/NewsStrip.tsx` — client component that fetches `/api/news` and renders a horizontal scroller with pointer-drag custom scrollbar (ported from `legacy/js/main.js`)

### Libs
- `src/lib/prisma.ts` — PrismaClient singleton (dev hot-reload safe)
- `src/lib/auth.ts` — NextAuth v5 config, Credentials provider, bcrypt compare, JWT strategy, module-augmented Session/JWT with `id` + `role`
- `src/lib/authz.ts` — `requireUser()`, `requireAdmin()`, `getOptionalUser()`
- `src/lib/news.ts` — `server-only`, 15-min in-memory cache, reads `NEWSAPI_KEY` from env
- `src/lib/validators.ts` — Zod schemas: `signupSchema`, `loginSchema`, `contactSchema`, `serviceSchema`, `portfolioSchema`, `tierSchema`, `leadUpdateSchema`

### Footer (post-Step 6 polish — done)
- `src/components/Footer.tsx` rebuilt as a 3-column glass layout: brand column (name + tagline + social icons placeholder), founders column (driven by a `founders` array of `{ name, role }`), and contact column (email/phone/location with icon badges; `mailto:`/`tel:` links). Bottom bar holds copyright. Edit values inline at the top of the file — `contact`, `founders`, and `socials` constants are surfaced near the imports for trivial swap-out.

### Legacy preserved
- Full old prototype moved into `legacy/` (not deleted) so any missed styling or behavior can still be referenced while porting.

### Database (Step 1 — done)
- Local Postgres 16 running in Docker container `twobit-pg` (`localhost:5432`, creds `postgres` / `postgres`, DB `twobit`) — see [docker-compose.yaml](docker-compose.yaml)
- `prisma/schema.prisma` written from §6
- `prisma/migrations/20260420202503_init/` applied → tables, enums, indexes all in place
- `.env` created with `DATABASE_URL`, fresh `AUTH_SECRET`, `AUTH_URL`, `NEWSAPI_KEY`
- Seed data loaded: 1 admin (`admin@twobit.local` / `changeme`, role ADMIN), 3 services, 1 portfolio entry

### Auth + customer surfaces (Step 2 — done)
- `src/app/api/auth/[...nextauth]/route.ts` exports `GET`/`POST` from `auth.ts` handlers
- `src/app/api/signup/route.ts` validates with `signupSchema`, rejects duplicate emails, bcrypt hash cost 12
- `/login` + `/signup` pages with `LoginForm.tsx` / `SignupForm.tsx` (client forms, success/error states)
- **Role-based post-login redirect** — `LoginForm` calls `getSession()` after a successful sign-in and routes admins to `/admin`, regular users to `/dashboard`. An explicit `?callbackUrl=` (set by middleware bouncing from a protected route) is honored over the role default.
- `/dashboard` calls `requireUser()`, shows signed-in user info, **lists the user's inquiries** (status badge, timestamp, full message). Backfills `userId` on prior leads that match the user's email.

### News proxy (Step 3 — done)
- `src/app/api/news/route.ts` — server-only NewsAPI proxy. Network tab on `/` shows only `/api/news`; `NEWSAPI_KEY` never leaves the server.

### Services + Portfolio (Step 4 — done)
- Public reads via server components: `/services`, `/portfolio`, `/portfolio/[slug]` query Prisma directly
- API routes: `/api/services`, `/api/services/[id]`, `/api/portfolio`, `/api/portfolio/[id]` — all writes gated by `requireAdmin`-equivalent check + Zod validation
- `ServiceCard.tsx`, `PortfolioCard.tsx` shared between public pages and (eventually) home-page sections

### Contact form (Step 5 — done)
- `src/app/api/contact/route.ts` — public `POST`, validates with `contactSchema`, inserts a `Lead` with `status: NEW`. **If the caller is signed in, attaches `userId` so the lead shows up on the user's dashboard immediately.**
- `src/components/ContactForm.tsx` — client form (name/email/message), pending state, thank-you success state with reset
- `src/app/contact/page.tsx` — thin glass-card page; same `ContactForm` will drop into the home-page `#contact` section when the blueprint home page is built

### Admin dashboard (Step 6 — done)
- `src/app/admin/layout.tsx` calls `requireAdmin()` (signed-out → `/login`, non-admin → `/dashboard`); glass side-nav for Overview / Leads / Services / **Pricing** / Portfolio
- `src/app/admin/page.tsx` — overview cards (new leads, services, **pricing tiers**, portfolio counts; published vs total)
- `src/app/admin/leads/page.tsx` + `LeadsTable.tsx` — expandable rows; mark READ / archive / delete
- `src/app/admin/services/page.tsx` + `ServiceEditor.tsx` — list + create/edit/delete; features as newline-separated input
- `src/app/admin/pricing/page.tsx` + `TierEditor.tsx` — list + create/edit/delete pricing tiers; features as newline-separated input; `featured` and `published` toggles
- `src/app/admin/portfolio/page.tsx` + `PortfolioEditor.tsx` — same shape; tech as comma-separated input; published/draft toggle
- New `/api/leads` (GET) + `/api/leads/[id]` (PATCH for status, DELETE), gated by `requireAdmin`
- New `/api/tiers` (GET, POST) + `/api/tiers/[id]` (PATCH, DELETE), gated by `requireAdmin`; new `tierSchema` in `validators.ts`
- Home page `/#pricing` section now reads tiers from the DB (`prisma.tier.findMany({ where: { published: true }, orderBy: order asc })`) instead of the previous hardcoded array — admin edits show up after the next request

### Home-page blueprint (Step 8 — done)
- `src/app/page.tsx` rebuilt as a single scrolling page with anchor sections: `#services`, `#about`, `#portfolio`, `#pricing`, `#faq`, `#testimonials`, `#news`, `#newsletter`, `#contact`
- Data-driven sections read from Prisma in the server component: services, portfolio (top 6, "See all projects" → `/portfolio`), and pricing tiers — all filtered by `published` and ordered by `order asc`
- Static-content arrays live at the top of the page module: `features` (Why-us grid), `faqItems` (accordion), `testimonials` (figure grid)
- New `src/components/sections/Faq.tsx` accordion drives the FAQ section
- News strip is reused inside `#news`; `ContactForm` is reused inside `#contact`; `ServiceCard` and `PortfolioCard` are reused for their respective grids
- `#newsletter` block has the polished UI (subscribe input + button + fallback link to `#contact`); the form currently posts to `#contact` because the backend (Step 16 / `Subscriber` table + `/api/subscribe`) is still pending
- Visual polish (typography, glass cards, eyebrow labels, spacing rhythm) is now applied site-wide — admin scaffolding pages inherit the same tokens

### Mobile burger navigation (done 2026-04-29)
- `src/components/Nav.tsx` — desktop link list is `hidden lg:flex`; below `lg` the burger renders. Sign-out is now a top-level `signOutAction` server action so it can be passed as a prop into the client menu without losing the `redirectTo: "/"` behavior.
- `src/components/MobileMenu.tsx` (client) — burger button + top-anchored glass-card dropdown (positioned `top-16` under the sticky header, centered with `max-w-[1200px]`, `rounded-2xl` + `shadow-xl`). Closes on Esc / link click / backdrop click / X button. Body-scroll lock while open, ARIA `dialog`/`aria-expanded`/`aria-controls` wired.

### Email verification on signup — code flow (Step 11 — done 2026-04-29)
- **Schema migrations:**
  - `20260429225758_add_email_verification` — added `User.emailVerified DateTime?` and a `VerificationToken` model (`identifier`, `token`, `expires`, `createdAt`, composite `@@unique([identifier, token])`, indexes on `identifier` and `expires`).
  - `20260429230606_verification_use_code` — dropped the standalone `token @unique` index so 6-digit codes can repeat across different users; uniqueness is now scoped to `(identifier, token)` only.
- **Sender** `src/lib/email.ts` — nodemailer with Gmail SMTP. The transporter is lazy-instantiated only when both `GMAIL_USER` and `GMAIL_APP_PASSWORD` are set; the password is a Google "App password" (16 chars, requires 2FA on the Gmail account, generated at myaccount.google.com/apppasswords). `sendVerificationEmail(to, code)` sends a plain-text + HTML body that prominently displays the **6-digit code** (no clickable link — users type it on `/verify`). Outgoing messages also set `replyTo = GMAIL_USER` and the headers `Auto-Submitted: auto-generated` + `X-Auto-Response-Suppress: All` so receivers see the message as a transactional auto-generated reply, not a marketing blast. `generateVerificationCode()` uses `crypto.randomInt(0, 1_000_000)` zero-padded to 6 digits. **Dev fallback:** when either env var is missing, the helper logs the code to the server console instead of throwing — local testing works without any Gmail setup. **Deliverability reality:** free Gmail accounts have no transactional-sender reputation, so first-time recipients (especially on Outlook/Yahoo) will see the email in their spam folder. Marking the first email "Not spam" trains the recipient's filter; the long-term fix is a verified domain (#22 below) — same code, different transport. Free Gmail also caps at ~500 sends/day.
- **Signup** `src/app/api/signup/route.ts` — creates user with `emailVerified: null`, mints a 6-digit code, persists via `prisma.verificationToken.create({ data: { identifier: email, token: code, expires: now+15min } })`, calls `sendVerificationEmail`, returns 201. `SignupForm.tsx` redirects to `/verify?email={email}` (the new code-entry page). **TTL is 15 minutes** — short window narrows the brute-force surface and keeps stale codes out of the table; users who don't act in time hit the resend button.
- **Verify page** `src/app/verify/page.tsx` (server) + `src/components/VerifyForm.tsx` (client) — form with email (pre-filled from `?email=`) and **6 separate single-digit boxes** (the OTP-style UX: auto-advance to the next box on input, Backspace clears + jumps back, ←/→ navigate, paste distributes across all six, focus auto-selects). The first box has `autoComplete="one-time-code"` so iOS / Android can autofill from the SMS/email autofill chip. The form auto-submits as soon as the 6th digit is entered (manual button still works). On success → `router.push("/login?verified=1")`. Resend button calls `POST /api/verify/resend` (deletes pending tokens, mints a fresh code, sends).
- **Verify API** `src/app/api/verify/route.ts` — POST `{ email, code }` validated by `verifyCodeSchema`. Looks up the unique `(identifier, token)` pair; if missing → 400 ("That code doesn't match…"); if expired → deletes all tokens for the identifier and 400 ("expired"); on success stamps `emailVerified = now()`, deletes all tokens for that identifier, returns 200 `{ ok: true }`. Idempotent if the user is already verified.
- **Resend API** `src/app/api/verify/resend/route.ts` — POST `{ email }`. Returns generic `{ ok: true }` either way to avoid enumeration. Internally: if the user exists and is unverified, deletes prior tokens, mints a new code, sends.
- **Login block** `src/lib/auth.ts` `authorize()` returns `null` when `user.emailVerified === null` (same shape as wrong-password — no info leak via NextAuth). For UX, `LoginForm` falls back to `POST /api/auth/email-status { email }` after a failed sign-in: if `exists && !verified`, the form switches to an "email not verified" panel with two side-by-side actions — **Enter your code** (links to `/verify?email=…`) and **Resend code** (calls `/api/verify/resend`).
- **Validators** — `verifyResendSchema` (`{ email }`) and `verifyCodeSchema` (`{ email, code: regex(/^\d{6}$/) }`) in `src/lib/validators.ts`.
- **Env** — `.env.example` documents `GMAIL_USER`, `GMAIL_APP_PASSWORD`, and (optional) `EMAIL_FROM` — the latter defaults to `GMAIL_USER`. With both Gmail vars set, real email goes out the moment the dev server picks them up; before that, the helper logs the code to the server console.
- **Seed** — admin upsert sets `emailVerified: now()`; a one-shot `updateMany({ where: { emailVerified: null } })` backfill marks pre-existing dev users as verified so the migration doesn't lock them out.
- **Why this shipped first:** the planned tech-tools marketplace (project memory: 2-bit marketplace plan) makes the User table a real customer base. Verified emails become load-bearing for receipts, account recovery, and fraud control before listings/checkout exist. Same sender pipeline now unlocks Step 12 (password reset) and #16 (newsletter broadcasts) cheaply.
- **Why a code instead of a magic link:** codes work in mail clients that strip or block links, are robust against URL shorteners mangling tokens, and give a clearer mobile UX (most mail apps surface "one-time code" autofill chips). Trade-off: 6-digit codes have only 10⁶ entropy, but with a **15-minute expiry**, single-token-per-identifier policy, and delete-on-expire/use, brute force would need to land before the legitimate user verifies — practically infeasible without rate-limiting bypass.

### Marketplace placeholder surface (done 2026-04-29)
- `src/app/marketplace/page.tsx` — public Coming-soon page. State-aware footer card: signed-out users see "Sign in" (`/login?callbackUrl=/marketplace`) + "Create account"; signed-in `USER`s see "You're on the list, {name}" with a back-to-dashboard link. **`ADMIN`s are redirected immediately to `/admin/marketplace`** (`redirect()` from `next/navigation`) so they never land on the public coming-soon UI.
- `src/components/Nav.tsx` — `Marketplace` link added between Pricing and FAQ (and surfaced in the mobile dropdown).
- `src/app/admin/marketplace/page.tsx` — admin placeholder. Two `glass-surface` cards: **Status** (explains no listings model exists yet, links to the public page in a new tab) and **What will live here** (descriptive grid of the future sub-sections: Listings, Categories, Featured items, Settings/live-vs-coming-soon toggle). Page shell mirrors `ServiceEditor` / `TierEditor` / `PortfolioEditor` so the real editor lands as a drop-in.
- `src/app/admin/layout.tsx` — sidebar gets a Marketplace entry under Portfolio.
- `src/app/admin/page.tsx` — overview card grid gains a fifth "Marketplace — `—` — Not yet built" card linking to the placeholder. The `cards` array is now typed `value: number | string` to accommodate the dash.

---

## 9. What's Pending

| # | Task | Files to add | Status |
|---|------|--------------|--------|
| 1 | Prisma schema + first migration | `prisma/schema.prisma` (see §6) | ✅ done |
| 2 | Install dependencies, generate client | `npm install` | ✅ done |
| 3 | NextAuth route + signup endpoint | `src/app/api/auth/[...nextauth]/route.ts`, `src/app/api/signup/route.ts` | ✅ done |
| 4 | Auth pages | `src/app/login/page.tsx`, `src/app/signup/page.tsx`, `src/components/LoginForm.tsx`, `src/components/SignupForm.tsx` | ✅ done |
| 5 | Customer dashboard | `src/app/dashboard/layout.tsx`, `src/app/dashboard/page.tsx` | ✅ done |
| 6 | News proxy | `src/app/api/news/route.ts` | ✅ done |
| 7 | Services public page + API | `src/app/services/page.tsx`, `src/components/ServiceCard.tsx`, `src/app/api/services/route.ts`, `src/app/api/services/[id]/route.ts` | ✅ done |
| 8 | Portfolio public pages + API | `src/app/portfolio/page.tsx`, `src/app/portfolio/[slug]/page.tsx`, `src/components/PortfolioCard.tsx`, `src/app/api/portfolio/route.ts`, `src/app/api/portfolio/[id]/route.ts` | ✅ done |
| 9 | Contact form + API | `src/app/contact/page.tsx`, `src/components/ContactForm.tsx`, `src/app/api/contact/route.ts` | ✅ done |
| 10 | Admin dashboard | `src/app/admin/layout.tsx`, `src/app/admin/page.tsx`, `src/app/admin/leads/page.tsx`, `src/app/admin/services/page.tsx`, `src/app/admin/portfolio/page.tsx`, `src/components/admin/{LeadsTable,ServiceEditor,PortfolioEditor}.tsx`, `src/app/api/leads/*` | ✅ done |
| 10a | Per-user inquiries on dashboard | `Lead.userId` migration, `src/app/dashboard/page.tsx`, `src/app/api/contact/route.ts` updated | ✅ done |
| 10b | Role-based login redirect (admin → `/admin`) | `src/components/LoginForm.tsx` | ✅ done |
| 10c | Admin pricing-tier CRUD + DB-driven `/#pricing` section | `Tier` migration, `src/app/admin/pricing/page.tsx`, `src/components/admin/TierEditor.tsx`, `src/app/api/tiers/*`, `tierSchema`, seed update, `src/app/page.tsx` reads from DB | ✅ done |
| 10d | Footer rebuild (contact info + founders + social icons) | `src/components/Footer.tsx` | ✅ done |
| 11 | README with setup + deploy notes | rewrite `README.md` | ✅ done |
| 12 | VPS deploy (PM2/systemd + Nginx + TLS) | host config | pending — next priority |
| 13 | Home-page blueprint rebuild (scrolling sections: Services / About / Portfolio / Pricing / FAQ / Testimonials / News / Newsletter / Contact) — final visual polish lives here | `src/app/page.tsx`, `src/components/sections/Faq.tsx` | ✅ done |
| 14 | Image upload for portfolio (Cloudinary/S3 or `/public/uploads`) — current admin only accepts pasted URLs | new `/api/upload` route + file picker | pending |
| 15 | Email notification on new lead | `src/lib/email.ts` + `src/app/api/contact/route.ts` | ✅ done |
| 16 | Newsletter subscribe — UI block is built and styled inside `/#newsletter`; the form currently posts to `#contact` because the backend isn't wired yet. Needs `Subscriber` table or third-party. | new model + `/api/subscribe` route + bind the existing form | pending |
| 17 | Real social handles + business contact info in footer | updated via `/admin/settings` | ✅ done — owner filled these in |
| 18 | Marketplace placeholder — public Coming-soon page + admin redirect + admin stub + sidebar/overview entries | `src/app/marketplace/page.tsx`, `src/app/admin/marketplace/page.tsx`, `src/app/admin/layout.tsx`, `src/app/admin/page.tsx`, `src/components/Nav.tsx` (+ `MobileMenu.tsx`) | ✅ done |
| 19 | Email verification on signup — code-based flow: Gmail SMTP via nodemailer + `VerificationToken` model + 6-digit code (15-min TTL) + `/verify` form rendering 6 separate digit boxes (auto-advance, paste-fill, auto-submit) + login block + resend + `/api/auth/email-status` probe to distinguish wrong-password vs unverified | `prisma/schema.prisma`, `prisma/migrations/20260429225758_add_email_verification`, `prisma/migrations/20260429230606_verification_use_code`, `src/lib/email.ts`, `src/lib/validators.ts`, `src/lib/auth.ts`, `src/app/api/signup/route.ts`, `src/app/api/verify/route.ts`, `src/app/api/verify/resend/route.ts`, `src/app/api/auth/email-status/route.ts`, `src/app/verify/page.tsx`, `src/components/VerifyForm.tsx`, `src/components/LoginForm.tsx`, `src/components/SignupForm.tsx`, `prisma/seed.ts`, `.env.example` | ✅ done |
| 20 | **Password reset** — "Forgot password?" link on `/login`, request route mints a token + emails a 6-digit code, reset page accepts code + new password. Reuses #19's token table + sender. | `src/app/forgot/page.tsx`, `ForgotPasswordForm.tsx`, `src/app/api/password/forgot/route.ts`, `src/app/reset/page.tsx`, `ResetPasswordForm.tsx`, `src/app/api/password/reset/route.ts`, `LoginForm.tsx` | ✅ done |
| 20a | **Admin settings panel** — contact info + social links (DB-backed via `SiteSetting`); footer reads live from DB; change-password form for any logged-in user. | `SiteSetting` model + migration, `src/app/admin/settings/page.tsx`, `SiteSettingsEditor.tsx`, `ChangePasswordForm.tsx`, `src/app/api/admin/settings/route.ts`, `src/app/api/account/password/route.ts`, `Footer.tsx` (async), `siteSettingsSchema`, `changePasswordSchema` | ✅ done |
| 21 | **VPS deploy** — Node 20+, Postgres, `npm ci && npm run build`, PM2 config, Nginx reverse proxy + Let's Encrypt, `prisma migrate deploy` in release script | host config + deploy section in README | pending — needs domain first |
| 22 | **Marketplace listings** — `Listing` model + admin CRUD editor (drops into the existing `/admin/marketplace` shell) + Live-mode flag that flips public `/marketplace` from Coming-soon to a real listings grid. Carts/checkout/payments are explicitly deferred. | schema migration, `validators.ts` (`listingSchema`), `src/app/api/marketplace/route.ts` + `[id]/route.ts`, `src/components/admin/MarketplaceEditor.tsx`, rewrite `src/app/admin/marketplace/page.tsx`, rewrite `src/app/marketplace/page.tsx` for Live mode | pending |
| 23 | **Verified-domain email sender** — owner-supplied. Free Gmail SMTP works for dev but lands in recipients' spam folders. Switch `src/lib/email.ts` to Resend / SES with a domain you own (SPF + DKIM + DMARC). | swap implementation in `src/lib/email.ts`, replace `GMAIL_*` env vars with `RESEND_API_KEY`, update `.env.example` + README | pending — owner input (domain purchase + DNS) |
| 24 | **Fill in social links** | admin UI already exists | ✅ done — owner filled in LinkedIn + Instagram |
| 25 | **Portfolio image upload** — admin currently only accepts pasted URLs. | `/api/upload` route + file picker in `PortfolioEditor.tsx` | pending |
| 26 | **Newsletter subscribe backend** — UI block is built; form currently posts to `#contact`. | `Subscriber` model + `/api/subscribe` route + wire the existing newsletter form | pending |
| 27 | **SEO + meta** — favicon, apple icon, OG image, sitemap, robots, 404, error page | `src/app/icon.tsx`, `apple-icon.tsx`, `opengraph-image.tsx`, `sitemap.ts`, `robots.ts`, `not-found.tsx`, `error.tsx` | ✅ done |
| 28 | **About page + Privacy policy** | `src/app/about/page.tsx`, `src/app/privacy/page.tsx`; About in nav + footer | ✅ done |
| 29 | **Real testimonials + "How We Work"** — replaced placeholder quotes with project-tied reviews (Maysaa, E-Learn, Lingora), added star ratings + logos; added How We Work 4-step section | `src/app/page.tsx`, `public/testimonial/` | ✅ done |
| 30 | **Pre-deploy env vars** — `AUTH_URL` must change from `http://localhost:3000` to production domain; `NEXT_PUBLIC_SITE_URL` must be added | `.env` on VPS | **pending — must-do before hosting** |

---

## 10. Resume Plan — Step by Step

### Step 1 — Prisma + install ✅ DONE (2026-04-20)

Decision: **Docker Desktop running `postgres:16`** on `localhost:5432` (container name `twobit-pg`, creds `user` / `pass`, DB `twobit`).

Completed sub-steps:
1. ✅ Wrote `prisma/schema.prisma` per §6.
2. ✅ `npm install` (412 packages, Prisma Client v6.19.3 generated via `postinstall`).
3. ✅ `.env` created with real `DATABASE_URL`, fresh `AUTH_SECRET`, `AUTH_URL`, `NEWSAPI_KEY`.
4. ✅ `npx prisma migrate dev --name init` → `prisma/migrations/20260420202503_init/migration.sql` applied.
5. ✅ `npm run db:seed` → admin (`admin@twobit.local` / `changeme`, role ADMIN) + 3 services + 1 portfolio entry.

Notes from install:
- `npm warn deprecated next@15.1.3: CVE-2025-66478` — patched version needed before prod deploy; fine for dev.
- Prisma 6 → 7 upgrade notice; pinned at `^6.1.0` per handoff, no action now.
- `package.json#prisma` block deprecation warning — harmless on Prisma 6.

### Step 2 — Auth endpoints + pages ✅ DONE
1. ✅ `src/app/api/auth/[...nextauth]/route.ts` re-exports `GET`/`POST` from `handlers` in `lib/auth.ts`.
2. ✅ `src/app/api/signup/route.ts` validates with `signupSchema`, rejects duplicate emails, bcrypt hash cost 12, creates user with role `USER`.
3. ✅ `/login` + `LoginForm.tsx` — client form calling `signIn("credentials", ...)`.
4. ✅ `/signup` + `SignupForm.tsx` — client form POSTing `/api/signup`, redirects to `/login?registered=1`.
5. ✅ `/dashboard/page.tsx` shows signed-in user's info + "Your inquiries" placeholder.

### Step 3 — Home tech-news proxy ✅ DONE
1. ✅ `src/app/api/news/route.ts` — `GET` returns `{ articles }` from `fetchTechNews()`; on failure returns `{ error }` with 502.
2. ✅ Network tab on `/` shows only `/api/news`; `NEWSAPI_KEY` never leaves the server.

### Step 4 — Services & Portfolio ✅ DONE
1. ✅ Public pages (`/services`, `/portfolio`, `/portfolio/[slug]`) read from Prisma directly in server components.
2. ✅ Admin write APIs (`POST`/`PATCH`/`DELETE`) gated by inline admin check + Zod validation.

### Step 5 — Contact form ✅ DONE (2026-04-22)
1. ✅ `POST /api/contact` validates with `contactSchema`, inserts a `Lead` with `status: NEW`.
2. ✅ `ContactForm.tsx` — client form; success state shows a thank-you with "Send another" reset.
3. ✅ `/contact/page.tsx` — thin glass-card wrapper. Same `ContactForm` will drop into a `#contact` home-page section when the blueprint home page is built (Step 8).
4. ✅ Lead email notification — `sendLeadNotificationEmail({ name, email, message })` fired fire-and-forget after `prisma.lead.create`. Sends to `ADMIN_NOTIFY_EMAIL` (falls back to `GMAIL_USER`). Dev fallback logs to console if Gmail creds absent. A failed send never blocks the 201 response.

### Step 6 — Admin dashboard ✅ DONE (2026-04-22)
1. ✅ `/admin/layout.tsx` calls `requireAdmin()` (signed-out → `/login`, non-admin → `/dashboard`); side-nav for Overview / Leads / Services / Portfolio.
2. ✅ `/admin` — overview cards (new leads, services count, portfolio count, with published vs total).
3. ✅ `/admin/leads` + `LeadsTable.tsx` — expandable rows showing the message; mark READ / archive / delete.
4. ✅ `/admin/services` + `ServiceEditor.tsx` — list + create/edit/delete; features as newline-separated input.
5. ✅ `/admin/portfolio` + `PortfolioEditor.tsx` — list + create/edit/delete; tech as comma-separated input.
6. ✅ New `/api/leads` (GET) and `/api/leads/[id]` (PATCH/DELETE) routes; new `leadUpdateSchema` in `validators.ts`.

### Step 6a — Per-user inquiries + role-aware login redirect ✅ DONE (2026-04-26)
1. ✅ Migration `20260426232727_add_lead_user_relation` — added optional `Lead.userId` with `onDelete: SetNull`, `User.leads` back-relation, and supporting indexes (`(userId, createdAt)`, `(email, createdAt)`).
2. ✅ `/api/contact/route.ts` reads the session and writes `userId` on the lead when the submitter is signed in. Anonymous submissions still work (`userId` stays null).
3. ✅ `/dashboard/page.tsx` runs a `prisma.lead.updateMany` backfill (claim leads where `userId IS NULL AND email = user.email`) on each request, then renders the user's leads with status badge + timestamp + message.
4. ✅ `LoginForm.tsx` calls `getSession()` after sign-in and routes admins to `/admin`, non-admins to `/dashboard`. Explicit `?callbackUrl=` query param is respected first (preserves the bounced-from-protected-page flow).

### Step 6b — Admin pricing-tier CRUD ✅ DONE (2026-04-26)
1. ✅ Migration `20260426233554_add_tier_model` — new `Tier` table (slug unique, name, price, cadence, blurb, features `String[]`, featured/published bools, order int, updatedAt).
2. ✅ `tierSchema` in `validators.ts`.
3. ✅ `/api/tiers` (GET/POST) and `/api/tiers/[id]` (PATCH/DELETE), gated by `requireAdmin`-equivalent session check; P2002 → 409, P2025 → 404.
4. ✅ `/admin/pricing/page.tsx` + `TierEditor.tsx` mirror the Service editor pattern. Sidebar nav and overview-card list updated to include Pricing.
5. ✅ Home page `tiers` array deleted; `src/app/page.tsx` now `prisma.tier.findMany({ where: { published: true }, orderBy: order asc })`.
6. ✅ Seed updated to upsert Starter / Growth (featured) / Custom — preserves the original copy.

### Step 6c — Footer rebuild ✅ DONE (2026-04-26)
1. ✅ `Footer.tsx` rebuilt with brand + tagline + social icons (GitHub / LinkedIn / X — currently `href="#"` placeholders), founders column (driven by an inline `founders` array), and contact column with `mailto:`/`tel:` links and a location row. All values surface as `const` arrays/objects at the top of the file for trivial editing.
2. **Pending owner input:** real social URLs + the actual business email. The current `contact.email` (`"2-bit-engineering.com"`) is missing the `@`/local-part — `mailto:` will be malformed until corrected.

### Step 7 — Deploy notes (PENDING)
1. Append to `README.md`: VPS deploy notes (Node 20+, Postgres, `npm ci && npm run build`, PM2 config, Nginx reverse proxy + Let's Encrypt, `prisma migrate deploy` in the release script, environment-variable management on the host).

### Step 8 — Home-page blueprint ✅ DONE (2026-04-29)
The home page is now a single scrolling marketing page. `src/app/page.tsx` is a server component that fetches `services` / `portfolio` (top 6) / `tiers` from Prisma in parallel and renders the full blueprint:
- `#services` — `ServiceCard.tsx` grid (DB-driven, `published` only)
- `#about` / "Why us" — `features` grid (in-file array of 6 cards)
- `#portfolio` — `PortfolioCard.tsx` grid + "See all projects" → `/portfolio`
- `#pricing` — DB-driven tier cards (featured-tier ring + "Most picked" badge)
- `#faq` — accordion via new `src/components/sections/Faq.tsx`
- `#testimonials` — figure grid (in-file array)
- `#news` — reuses `NewsStrip.tsx`
- `#newsletter` — UI block built and styled; **form posts to `#contact` for now** because the `/api/subscribe` backend (Step 16) isn't wired yet
- `#contact` — copy column + reused `ContactForm.tsx` inside a glass card

Visual polish (eyebrow labels, glass cards, typography rhythm, spacing) is now the site-wide standard — admin pages inherit the same tokens and don't need a separate restyle pass anymore.

### Step 9 — Portfolio image upload (PENDING — quality-of-life)
Admin currently only accepts a pasted image URL. For a usable v1.5, add `/api/upload` (writing to `/public/uploads` or a third party like Cloudinary/S3) and a file picker on `PortfolioEditor.tsx`. Current `imageUrl` stays a string column, just gets populated by the upload response.

### Step 10 — Marketplace placeholder ✅ DONE (2026-04-29)
1. ✅ `src/app/marketplace/page.tsx` — public Coming-soon page (state-aware CTA for signed-out vs signed-in users); admins auto-redirect to `/admin/marketplace`.
2. ✅ `src/components/Nav.tsx` — `Marketplace` link added (visible in both desktop list and mobile dropdown).
3. ✅ `src/app/admin/marketplace/page.tsx` — placeholder content (Status + "What will live here" grid). Page shell mirrors the existing admin editors so the real editor in Step 13 is a drop-in.
4. ✅ `src/app/admin/layout.tsx` — sidebar entry under Portfolio.
5. ✅ `src/app/admin/page.tsx` — overview card "Marketplace — `—` — Not yet built"; `cards` array typed `value: number | string`.

### Step 11 — Email verification on signup ✅ DONE (2026-04-29)
Code-based flow: signup mints a 6-digit code, emails it via Gmail SMTP, and the user types it on `/verify` (6 separate digit boxes, auto-submit on the 6th digit). The User table is the customer base for the planned tech-tools marketplace (§1) — shipping verification first keeps fake/typo accounts out and makes the same email-sender plumbing available for password reset (Step 12), newsletter (Step 16), and marketplace receipts (Step 13) without re-doing it. The transport itself is provider-agnostic — Step 14 swaps Gmail for a verified-domain provider once a domain exists.

1. ✅ **Sender — Gmail SMTP via nodemailer** (`npm install nodemailer @types/nodemailer`; resend dependency removed). `GMAIL_USER` (sender Gmail address) and `GMAIL_APP_PASSWORD` (Google App Password — requires 2FA on the account) documented in `.env.example`; optional `EMAIL_FROM` to control the From header. Outgoing messages set `replyTo` + `Auto-Submitted: auto-generated` headers to register as transactional. `src/lib/email.ts` is `server-only`, lazy-instantiates the nodemailer transporter, and **falls back to logging the verification code to the dev console when either Gmail var is missing** — local testing requires no Gmail setup. **Deliverability:** free Gmail addresses have no transactional-sender reputation, so first-time recipients (especially Outlook/Yahoo) see the email in spam; marking the first message "Not spam" trains the recipient's filter. Long-term fix is the verified-domain swap (Step 14 below). Free Gmail also caps at ~500 sends/day.
2. ✅ **Schema migrations** —
   - `20260429225758_add_email_verification` — `User.emailVerified DateTime?` + `VerificationToken` model (`id`, `identifier`, `token`, `expires`, `createdAt`, composite `@@unique([identifier, token])`, indexes on `identifier` and `expires`).
   - `20260429230606_verification_use_code` — dropped the standalone `token @unique` index so 6-digit codes can repeat across users; uniqueness is `(identifier, token)` only.
3. ✅ `src/lib/email.ts` — `sendVerificationEmail(to, code)` (plain-text + HTML; HTML version shows the code in a large monospace box). `generateVerificationCode()` uses `crypto.randomInt(0, 1_000_000)` zero-padded to 6 digits. Errors are logged + returned as `{ ok: false }`, never thrown — signup never 500s on a flaky sender.
4. ✅ `src/app/api/signup/route.ts` — creates user with `emailVerified: null`, mints a 6-digit code, persists with a **15-minute expiry**, calls the sender, returns 201 regardless of send status. `SignupForm.tsx` redirects to `/verify?email=${email}`.
5. ✅ **Verify page** `src/app/verify/page.tsx` (server) + `src/components/VerifyForm.tsx` (client) — form with email pre-filled from `?email=` and **6 separate single-digit boxes** (OTP-style UX: auto-advance on input, Backspace clears + jumps back, ←/→ navigate, paste distributes across all six, focus auto-selects). The first box has `autoComplete="one-time-code"` so iOS/Android can autofill from SMS/email autofill chips. **Auto-submits as soon as the 6th digit lands** (manual button still works as fallback). On success → `router.push("/login?verified=1")`. Resend button calls `/api/verify/resend`. The old `[token]` link-based route was deleted.
6. ✅ **Verify API** `src/app/api/verify/route.ts` — POST `{ email, code }` validated by `verifyCodeSchema`. Looks up the unique `(identifier, token)` pair → 400 if missing; if expired, deletes all tokens for the identifier and 400 ("expired"); on success stamps `emailVerified = now()`, deletes all tokens for that identifier, returns `{ ok: true }`. Idempotent if already verified.
7. ✅ **Login block** `src/lib/auth.ts` `authorize()` returns `null` when `user.emailVerified === null` (same shape as wrong-password — no info leak via NextAuth). UX: `LoginForm` falls back to `POST /api/auth/email-status { email }` after a failed sign-in; if `exists && !verified`, switches to an amber "email not verified" panel with two side-by-side actions — **Enter your code** (deep-links to `/verify?email=…`) and **Resend code** (calls `/api/verify/resend`).
8. ✅ `validators.ts` — `verifyResendSchema` (`{ email }`) and `verifyCodeSchema` (`{ email, code: /^\d{6}$/ }`).
9. ✅ `prisma/seed.ts` — admin upsert sets `emailVerified: now()`. A one-shot `updateMany` backfill marks any pre-existing dev users as verified so the migration doesn't lock anyone out.

**Why a code instead of a magic link:** codes work in mail clients that strip/block links, give a cleaner mobile UX (autofill of "one-time code" chips), and aren't broken by URL shorteners. Trade-off: 6-digit codes have only 10⁶ entropy, but the **15-minute expiry** + single-token-per-identifier policy + delete-on-expire/use make brute force impractical for legitimate-flow timing windows. Add per-IP rate-limiting on `/api/verify` if abuse appears.

### Step 12 — Password reset ✅ DONE (2026-05-03)
Reuses `VerificationToken` with a `reset:{email}` identifier prefix so reset tokens can't be used as signup verification tokens and vice versa.

1. ✅ `src/lib/email.ts` — `sendPasswordResetEmail(to, code)` added; same HTML style as `sendVerificationEmail`.
2. ✅ `src/lib/validators.ts` — `forgotPasswordSchema` (`{ email }`) and `resetPasswordSchema` (`{ email, code, password: min(8) }`).
3. ✅ `src/app/api/password/forgot/route.ts` — looks up user, mints `VerificationToken(identifier="reset:{email}", token=code, expires=now+15min)`, fires `sendPasswordResetEmail` fire-and-forget, always returns `{ ok: true }` (no account enumeration).
4. ✅ `src/app/api/password/reset/route.ts` — validates `(reset:{email}, code)` pair, checks expiry, bcrypt-hashes new password at cost 12, updates user, deletes token.
5. ✅ `src/app/forgot/page.tsx` + `ForgotPasswordForm.tsx` — email form; success state shows a "code is on its way" message + link to `/reset?email=…`.
6. ✅ `src/app/reset/page.tsx` + `ResetPasswordForm.tsx` — 6-digit OTP boxes (same auto-advance/paste/backspace pattern as `VerifyForm`) + new password + confirm + resend button (calls `/api/password/forgot` again).
7. ✅ `src/components/LoginForm.tsx` — "Forgot password?" link inline next to the Password label; `?reset=1` shows a green "Password updated. Sign in with your new password." banner.

### SEO, meta + content polish ✅ DONE (2026-05-13)

All items needed before hosting, beyond VPS deploy itself.

1. ✅ **`src/app/layout.tsx`** — expanded global metadata: `metadataBase` set to `NEXT_PUBLIC_SITE_URL`, `title.template`, full `openGraph` object (type, siteName, description, locale), and `twitter` card fields.
2. ✅ **`src/app/sitemap.ts`** — `MetadataRoute.Sitemap` returning static routes + dynamic `/portfolio/[slug]` routes read from `prisma.portfolio.findMany({ where: { published: true } })`.
3. ✅ **`src/app/robots.ts`** — `MetadataRoute.Robots` allowing `/` and disallowing `/admin/`, `/dashboard/`, `/api/`.
4. ✅ **`src/app/icon.tsx`** — 32×32 favicon at edge runtime: dark-blue gradient background, "2B" in primary blue.
5. ✅ **`src/app/apple-icon.tsx`** — 180×180 Apple touch icon (same design).
6. ✅ **`src/app/opengraph-image.tsx`** — 1200×630 OG share card: brand gradient, "2-bit Engineering" eyebrow, headline, stack tagline, domain.
7. ✅ **`src/app/not-found.tsx`** — custom 404 page matching the site design; "Back to home" + "Contact us" buttons.
8. ✅ **`src/app/error.tsx`** — `"use client"` error boundary: logs to console (no error details leaked to the page), "Try again" (`reset()`) + "Back to home".
9. ✅ **`src/app/about/page.tsx`** — About page: origin story (university project → real studio), both founders described (Ali Shoukeir + Mohamad Hraibi, full-stack), values section (4 cards), CTA.
10. ✅ **`src/app/privacy/page.tsx`** — Privacy policy: data collected (email, contact form, accounts), storage (bcrypt, PostgreSQL), user rights, cookies (session-only, no tracking), contact email.
11. ✅ **`src/components/Nav.tsx` + `NavLinks.tsx`** — "About" link added between Marketplace and FAQ in both desktop nav and mobile burger dropdown.
12. ✅ **`src/components/Footer.tsx`** — bottom bar now includes "About" and "Privacy Policy" links alongside the copyright line.
13. ✅ **`src/app/page.tsx` — real testimonials** — replaced placeholder quotes with real ones tied to actual portfolio projects (Maysaa wellness coach, E-Learn team, Lingora language platform). Logos added via `next/image` in the card figcaption (`/public/testimonial/*.png`). `StarRating` component added with SVG half-star support via `clipPath: "inset(0 50% 0 0)"`. Ratings: 4 / 4.5 / 4.
14. ✅ **`src/app/page.tsx` — "How We Work" section** — 4-step process section with glass cards, glowing numbered badges, connector line, and group-hover interactivity.
15. ✅ **`public/testimonial/`** — `maysaa.png`, `elearn.png`, `lingora.png` client logos placed here.

### Step 12a — Admin settings panel ✅ DONE (2026-05-03)

1. ✅ **`SiteSetting` model** — `prisma/schema.prisma`; migration `20260503000000_add_site_setting`. Keys in use: `contact.email`, `contact.phone`, `contact.location`, `social.linkedin`, `social.instagram`. `prisma/seed.ts` upserts defaults.
2. ✅ `src/app/api/admin/settings/route.ts` — `GET` + `PATCH`; `requireAdmin()` gated; `siteSettingsSchema` validation.
3. ✅ `src/components/admin/SiteSettingsEditor.tsx` — Contact info section (email/phone/location) + Social links section (LinkedIn, Instagram; blank = icon hidden). Single "Save settings" button.
4. ✅ `src/components/Footer.tsx` — converted to async server component; reads all five setting keys from DB; social icons only render when URL is non-empty; hardcoded fallbacks if rows are absent.
5. ✅ **Change password** — `src/components/admin/ChangePasswordForm.tsx` + `src/app/api/account/password/route.ts`. Route verifies current password with `bcrypt.compare`, hashes new at cost 12. Works for any logged-in user (not admin-only).
6. ✅ `src/app/admin/settings/page.tsx` — loads current settings from DB, renders `SiteSettingsEditor` + `ChangePasswordForm` in two `glass-surface` cards.
7. ✅ `src/app/admin/layout.tsx` — "Settings" sidebar link added under Marketplace.

### Step 13 — Marketplace listings (PENDING — design + data work)
Turns the Coming-soon shell shipped in Step 10 into a real product surface. Carts / checkout / payments / seller accounts are **explicitly deferred** — listings start as read-only catalog content, owned and edited by the admin only.

1. **Schema** — `Listing` model:
   ```prisma
   model Listing {
     id          String   @id @default(cuid())
     slug        String   @unique
     title       String
     summary     String
     description String
     priceCents  Int      // 0 for "contact for pricing" / free
     currency    String   @default("USD")
     imageUrl    String?
     tags        String[]
     featured    Boolean  @default(false)
     published   Boolean  @default(false)
     order       Int      @default(0)
     createdAt   DateTime @default(now())
     updatedAt   DateTime @updatedAt
     @@index([published, order])
   }
   ```
   (Optional `Category` model can be added later without a breaking change — listings just gain a nullable `categoryId`.)
2. `validators.ts` — `listingSchema` mirrored on the existing `serviceSchema`/`portfolioSchema` shape. Re-uses the `slugSchema` regex.
3. **API** — `src/app/api/marketplace/route.ts` (GET public; POST admin) + `src/app/api/marketplace/[id]/route.ts` (PATCH/DELETE admin). Same `requireAdmin` guard + Zod validation pattern as `tiers`/`services`.
4. **Admin editor** — `src/components/admin/MarketplaceEditor.tsx` modelled on `TierEditor.tsx` (list + create/edit/delete; tags as comma-separated; featured + published toggles; price input in cents-friendly UX). Rewrite `src/app/admin/marketplace/page.tsx` to render it — the placeholder's outer page shell stays the same.
5. **Public Live mode** — rewrite `src/app/marketplace/page.tsx` to query `prisma.listing.findMany({ where: { published: true }, orderBy: [{ featured: "desc" }, { order: "asc" }] })` and render a card grid. Keep the admin redirect from Step 10 untouched. Ship a Live-vs-Coming-soon flag (`MARKETPLACE_LIVE` env var or a `Settings` model row) so the page can stay Coming-soon until the catalog is seeded.
6. **Admin overview** — replace the `—` / "Not yet built" card with real `Listing` count + `published` count, mirroring the other admin cards.
7. **Out of scope (deferred to a future step):** carts, checkout, Stripe/PayPal integration, order history, seller/multi-vendor support, customer reviews. This step delivers a curated read-only catalog only.

### Step 14 — Verified-domain email sender (PENDING — owner input + small swap)
Free Gmail SMTP works in dev but lands in recipients' spam folders because the sending Gmail address has no transactional-sender reputation, and free Gmail caps at ~500 sends/day. The fix is a verified domain — same `sendVerificationEmail` flow, different transport.

1. **Owner input** — buy a domain (e.g. `twobit.engineering`) and decide on a sender address (`noreply@…`, `verify@…`).
2. **Pick a provider — recommended Resend** (free tier ~3k emails/mo, simplest DNS setup). Alternatives: AWS SES (cheapest at scale, more setup), Mailgun, Postmark.
3. **DNS — SPF + DKIM + DMARC.** Resend's dashboard generates the exact CNAME / TXT records to add to your DNS host. Wait for propagation + Resend's "Verified" badge before sending.
4. **Code swap** — replace the nodemailer transporter in `src/lib/email.ts` with the Resend client; `sendVerificationEmail` and `generateVerificationCode` keep the same signature. Replace `GMAIL_USER` / `GMAIL_APP_PASSWORD` env vars with `RESEND_API_KEY`. Update `.env.example` and the README env table.
5. **Verify deliverability** — sign up with addresses on Gmail / Outlook / Yahoo; codes should land in the **inbox**, not spam. Check the message in Gmail's "Show original" → SPF / DKIM / DMARC should all read `pass`.
6. **Why this is its own step:** the auth/verify code itself is provider-agnostic. We deliberately deferred this until a real domain exists rather than coupling the sender choice to the verification feature. Same swap unlocks better deliverability for password-reset (Step 12), newsletter (#16), and marketplace receipts (#21).

---

## 11. Port Reference — old code → new home

| Old file | Ported into | Notes |
|---|---|---|
| `legacy/css/style.css` vars | `tailwind.config.ts` theme + `src/app/globals.css` CSS vars | Preserve exact glass-blue identity |
| `legacy/css/index.css` | `Hero.tsx`, `NewsStrip.tsx` (Tailwind utilities) | |
| `legacy/js/main.js` news + scrollbar | `NewsStrip.tsx` | Keep pointer-drag UX |
| `legacy/js/api.js` NewsAPI fetch | `lib/news.ts` + `/api/news/route.ts` | Key now server-only |
| `legacy/login.html` + `legacy/js/login.js` | `/login/page.tsx` + `LoginForm.tsx` + Auth.js | Replaces the truncated handler |

Delete `legacy/` once every visual has been confirmed to match.

---

## 12. Verification Checklist (pre-ship)

- `npm run dev`, visit `/`, `/services`, `/portfolio`, `/contact` — all render.
- Network tab on `/` shows only `/api/news` — no direct NewsAPI calls.
- `/signup` creates a user → verification code emailed (or logged to console if no Gmail creds) → `/verify` accepts 6-digit code → `/login?verified=1` green banner appears.
- Seeded admin logs in → **redirected straight to `/admin`** (not `/dashboard`); regular user logs in → `/dashboard`. Hitting `/admin` as a non-admin still bounces to `/dashboard`.
- `/login` with wrong password shows error. Unverified account shows amber "not verified" panel with Enter code + Resend options.
- `/forgot` with a registered email → code emailed/logged → `/reset` accepts code + new password → `/login?reset=1` green banner. Wrong code → 400 error. Expired code → 400 with "expired" message.
- `/admin/settings` → edit contact email → reload footer → updated. Set LinkedIn/Instagram URLs → icons appear in footer. Leave blank → icons hidden. Change password → sign out → sign in with new password.
- `/admin/services` create → new item shows on `/services`. Same for portfolio.
- `/admin/pricing` create / edit / `featured` toggle → next request to `/#pricing` reflects the change. Unpublishing a tier hides it from the home page.
- Submit `/contact` while signed in → row lands in `/admin/leads` AND on the submitter's `/dashboard` immediately. Submit while signed out, then sign up with the same email → the prior lead appears on the dashboard after the next visit (backfill).
- `npm run build` passes clean.
- `prisma migrate deploy` runs on VPS, app boots under PM2/systemd, domain serves over HTTPS.

---

## 13. Out of Scope (for v1)

- OAuth providers (Google/GitHub) — can be added to Auth.js later.
- Swap `localhost:3000` admin link in lead notification email to the real production URL after VPS deploy.
- Full users + role-management admin UI — role is toggled via DB/seed for now.
- i18n, analytics, blog/CMS.

---

## 14. Quick Start for the Coworker

Full onboarding is in [README.md](README.md). Short version — Steps 1–6 are already done on `main`, so fresh clones apply the existing migrations and pick up at the deploy / blueprint stage:

```bash
git clone <repo-url> && cd 2-bit

# Local Postgres via Docker (config in docker-compose.yaml)
docker compose up -d

npm install
cp .env.example .env        # fill AUTH_SECRET + NEWSAPI_KEY (DATABASE_URL default works)
npx prisma migrate deploy   # applies existing migrations — NOT `migrate dev`
npm run db:seed
npm run dev
```

Sign in at `/login` with the `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` values from `.env` (current defaults: `admin@2BITENGINEERING.com` / `2bitadministrator`). Change the password immediately via `/admin/settings`.

The site is code-complete and ready for hosting. Next step is **VPS deploy** (§10 Step 7 / item #12 in §9). Remember to set `AUTH_URL` and `NEXT_PUBLIC_SITE_URL` to the production domain in `.env` on the server before starting the app (see §7 and item #30 in §9).
