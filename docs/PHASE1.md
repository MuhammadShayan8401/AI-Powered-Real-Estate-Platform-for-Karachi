# Phase 1 status (blueprint: 1 Nov – 14 Jan)

| Deliverable | Where | How it was checked |
|---|---|---|
| Next.js frontend | `src/` (13 pages, responsive) | `tsc --noEmit`, `next build` in demo and backend mode, SSR smoke test of every route |
| FastAPI REST APIs | `backend/app/` (OpenAPI at `/docs`), incl. `/api/areas` and `/api/uploads` | 38 pytest API tests, `scripts/demo_walkthrough.py` (28 live checks) and 9 frontend-to-backend integration tests (`npm run test:integration`) |
| PostgreSQL engine | `backend/app/models.py`, `backend/db/schema.sql`, pooled async engine | Tests pass on SQLite and PostgreSQL 16 |
| User JWT auth | `routers/auth.py`, `security.py` (bcrypt, HS256, role re-checked in DB on every request) | register/login/me, wrong password, disabled account, user-vs-admin login tests |
| Property CRUD | `routers/properties.py` | create/edit/submit/close/delete lifecycle + ownership tests |
| Multi-filter search | `GET /api/properties` (keywords, areas, type, mode, price, beds, baths, size with unit conversion, parking, furnished, radius, sort, paging) | filter, sort, paging, radius, LIKE-escaping tests |
| OpenStreetMap maps | `components/map/PropertyMap.tsx`, `features/property/NearbyMap.tsx`, `routers/geo.py` | Overpass parsing/cache/outage tests (mocked); live tiles not exercised in the sandbox |
| User & admin portal | favourites, profile, My Properties, admin stats/users/moderation | favourites + admin tests |
| Staging build | `Dockerfile`, `docker-compose.yml`, `render.yaml`, `.github/workflows/ci.yml` | configs written; NOT deployed (needs your Render/Vercel accounts) |

## ERD
```mermaid
erDiagram
  users ||--o{ properties : owns
  users ||--o{ favorites : saves
  locations ||--o{ properties : "located in"
  properties ||--o{ property_images : has
  properties ||--o{ favorites : "saved as"
```

## Security notes (for the audit report)
- Access JWT lives 15 minutes; refresh tokens are opaque, stored only as SHA-256 hashes, rotate on every use, and a replayed old token revokes all of that user's sessions. Users stay signed in 7 days, admins 8 hours; logout revokes server-side.
- Login: 5 failures per IP+email and 30 per IP per 15 minutes return HTTP 429 with `Retry-After`; sign-ups are limited to 10 per IP per hour. Admin and user logins are separate endpoints with identical error messages.
- Roles are re-read from the database on every request, so suspending a user takes effect immediately.
- Uploads: JPEG/PNG/WebP only, content sniffed from the file header, max 3 MB, random file names, reference-counted deletion.
- CORS is limited to `CORS_ORIGINS` (plus `*.vercel.app` previews outside production). The app refuses to start in production with the default `JWT_SECRET`.

## API contract (matches the handoff guide)
Sample listings keep numeric ids; seller listings use `u-<n>`. Roles are `User`/`Admin`. History is `GET/POST/DELETE /api/history` (kinds: Price check, Investment, Forecast; latest 50 per user). `GET /api/development` returns only admin-verified items with a public https source and is empty today by design. The database table is `locations` (the guide's `areas`) with `area_scores`, plus `price_checks` and `development_items`.

## Known limits
- The post-ad form has a map picker (click or drag) for exact pins; without one the API uses the area centre with a small offset.
- Photos are stored as files under `UPLOAD_DIR` (header-checked JPEG/PNG/WebP, max 3 MB, reference-counted cleanup) and served at `/uploads/...`. Render's free plan has no persistent disk, so uploads are lost on redeploy: add a disk or swap `backend/app/storage.py` for S3.
- Area profiles (rate, rent, growth, location scores) are served from the database (`GET /api/areas`), seeded from the same ILLUSTRATIVE sample figures as `src/data/areas.ts`. The frontend still reads its static copy; those modules are replaced by API calls in Phase 2 (valuation, forecast), as the handoff guide says.
- Plain latitude/longitude with bounding-box + haversine; PostGIS (`ST_DWithin`) arrives with Sprint 7.
- Tokens are kept in browser storage (fine for the FYP; httpOnly cookies are the hardened option). Rate limiting is in-memory (per API instance): use Redis if you run several instances.
- "Forgot password" and "Contact seller" are demo-only; AI Smart Search is still the rule-based parser (Sprint 9).
