# HT Electrical ordering platform

Production-oriented Next.js foundation for HT Electrical & Multi Center.

## Implemented storefront

- Multi-page responsive e-commerce storefront
- Home, catalogue, category, product-detail, cart and checkout routes
- Category navigation and search
- Cart with quantity management
- Customer checkout without a payment gateway
- Locally persisted order with a generated order ID
- Prefilled WhatsApp handoff
- Login-protected Material UI owner workspace
- Signed, HTTP-only, same-site admin session cookie
- Product creation and editing in the prototype data store
- Website product changes reflected from browser storage
- Order list in the owner workspace
- Initial Supabase database migration
- Supplied logo and historical source posters preserved in `public/brand`

## Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000` for the shop and `http://localhost:3000/admin` for the owner workspace. Unauthenticated admin requests are redirected to `/admin/login`.

Copy `.env.example` to `.env.local` and set unique production values for `ADMIN_EMAIL`, `ADMIN_PASSWORD` and `ADMIN_SESSION_SECRET`. The session secret should be at least 32 random characters. If these values are missing in production, login is disabled instead of falling back to development credentials.

## Current data mode

The current version uses seeded products and browser storage so the full customer and owner workflow can be reviewed immediately. Admin authentication is enforced server-side. The next milestone connects product and order persistence to Supabase PostgreSQL and Storage so data is shared across devices.

## Supplied source material

- `public/brand/logo.png`: current supplied logo
- `public/brand/product-range-poster-01.png`: supplied product-range artwork
- `public/brand/negombo-poster-01.png`: historical Negombo artwork
- `public/brand/negombo-poster-02.png`: historical Negombo artwork

The historical posters contain the old Negombo address. They are retained as sources and are not presented as the current showroom location.
