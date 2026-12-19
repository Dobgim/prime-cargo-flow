# Prime Cargo Flow

Website for Prime Cargo Flow, built with React, TypeScript and Tailwind CSS (Vite).

## How it fits together

- **Front end**: React, TypeScript and Tailwind CSS, built by Vite into `dist/`.
- **Back end**: Node.js serverless functions in `api/`, which Vercel runs automatically.
- **Database**: Neon Postgres (one `shipments` table, see `db/schema.sql`). The API
  creates the table on first use.

| Endpoint             | Who        | What                                         |
| -------------------- | ---------- | -------------------------------------------- |
| `GET /api/track?id=` | Public     | One shipment by exact tracking ID            |
| `/api/shipments`     | Admin only | List, read, create/update (PUT), delete      |
| `/api/auth`          | Admin      | Sign in, sign out, check session             |

## Environment variables

Copy `.env.example` to `.env.local` for local work. On Vercel, add them under
**Project → Settings → Environment Variables**.

| Variable         | Needed for              | Notes                                                         |
| ---------------- | ----------------------- | ------------------------------------------------------------- |
| `DATABASE_URL`   | Database                | Added automatically when Neon is connected to the project     |
| `ADMIN_EMAIL`    | Admin sign-in           | Sign in with this email, or the part before `@`               |
| `ADMIN_PASSWORD` | Admin sign-in           | Use a long, unique password                                   |
| `AUTH_SECRET`    | Admin sessions          | Random string, 32+ characters                                 |
| `VITE_*`         | Optional front-end keys | Public; defaults are in `src/lib/config.ts`                   |

## Run locally

```bash
npm install
npm run dev       # http://localhost:5173 (the /api functions run too)
npm run build     # production build in dist/
```

## Moving the old Supabase data to Neon (one time)

1. Put `DATABASE_URL` (Neon) in `.env.local`, plus either
   `SUPABASE_SERVICE_ROLE_KEY` or `SUPABASE_ADMIN_EMAIL` + `SUPABASE_ADMIN_PASSWORD`.
2. Run `npm run migrate:supabase`.

It reads every shipment from Supabase (Supabase is not changed), saves a JSON
backup in `backups/`, and copies everything into Neon, keeping the original
creation dates. Running it again is safe: shipments already in Neon are kept
unless you add `-- --overwrite`.

## Pages

| Route         | What it is                                               |
| ------------- | -------------------------------------------------------- |
| `/`           | Home                                                     |
| `/about`      | Company story, numbers, values, team                     |
| `/services`   | All services and the shipping process                    |
| `/membership` | Membership plans, member promises, FAQ                   |
| `/policy`     | Client Protection Policy                                 |
| `/news`       | News and updates                                         |
| `/contact`    | Contact form (Web3Forms) and HQ map                      |
| `/track`      | Live tracking: route map, progress, history, invoice     |

Old links such as `track.html?id=...` redirect to the new routes, so links in
emails that were already sent keep working.

## Admin access

The admin portal is at the private path set by `ADMIN_PATH` in
`src/lib/config.ts`; it is not linked from the public site. Sign-in checks
`ADMIN_EMAIL` and `ADMIN_PASSWORD` on the server and sets a signed, HTTP-only
session cookie that lasts 7 days. Changing `AUTH_SECRET` signs everyone out.

## Where things live

- `api/`: the Node.js API (Vercel functions)
- `server/`: database access, validation and admin sessions used by the API
- `src/lib/db.ts`: front-end calls to the API
- `src/lib/config.ts`: public keys and contact details
- `src/lib/email.ts`: shipment and contact-form emails
- `src/data/`: site copy, news and membership plans
- `scripts/migrate-from-supabase.mjs`: one-time data copy from Supabase
