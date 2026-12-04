# Prime Cargo Flow

Website for Prime Cargo Flow, built with React, TypeScript and Tailwind CSS (Vite).

## Run locally

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production build in dist/
npm run preview   # serve the production build
```

## Pages

| Route       | What it is                                               |
| ----------- | -------------------------------------------------------- |
| `/`         | Home, with quick tracking in the hero                     |
| `/about`    | Company story, numbers, values, team                     |
| `/services` | All services and the shipping process                    |
| `/contact`  | Contact form (Web3Forms) and HQ map                      |
| `/track`    | Live tracking: route map, progress, history, PDF receipt |

Old links such as `track.html?id=...` redirect to the new routes, so links in
emails that were already sent keep working.

## Deploying

The site is a single-page app: the host must build it (`npm run build`),
publish `dist/`, and send every path to `index.html`.

- **Vercel**: auto-detects Vite; `vercel.json` adds the rewrite.
- **Netlify**: `netlify.toml` and `public/_redirects` are included.

## Admin access

The admin portal is available at the private operations path configured by
`ADMIN_PATH` in `src/lib/config.ts`; it is not linked from the public website.
Sign-in requires a Supabase Auth user whose server-managed `app_metadata.role`
is set to `admin`. Never put this role in user-editable metadata.

After deploying, run `supabase/schema.sql` in the Supabase SQL Editor to remove
the old public table policies and enable the admin-only policies and limited
public tracking lookup. In Supabase Auth, assign `{"role":"admin"}` in
`app_metadata` only to the intended administrator, then sign in again to refresh
the session. The admin path is not a security control by itself; Supabase Auth
and row-level security enforce access.

## Where things live

- `src/lib/config.ts`: Supabase, Web3Forms and Google Maps keys, contact details
- `src/lib/db.ts`: shipment database access (Supabase) and admin login
- `src/lib/email.ts`: shipment and contact-form emails
- `src/data/content.ts`: services, testimonials and other site copy
- `public/images/`: background and section photos
- `supabase/schema.sql`: the `shipments` table definition
