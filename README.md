# Araya Villa — website and owner PMS

Next.js frontend, Express API, MongoDB. Includes 28 supplied WebP photographs (large PNG originals excluded to keep deployment lightweight). Public site and owner dashboard are independent Next.js applications.

## Local setup (Node 22+)
1. Run `npm install` from this directory.
2. Copy `backend/.env.example` to `backend/.env`, `website/.env.local.example` to `website/.env.local`, and `admin/.env.local.example` to `admin/.env.local`.
3. Set MongoDB URI to a MongoDB Atlas cluster or local replica set. Transactions require a replica set; standalone MongoDB will not work for booking writes. Set a unique owner password of at least 16 characters and the real WhatsApp number in international digits without +. Configure Cloudinary credentials for uploads.
4. Run `npm run dev`. Open http://localhost:3000 and http://localhost:3001. API health: http://localhost:4000/health.
5. Run `npm test` for date unit tests and `npm run build` for frontend build.

## Booking workflow
The server validates the enquiry, atomically inserts unique per-night locks and a booking document, then returns a prefilled WhatsApp URL. Guests must press Send in WhatsApp. Holds expire after 30 minutes, even if the TTL cleanup is delayed. Owner can confirm before expiry or cancel and release dates. Checkout is exclusive. Manual reservations and blocks are supported; enter a contact number for manual blocks. Public availability contains dates only. No payment gateway or WhatsApp Business API is used.

## Admin
Owner login, booking management, unavailable-date list, staff records (role, contact, salary, status), maintenance records (assignment, deadline, cost, status), billing records (amount, paid, status, downloadable basic invoice PDF), content editing, gallery reordering and Cloudinary uploads. Removing a gallery image removes its reference, not the remote asset. This version has one owner account, not individual staff logins, payroll/attendance automation, tax accounting, or a full admin month-grid calendar. Billing is manual and not a certified tax invoice. Dashboard counts are limited to the most recent 1,000 bookings.

## Deployment
Create two Vercel projects from the same repository, with root directories `website` and `admin`, respectively. Use the Next.js preset and default build command. Set NEXT_PUBLIC_API_URL on both to the backend HTTPS URL. Set NEXT_PUBLIC_WEBSITE_URL on admin to the public website HTTPS URL. Create a Render web service with root directory `backend`, build command `npm install`, start command `npm start`. Set all backend environment variables in Render, including WEB_ORIGIN and ADMIN_ORIGIN to the exact respective HTTPS origins (no trailing slash), NODE_ENV=production. Use same-site custom domains (e.g. arayavilla.com, admin.arayavilla.com, api.arayavilla.com); unrelated hosting domains may block session cookies. The API restricts admin mutations to the admin origin and requires owner authentication. Both apps retain local photo copies for CMS preview compatibility. Configure backups, monitoring and review proxy settings, privacy and tax requirements before launch. Never commit .env files. Verify property details with owner.

The current frontend origins are `https://admin-araya-villa.vercel.app` and `https://araya-villa-website.vercel.app`; both are in the API CORS allowlist. Keep `NEXT_PUBLIC_API_URL` on both Vercel projects set to `https://araya-villa.onrender.com`, and set Render `ADMIN_ORIGIN` / `WEB_ORIGIN` to those exact origins. The admin app proxies API requests through its own origin so its session cookie remains first-party. Comma-separated additional exact origins are supported; wildcard origins are not.

## Verification
API syntax checked and two date unit tests passed. Dependencies were not installed in the creation environment; Next.js build, browser tests, MongoDB transactions, WhatsApp delivery and Cloudinary uploads are not verified. Treat as an implementation starter requiring integration testing before production.
