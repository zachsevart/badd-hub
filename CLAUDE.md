# CLAUDE.md — BADDHub

## Project Overview

BADDHub is a web app for the Alpha Epsilon Pi fraternity at the University of Kansas. It manages the Brothers Against Drunk Driving (BADD) designated driver service, providing real-time queue visibility, ride requests, and driver management. The service operates Thursday–Saturday, 9 PM – 2 AM (excluding holidays/breaks).

## Tech Stack

- **Framework**: Next.js 14+ (App Router, React, TypeScript)
- **Styling**: TailwindCSS only — no CSS modules or inline styles
- **Backend/DB/Auth**: Supabase (PostgreSQL, Auth, Realtime)
- **ORM**: Prisma (connected to Supabase PostgreSQL)

## Project Structure

```
/ (root)              — Next.js app
├── src/
│   ├── app/          — Next.js App Router pages & API routes
│   ├── components/   — Reusable React components
│   ├── lib/          — Supabase client, Prisma client, utilities
│   └── types/        — Shared TypeScript types
├── prisma/           — Prisma schema & migrations
└── public/           — Static assets
```

## User Roles

1. **Rider** — Brothers requesting rides (view queue, request/cancel rides, see ETA)
2. **Driver** — Assigned BADD driver (manage queue, mark pickups/dropoffs)
3. **Admin** — Manual overrides, user management, driver assignment

## Development

- `npm run dev` — Start the Next.js dev server
- `npx prisma migrate dev` — Run database migrations
- `npx prisma generate` — Regenerate Prisma client
- Supabase handles auth, realtime subscriptions, and hosts the PostgreSQL instance

## Rules

- Use TailwindCSS for all styling
- Use Prisma for database operations
- Use Supabase Auth for authentication (no custom auth)
- Use Supabase Realtime for live queue updates
- TypeScript strict mode
- All API logic goes in Next.js API routes (`src/app/api/`)

## TODO

<!-- Add your own specifications below -->
