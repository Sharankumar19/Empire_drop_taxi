# Empire Drop Taxi

One-way drop taxi & outstation cab booking platform (Tamil Nadu & South India).

## Stack
Next.js 15/16 App Router, TypeScript, Tailwind CSS, shadcn/ui, Framer Motion, GSAP, Sequelize (MySQL locally / PostgreSQL on Vercel), NextAuth, Zod.

## Databases
The app picks the database from `NODE_ENV` — no manual switching needed:

| Environment | Database | Connection |
| --- | --- | --- |
| Local development (`NODE_ENV` not `production`) | MySQL | `DB_HOST` / `DB_PORT` / `DB_NAME` / `DB_USER` / `DB_PASSWORD` |
| Production (`NODE_ENV=production`, Vercel) | Neon PostgreSQL | pooled `DATABASE_URL` |

A contradicting `DB_DIALECT` fails fast instead of silently falling back.

## Local setup (MySQL)
```bash
pnpm install
cp .env.example .env.local
# edit .env.local with your MySQL credentials, AUTH_SECRET and ADMIN_PASSWORD
pnpm db:migrate   # creates missing tables + additive columns (safe)
pnpm db:seed      # seeds cities, routes, vehicles, reviews and the first admin
pnpm dev          # http://localhost:3000
```

The seed creates the admin from `ADMIN_EMAIL` (default `admin@empiredroptaxi.in`) and `ADMIN_PASSWORD`; it never invents a password.

## Production schema (Neon PostgreSQL)
Run once against the Neon database, from a machine that has the Vercel env values:

```bash
NODE_ENV=production \
DATABASE_URL_UNPOOLED="postgresql://...neon.tech/neondb?sslmode=require" \
pnpm db:migrate:prod
```

`db:migrate:prod` uses `DATABASE_URL_UNPOOLED` when present (falling back to `DATABASE_URL`), runs `sequelize.sync({ alter: false })` (create-missing-tables only) and additive column migrations. It never drops or alters existing data.

To create the first production admin:

```bash
NODE_ENV=production \
DATABASE_URL_UNPOOLED="postgresql://..." \
ADMIN_EMAIL="admin@empiredroptaxi.in" \
ADMIN_PASSWORD="a-strong-password" \
pnpm db:seed:prod
```

## Scripts
- `pnpm dev` – development server (MySQL)
- `pnpm build` – production build
- `pnpm start` – production server
- `pnpm db:migrate` – local MySQL schema init / additive migrations
- `pnpm db:migrate:prod` – Neon PostgreSQL schema init (unpooled)
- `pnpm db:seed` – local MySQL seed
- `pnpm db:seed:prod` – production seed via `DATABASE_URL`; `--reset` is blocked in production
- `pnpm sync:vehicles` – sync fleet pricing from `lib/fleet.ts`
- `pnpm lint` – lint

## Deploy (Vercel)
Set these in the Vercel project (never commit them):

```env
NODE_ENV=production
DB_DIALECT=postgres
DATABASE_URL=postgresql://...-pooler...neon.tech/neondb?sslmode=require
DATABASE_URL_UNPOOLED=postgresql://...neon.tech/neondb?sslmode=require
AUTH_SECRET=...
NEXTAUTH_URL=https://empiredroptaxi.in
NEXT_PUBLIC_SITE_URL=https://empiredroptaxi.in
```

Keep the existing SMTP, WhatsApp and Cloudinary variables required by the app.

## Notes
- No online payment in v1; pay to driver after trip. Razorpay abstraction can be added in `/services`.
- Distance via OSRM (free). Places autocomplete via Photon.
