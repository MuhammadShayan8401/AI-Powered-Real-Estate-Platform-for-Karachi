# 5-minute demo script (backend mode)

Setup: API and frontend running with `NEXT_PUBLIC_API_URL` set. Demo accounts: seller `seller@aashiana.demo` / admin `admin@aashiana.demo` (passwords are whatever you set; defaults are in `backend/.env.example`). Open the admin page in a private window so the two sessions stay separate.

1. **Search (1 min).** Home → Search. Filter by area, bedrooms, bathrooms and size in marla; switch to the Map view; click a pin. Mention: filters run on the server (`GET /api/properties`).
2. **Sign up and post (1.5 min).** Create an account → Post an Ad. Pick an area, click the map to place the exact pin, choose *Marla* as the unit, add a photo, submit. Show the listing as **Pending Approval** in My Properties (it is not in public search).
3. **Moderate (1 min).** Private window → `/admin/login` → Listings → open the pending ad → Approve. Back in the first window the listing is now public. Optionally reject one to show the reason shown to the seller.
4. **Buyer features (1 min).** Open the listing: map pin and nearby facilities (OpenStreetMap), Save it, open Saved. Run a Price Check and show it in Dashboard history (it follows the account).
5. **Security talking points (30 s).** Short-lived tokens with rotating refresh, login lockout after 5 failures, roles checked on the server. Run `python scripts/demo_walkthrough.py --lockout` to show the same flow as 28 automated checks.

Be upfront: valuation, forecast and chat are still the sample/rule-based versions (Phase 2).
