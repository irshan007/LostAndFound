# Campus Lost & Found — Backend REST API

Node.js + Express REST API backed by MongoDB & Mongoose for the Campus Lost & Found system. Features JWT authentication, role-based access control, Multer uploads, Sharp image optimization, and binary image storage in MongoDB.

---

## Tech Stack

- **Runtime & Framework**: Node.js (ES Modules) & Express.js
- **Database & ODM**: MongoDB Atlas / local MongoDB via Mongoose (`MONGODB_URI`)
- **Auth**: `bcryptjs` password hashing & `jsonwebtoken` (JWT)
- **Uploads**: `multer` (memory) + `sharp` (WebP compression) → MongoDB `itemimages`
- **CORS**: Configured via `CLIENT_URL` (strict in production)
- **Environment**: `dotenv`

---

## Getting Started

### 1. Environment Configuration

```bash
cp .env.example .env
```

Required `.env` values:

```env
PORT=5000
NODE_ENV=development

# Prefer MongoDB Atlas; local fallback works for offline development
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/lostandfound?retryWrites=true&w=majority

JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=24h

CLIENT_URL=http://localhost:5173
```

`JWT_SECRET` is required. The server refuses to start in production without it.

### 2. Install & Run

```bash
npm install
npm start
# or hot-reload:
npm run dev
```

Server boots on **http://localhost:5000**.

### 3. Database Utilities

```bash
# Ensure indexes / seed empty collections (skips demo users in production)
npm run init-db

# Destructive wipe — requires --confirm
npm run clear-db -- --confirm

# Idempotent sample data insert (does not overwrite existing records)
npm run seed-db

# Optional one-time MySQL → Mongo migration (requires mysql2 installed separately)
npm run migrate-db
```

Demo accounts (development seed only, password `123`):

| Username | Role |
|----------|------|
| `student` | student |
| `cse_head` / `library_head` / `mech_head` | dept_head |
| `super` | super_admin (uses Admin portal; no separate Super Admin UI) |

---

## API Reference

### Health
- `GET /api/health` — API status + Mongo connectivity flag

### Authentication (`/api/auth`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Public (rate-limited) | Returns JWT + user profile |
| `GET` | `/api/auth/me` | Protected | Current user profile |

### Items (`/api/items`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/items` | Public | List/filter items (`department`, `status`, `search`, `category`) |
| `GET` | `/api/items/:id` | Public | Item detail |
| `POST` | `/api/items` | `dept_head`, `super_admin` | Create item (JSON or multipart with `image`) |
| `PUT` | `/api/items/:id/status` | `dept_head`, `super_admin` | Toggle `active` / `claimed` |
| `DELETE` | `/api/items/:id` | `dept_head`, `super_admin` | Delete item (+ orphan image cleanup) |

Department heads may only mutate items in their own department.

### Images (`/api/images`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/images/:id` | Public | Stream optimized WebP binary from MongoDB |

### Admin (`/api/admin`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/admin/users` | `super_admin`, `dept_head` | Create user (`dept_head` may only create `student`) |
| `GET` | `/api/admin/users` | `super_admin`, `dept_head` | List users (no password hashes) |
| `DELETE` | `/api/admin/users/:id` | `super_admin` | Delete a user |
| `GET` | `/api/admin/departments` | Public | Department name list |

---

## Image Storage Notes

- Uploads are validated as real JPEG/PNG/WebP, resized ≤ 1200px, and compressed to WebP (~100–200 KB target).
- Binary data lives in the `itemimages` collection; items store `imageId` references (not Base64).
- Identical images are deduplicated by SHA-256.
- Deleting an item removes its image only when no other item references it.
