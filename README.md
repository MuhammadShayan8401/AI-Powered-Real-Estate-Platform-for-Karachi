# آشیانہ (Aashiana) — Karachi Property Valuation & Location Intelligence

Next.js (App Router) + React + TypeScript frontend and a FastAPI + PostgreSQL backend (Phase 1 of the FYP blueprint).

## Two ways to run

**A. Full stack (backend connected)**
```bash
docker compose up --build                  # PostgreSQL + API on http://localhost:8000 (docs at /docs)
cp .env.example .env.local                 # set NEXT_PUBLIC_API_URL=http://localhost:8000
npm install && npm run dev                 # frontend on http://localhost:3000
```
Without Docker: `cd backend && python -m venv .venv && . .venv/bin/activate && pip install -r requirements.txt && uvicorn app.main:app --reload` (SQLite unless `DATABASE_URL` points to PostgreSQL). Tests: `pytest -q` (set `TEST_DATABASE_URL` to also test on PostgreSQL).

**Quick demo of the whole flow:** with the API running, `pip install httpx && python scripts/demo_walkthrough.py --lockout` runs sign-up, posting, admin approval, search, favourites, history, refresh tokens and rate limiting (28 checks). A 5-minute browser script is in `docs/DEMO.md`.

**Frontend ↔ backend integration tests (need Node 22+):** with the API running, `npm run test:integration` renders the real sign-up, login, admin login, search, property page, save, draft, My Properties and moderation components against it (map widgets are stubbed).

**B. Browser-only demo:** leave `NEXT_PUBLIC_API_URL` empty; the app runs on sample data in localStorage as before.

**Staging:** deploy `render.yaml` on Render (API + PostgreSQL), import the repo on Vercel with `NEXT_PUBLIC_API_URL` = the Render URL, and set the API's `CORS_ORIGINS` to the Vercel URL. See `docs/PHASE1.md`. Change `ADMIN_PASSWORD`/`SELLER_PASSWORD` on any public deployment.

---
(Sections below describe the original frontend demo; "localStorage" / "no backend" applies to mode B only.)

A Next.js (App Router) + React + TypeScript frontend. It runs entirely on **sample data**; no backend or AI model is connected.

## Run it on Windows with VS Code

1. Install **Node.js 20 or newer** from https://nodejs.org (choose the LTS version). Restart VS Code afterwards.
2. Extract the ZIP, then in VS Code choose **File → Open Folder…** and pick the extracted `aashiana` folder.
3. Open the terminal: **Terminal → New Terminal**.
4. Install the packages (first time only, needs internet):
   ```bash
   npm install
   ```
5. Start the development server:
   ```bash
   npm run dev
   ```
6. Open **http://localhost:3000** in your browser. Stop the server with `Ctrl + C`.

Production build (also checks TypeScript): `npm run build`, then `npm run start`.

## Demo accounts for the presentation

| Account | Where to sign in | Email | Password |
|---|---|---|---|
| **Seller** (a normal user who can post ads) | Login page (`/login`) | `seller@aashiana.demo` | `Seller@123` |
| **Admin** (listing moderation) | Admin sign-in page (`/admin/login`) | `admin@aashiana.demo` | `Admin@123` |

**Presentation walkthrough**
1. Log in on `/login` as the Seller, open **Post an Ad** (or Dashboard → My Properties), create a listing (save a draft, preview, submit). It appears as *Pending Approval*.
2. In another tab open `/admin` (it redirects to `/admin/login`) and sign in as the Admin. Go to **Listings → Seller submissions**, then Review → **Approve** or **Reject** (a reason is required).
3. Back as the Seller, My Properties shows the result. An approved listing now appears in AI Smart Search, Filter Search, browsing and its own detail page.

Notes
- The Seller and Admin must use the **same browser** (listings live in that browser's localStorage). The two sessions are independent: the Seller session is the normal user record, the Admin session is a separate signed record kept in `sessionStorage` (it ends when the tab closes).
- There is no link to the Admin area in the navbar or footer; open `/admin` directly. Opening it without an admin session redirects to `/admin/login`.
- Any other email and password (8+ characters) works as a regular demo user on `/login` and `/signup`. The two reserved addresses above cannot be registered, the Admin credentials do not work on the normal login page, and the Seller or normal-user credentials never work on the admin page.
- Passwords are checked against salted SHA-256 hashes in `src/lib/demoAccounts.ts`; no password is stored in localStorage or sessionStorage. **This is a frontend-only demonstration, not production-grade security.** Anyone can read the bundled code, so a real backend must replace it.

## What this demo does

- **Public browsing (no login):** homepage, property search, property detail pages, price check, location score, area comparison, forecast tool, investment calculator, development page and the floating chat assistant.
- **Login required (demo):** saving a property, contacting a seller, posting an ad, My Properties, the dashboard, saved properties and account settings. If a visitor starts one of these, they are sent to Login and returned to the same place afterwards, and a pending save or contact action is completed.
- **One account type.** Signup has no Buyer/Seller/Investor choice. Any logged-in user can browse, save, use the tools and post ads. Old demo accounts stored with a legacy role keep working (treated as a normal user). Admin access is separate (see Demo accounts).

### AI Smart Search and Filter Search
Both modes (homepage and `/search`) use the same property data, result cards, sorting and saved-property logic.
- **AI Smart Search** uses a rule-based sentence parser (`src/lib/smartSearch.ts`). It is not a connected AI model. It understands area names and aliases, property type, buy/rent, price in crore / lakh / PKR (under, above, between), bedrooms, and minimum size in sq ft / sq yd. Anything ambiguous or missing (for example "around 3 crore", marla sizes, two areas at once) is left unrestricted and explained in the "Search understood" panel. `interpretQuery` is the single place to plug in a real AI service later.
- **Filter Search** is the original set of advanced filters. The two modes share one filter state, so switching keeps your search.
- URL parameters: `/search?view=smart&q=...` or `/search?view=filter&area=...&type=...&mode=Buy|Rent&min=...&max=...`.

### Post an Ad and moderation (local simulation)
1. Any logged-in user opens **Post an Ad**, fills in the form (images are resized in the browser and kept in localStorage; nothing is uploaded), previews and submits.
2. The listing becomes **Pending Approval** and appears in **Dashboard → My Properties** (statuses: Draft, Pending Approval, Approved, Rejected, Sold, Rented).
3. The demo administrator (`/admin/login` → Admin Panel → Listings → Seller submissions) approves or rejects (reason required) or removes it.
4. Approved listings appear in search, browsing, detail pages and Saved. Pending, rejected, draft, sold, rented and deleted listings never appear publicly. Editing an approved listing sends it back to review.

**Important:** all of this lives in one browser's `localStorage`. It is a frontend simulation, not a multi-user system: other users and devices cannot see your listings, and an admin must use the same browser (or copy its storage). Login, roles and the route guards are demonstration checks only and are **not real security**; a backend must enforce authorisation later.

### Area forecast on property pages
Every property detail page shows "Area Outlook & Future Forecast" for that property's own area (no area picker), using the same sample data and growth maths as the Forecast tool. It is clearly labelled illustrative, lists no invented projects, and shows an "unavailable" state if an area has no data. The Forecast tool page (`/forecast`) still exists but is no longer in the navbar.

### Chat assistant
A floating chat button (bottom-right) replaces the Assistant page. It reuses the same scripted demo replies; it is not connected to a real AI.

## Pages (all 13)

| # | Page | Route |
|---|------|-------|
| 1 | Home / Landing | `/` |
| 2 | AI Smart Property Search | `/search` (+ `/property/[id]` detail) |
| 3 | AI Listing Price Check | `/price-check` |
| 4 | AI Location Score | `/location-score` |
| 5 | AI Area Comparison | `/area-comparison` |
| 6 | Property Price Prediction | `/forecast` (also shown per property) |
| 7 | AI Investment Analysis | `/investment` |
| 8 | AI Real Estate Chat Assistant | floating chat button on every public page |
| 9 | AI Future Development Predictor | `/development` |
| 10 | User Dashboard | `/dashboard` |
| 11 | Saved Properties | `/saved-properties` (+ `/post-property`) |
| 12 | Login / Signup / Forgot password | `/login`, `/signup`, `/forgot-password` |
| 13 | Admin Panel | `/admin` (sign in at `/admin/login`) |

## Project structure

```
public/images/           property and skyline photographs (local files)
public/assets/logos/     cleaned logo SVGs + original/ (the files exactly as supplied)
src/app/                 routes (App Router), root layout, globals.css, icon.png + apple-icon.png (favicons)
src/components/          brand, layout, navigation, ui, forms, cards, charts
src/features/            one folder per page: the interactive views and their logic
src/data/                sample areas, listings, development framework, admin records
src/lib/                 valuation, forecast, investment, assistant, formatting, storage
src/hooks/               localStorage, saved properties, history, reveal, count-up
src/types/               shared TypeScript types
src/styles/              tokens.css (colours, radii, shadows), base, layout, components
```

## Branding

- **Navbar:** the original icon PNG plus the brand name as live Urdu text (آشیانہ), built in `src/components/brand/Logo.tsx` (`BrandLockup`).
- **Login, Sign up, Admin sidebar:** the full Urdu wordmark (`Wordmark`).
- **Footer:** the original icon PNG on a compact cream plate (`IconMark`).
- **Favicon:** `src/app/icon.png` and `src/app/apple-icon.png`, made from the original icon (trimmed to the artwork and padded square; no recolouring). Next.js links them automatically.
- The interface is English; the brand name always appears in Urdu.

Logo files (`public/assets/logos/`):
- `aashiana-icon.png` — your original icon PNG, unchanged. It has large transparent margins, so `IconMark` shows only the visible artwork with a CSS crop window.
- `aashiana-wordmark-clean.png` — display copy of your wordmark PNG. The original has a checkerboard baked into the pixels (it is not transparent), so the checkerboard was removed and the margins trimmed. Swap in a truly transparent wordmark by replacing this file and updating the size constants in `Logo.tsx`.
- `original/` — both PNGs exactly as supplied.

## What is real and what is sample

- **Sample data:** every price, rent, growth rate and location score in `src/data/` is illustrative and labelled as such on screen.
- **Rule-based demos:** the price check (`src/lib/valuation.ts`), forecast (`forecast.ts`) and assistant (`assistant.ts`) are simple transparent rules, not trained models.
- **Browser storage:** saved properties, history, the demo account and chat history live in `localStorage`.
- **Photographs** were supplied by the project owner. Confirm you have permission to use each one before any public release.

## Still needs a backend / API

- Real login, registration, password reset and sessions (the forms only validate and store a demo profile; passwords are never stored).
- Property listings database, search API, and image uploads.
- Trained valuation model and verdict API (replace `estimateValue`).
- Price forecasting model (Prophet/ARIMA) and historical price data (replace `projectValue`).
- Location-score data from verified sources (OpenStreetMap/PostGIS etc.).
- Language-model assistant (replace `askAssistant`).
- Verified development-project records with sources (`src/data/development.ts` is intentionally empty).
- Admin user and listing management, reports and data-quality metrics.

## Interaction effects

The 20 micro-interactions (tilt, toasts, gooey menu, checkbox draw and so on) and where each is used: see [docs/MOTION.md](docs/MOTION.md).
