# Empire Drop Taxi

One-way drop taxi & outstation cab booking platform (Tamil Nadu & South India).

## Stack
Next.js 15/16 App Router, TypeScript, Tailwind CSS, shadcn/ui, Framer Motion, GSAP, MongoDB (Mongoose), NextAuth, Zod.

## Setup
```bash
pnpm install
cp .env.example .env.local
# edit .env.local with your MONGODB_URI and AUTH_SECRET
pnpm seed        # seeds cities, routes, vehicles, reviews, admin (admin@empiredroptaxi.in / admin123)
pnpm dev         # http://localhost:3000
```

## Scripts
- `pnpm dev` – development server
- `pnpm build` – production build
- `pnpm start` – production server
- `pnpm seed` – seed database
- `pnpm lint` – lint

## Deploy
- Vercel + MongoDB Atlas. Set env vars in Vercel dashboard.
- Set `NEXT_PUBLIC_SITE_URL` to your domain.

## Notes
- No online payment in v1; pay to driver after trip. Razorpay abstraction can be added in `/services`.
- Distance via OSRM (free). Places autocomplete via Photon.
