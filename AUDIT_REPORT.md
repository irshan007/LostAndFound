# Campus Lost & Found — Audit Report

**Audit date:** 2026-11-30  
**Auditor:** Cursor agent (Composer) taking over Antigravity work  
**Objective:** Make the MERN Lost & Found app stable, secure, polished, and testable without Cloudinary, MySQL runtime, paid extras, or a Super Admin UI.

---

## Executive summary

The MongoDB migration and MongoDB binary image pipeline were largely already implemented. This audit verified Atlas connectivity to database `lostandfound`, fixed security gaps (JWT fallback, CORS, credential disclosure, rate limiting), repaired broken admin user-management flows, corrected claimed-status UI, added viewport/mobile hardening, and validated behaviour with **15/15 API tests** and **13/13 Playwright E2E tests**. Production frontend build succeeds. Seed Unsplash URLs remain as legacy external references for pre-existing items; new uploads persist in MongoDB and survive reload/restart.

**Overall readiness:** Local development-ready. Production-ready after rotating historically committed secrets and setting `NODE_ENV=production` with a strong `JWT_SECRET`.

---

## Current architecture

| Layer | Status |
|-------|--------|
| React 19 + Vite 8 + Tailwind 4 | Working — Student `/feed`, Admin `/admin/dashboard` |
| Express 4 ESM API on `:5000` | Working |
| MongoDB Atlas `lostandfound` | Connected and verified |
| JWT + bcryptjs | Working; secret now required from env |
| Multer + Sharp → `itemimages` | Working and tested |
| Roles | `student`, `dept_head`, legacy `super_admin` (maps to Admin portal; no Super Admin UI) |

Cloudinary: **not present**. MySQL: **not a runtime dependency** (optional offline migrator only).

---

## Phase checklist

- [x] Phase 1: Repository inspection & baseline
- [x] Phase 2: Issue classification
- [x] Phase 3: P0 critical fixes
- [x] Phase 4: Functional fixes
- [x] Phase 5: Image storage verification
- [x] Phase 6: UI / notifications / responsive
- [x] Phase 7: Code quality / performance
- [x] Phase 8: Automated tests
- [x] Phase 9: Regression retest
- [x] Phase 10: Final report

---

## Database verification results

| Check | Result | Evidence |
|-------|--------|----------|
| Active DB name | `lostandfound` | Direct Mongoose connection log + `db.databaseName` |
| Connectivity | Working | Health `mongoConnected: true` |
| Collections | `departments`, `users`, `items`, `itemimages` | Listed via driver |
| Counts (live) | departments **8**, users **5**, items **6**, itemimages **0** (before tests; test images cleaned up) | Count queries |
| Password hashing | bcrypt (`$2…`) | Sample user check |
| Password in API | Not returned | Items + auth serializers |
| Seed safety | Skips demo users/items when `NODE_ENV=production` unless `SEED_DEMO_DATA=true` | `server/db/init.js` |
| Data preservation | No wipe/reseed performed during audit | Confirmed |

---

## Image storage verification results

| Requirement | Status |
|-------------|--------|
| Atlas-only cloud dependency | Met |
| Cloudinary removed | Met (no dependency/config) |
| Multer receive | Met |
| Sharp optimize → WebP ≤1200px ~100–200KB target | Met (`imageOptimizer.js`) |
| Binary collection + `imageId` refs (not Base64 in items) | Met |
| JPEG/PNG/WebP + content validation | Met |
| 5 MB upload limit | Met |
| Listing responses exclude binary | Met |
| Retrieval endpoint | `GET /api/images/:id` — tested 200 WebP |
| Orphan cleanup on item delete | Tested — image 404 after delete |
| Persistence across reload/restart | Met (MongoDB) |
| Seed items | Still use Unsplash `imageUrl` (legacy); new uploads use `imageId` |

**API proof:** uploaded PNG → stored WebP 630B → served → deleted with item → 404.

---

## Issue tracker (classified)

| ID | Sev | Description | Status |
|----|-----|-------------|--------|
| I001 | P0 | Hardcoded JWT secret fallback | **Fixed & tested** |
| I002 | P0 | Historical `server/.env` in git history (JWT + DB passwords) | **Identified** — rotation recommended; history not rewritten |
| I003 | P1 | Admin “Department Heads” create/delete broken for `dept_head` | **Fixed & tested** (role-aware UI + API) |
| I004 | P1 | Cards/modal ignored `claimed` status | **Fixed & tested** |
| I005 | P1 | README still MySQL | **Fixed** |
| I006 | P1 | package.json MySQL metadata | **Fixed** |
| I007 | P1 | Unused `dummyData.js` with plaintext passwords | **Fixed** (removed) |
| I008 | P1 | CORS allowed any origin | **Fixed** (strict in production) |
| I009 | P1 | Login distinguished user-not-found vs bad password | **Fixed & tested** |
| I010 | P2 | No login rate limiting | **Fixed** (in-memory limiter) |
| I011 | P2 | Weak new-password policy (min 3) | **Fixed** (min 6; demo seed passwords unchanged) |
| I012 | P2 | Object URL leak on image preview | **Fixed** |
| I013 | P2 | Login loading state | **Fixed** |
| I014 | P2 | `migrateMysqlToMongo` required missing `mysql2` | **Fixed** (clear optional install message) |
| I015 | P2 | Legacy `super_admin` in seed | **Preserved intentionally** — uses Admin portal |
| I016 | P2 | Atlas `0.0.0.0/0` | **Reported** — preserve for now |
| I017 | P2 | Health without Mongo check | **Fixed & tested** |
| I018 | P1 | Student feed showed claimed as available | **Fixed** (status badges + Available/Claimed/All filter) |
| I019 | P3 | Duplicate auth re-exports | Identified — harmless thin wrappers |
| I020 | P3 | Nonstandard `h-4.5` classes | Identified — low impact |
| I022 | P1 | Seed Unsplash URLs not Mongo binaries | **Identified** — legacy preserved; new path is Mongo |
| I023 | P2 | Confirm dialogs Escape / scroll lock | **Fixed** |
| I025 | P0 | Missing `viewport` meta | **Fixed** |
| I026 | P2 | Authenticated users could re-open login | **Fixed** (redirect) |
| I027 | P2 | Demo credentials visible in production builds | **Fixed** (`import.meta.env.DEV` only) |
| I028 | P3 | Long ObjectIds break table layout | **Fixed** (truncated + title) |
| I029 | P2 | Server crash on EADDRINUSE unhandled | **Fixed** |
| I030 | P2 | No graceful shutdown | **Fixed** |
| I031 | P1 | Dept head inventory showed all campus items | **Fixed** (department-scoped UI) |

---

## Root causes & fixes (high level)

1. **JWT fallback** — previous agent left a hardcoded secret. Removed; fail closed when missing (hard exit in production).
2. **Staff management** — Super Admin UI removed but Department Head screens still called create/delete as if elevated. Gated by `rawRole === 'super_admin'`; dept heads now manage students in their department.
3. **Status UX** — frontend always rendered “Ready for pickup”. Added `badge-claimed`, status-aware cards/modal, and feed status filter defaulting to Available.
4. **Mobile** — `viewport` meta was missing from `index.html`.
5. **Docs/deps drift** — MySQL wording remained after Mongo migration.

---

## Files created / modified / removed

### Created
- `AUDIT_REPORT.md` (this file)
- `README.md` (root)
- `server/middleware/rateLimitMiddleware.js`
- `server/db/_e2e_api_test.js`
- `Frontend/e2e/smoke.mjs`
- `.gitignore` updates for secrets/artifacts

### Modified (selected)
- `server/server.js` — CORS, health, JWT guard, listen error, graceful shutdown
- `server/middleware/authMiddleware.js` — no secret fallback
- `server/controllers/authController.js` — unified errors, JWT required
- `server/controllers/adminController.js` — password min length 6
- `server/controllers/itemController.js` — strict ObjectId
- `server/routes/authRoutes.js`, `imageRoutes.js`
- `server/package.json`, `server/README.md`, `server/.env.example`
- `server/db/migrateMysqlToMongo.js` — optional mysql2
- `Frontend/index.html` — viewport
- `Frontend/src/pages/*`, `components/*`, `context/AuthContext.jsx`, `index.css`
- `Frontend/package.json` — `test:e2e`, playwright dep

### Removed
- `Frontend/src/data/dummyData.js`

### Intentionally not restored
- `SuperAdminDashboard.jsx`, `Navbar.jsx`

---

## Security audit results

| Topic | Finding |
|-------|---------|
| JWT | Env-required; expired tokens → 401 |
| AuthZ | Students 403 on mutations; dept isolation on status/delete tested |
| Password hashes | `select: false` + serializers |
| Login enumeration | Unified “Invalid credentials.” |
| Rate limit | 20 attempts / 15 min per IP+identifier |
| CORS | Strict when `NODE_ENV=production` |
| Upload safety | MIME + Sharp content validation + size/dimension limits |
| npm audit (server prod) | **0 vulnerabilities** |
| `.env` gitignore | Present; current `.env` untracked |
| Git history | `server/.env` appears in commits `0bcdc16`, `d3a8a94` with JWT + DB passwords → **rotate JWT_SECRET and any reused DB passwords** |
| Atlas `0.0.0.0/0` | Works; for production restrict to app egress IPs |
| Demo accounts | Seed only outside production; login demo chips DEV-only |

**Do not rewrite git history or rotate credentials without explicit approval.**

---

## Student portal testing

| Scenario | Result |
|----------|--------|
| Login / logout | Pass (E2E) |
| Session restore | Pass (ProtectedRoute + `/auth/me`) |
| Feed browse | Pass |
| Search | Pass (AirPods → 1 card) |
| Pickup filters | Present |
| Status filters | Pass (Available default) |
| Item modal + Escape | Pass |
| Empty/error/loading | Present in UI |
| Blocked from admin | Pass → redirected to `/feed` |
| Mobile 320/375 | Pass — no horizontal overflow |

---

## Admin portal testing

| Scenario | Result |
|----------|--------|
| Dept head login | Pass |
| Inventory scoped to department | Pass (CSE → 2 items) |
| Stats | Pass |
| Mark Claimed / Reactivate | Pass (API) |
| Delete + image cleanup | Pass (API) |
| Image upload permanent Mongo storage | Pass (API) |
| Dept isolation | Pass (Library item → 403) |
| Student create (dept head) | Wired; short password rejected |
| Dept head create/delete (elevated `super` only) | Role-gated |
| Confirm dialogs Escape | Pass (code + body scroll lock) |
| Mobile sidebar / overflow | Pass |

---

## Responsive testing

| Width | Result |
|-------|--------|
| 320 | Pass (E2E overflow check) |
| 375 | Pass |
| 1280 | Pass (default) |
| Others (425–1920) | Layout uses fluid Tailwind grids; spot-checked via mobile/desktop screenshots |
| Browser zoom 125–200% | Not fully automated — viewport meta + fluid CSS mitigate; **manual spot-check recommended** |

Screenshots (local): `Frontend/e2e/screenshots/` (gitignored).

---

## Build and linting

| Check | Result |
|-------|--------|
| `Frontend` `npm run build` | **Pass** (~319 KB JS / 52 KB CSS gzipped ~97/9 KB) |
| `Frontend` `npm run lint` | Exit 0; remaining warnings are Fast Refresh export style / intentional data-fetch effects |
| Backend start | Pass |
| Server `npm audit --omit=dev` | 0 vulnerabilities |

---

## Performance notes

- Image binaries excluded from list payloads.
- Sharp compresses uploads; SHA-256 dedup reduces duplicates.
- Client-side filtering after single items fetch is acceptable at current scale (~6–100s items).
- Login rate limiter is in-memory (single process).
- Avoided premature Redis/pagination complexity.

---

## Testing commands

```bash
# API (backend must be running)
cd server && npm run test:api

# Browser E2E (frontend + backend running)
cd Frontend && npm run test:e2e
```

---

## Remaining issues

| Item | Status |
|------|--------|
| Rotate JWT / historical DB secrets | **Blocked** — needs user approval |
| Restrict Atlas Network Access | Recommended for production; keep `0.0.0.0/0` for now per instructions |
| Migrate seed Unsplash images into `itemimages` | Optional; not done to avoid mutating real listings |
| Playwright zoom 125–200% suite | Manual follow-up |
| Duplicate thin auth re-export files | Cosmetic |

---

## Manual configuration requirements

1. Ensure `server/.env` has real `MONGODB_URI` (db `lostandfound`) and strong `JWT_SECRET`.
2. For production: `NODE_ENV=production`, set `CLIENT_URL` to the real frontend origin.
3. Optionally rotate secrets that appeared in git history.
4. Frontend: `VITE_API_URL` if API is not `http://localhost:5000/api`.

---

## Deployment readiness assessment

| Area | Ready? |
|------|--------|
| MERN stack completeness | Yes |
| Mongo image storage | Yes for new uploads |
| AuthN/AuthZ | Yes (with noted secret rotation) |
| Student + Admin portals | Yes |
| Super Admin UI | Correctly absent |
| Docs | Updated |
| Automated regression | Yes (`test:api`, `test:e2e`) |
| Production secrets hygiene | Partial — rotate historical secrets first |

**Verdict:** Safe for continued college demo / local development. Before public production, rotate exposed historical secrets and tighten Atlas IP access.
