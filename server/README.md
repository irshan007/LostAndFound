# Campus Lost & Found — Backend REST API

Node.js + Express REST API backed by MongoDB & Mongoose for the Campus Lost & Found system. Features JWT authentication, role-based access control (`student`, `dept_head`), Multer uploads, Sharp WebP optimization, and binary image storage in MongoDB.

---

## Tech Stack

- **Runtime & Framework**: Node.js 24 (ES Modules) & Express.js
- **Database & ODM**: MongoDB Atlas / local MongoDB via Mongoose (`MONGODB_URI`)
- **Auth**: `bcryptjs` password hashing & `jsonwebtoken` (JWT)
- **Uploads**: `multer` (memory, 5 MB limit) + `sharp` (WebP compression) → MongoDB `itemimages`
- **CORS**: Configured via `CLIENT_URL` (strict in production)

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
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/lostandfound?retryWrites=true&w=majority
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=24h
CLIENT_URL=http://localhost:5173
```

`JWT_SECRET`, `MONGODB_URI`, and `CLIENT_URL` are required in production; the server exits on startup if any are missing.

### 2. Install & Run

```bash
npm ci
npm start
# or hot-reload in dev:
npm run dev
```

### 3. Database Utilities

```bash
# Ensure indexes and initialize campus departments (non-destructive, no demo users/items)
npm run init-db

# Create a legitimate student or dept_head account interactively (no hardcoded passwords)
npm run create-user -- --username <user> --name "<Full Name>" --email <email> --role <student|dept_head> --department "<Department>"

# Audit demo/legacy records (dry-run by default; pass --confirm to delete)
npm run cleanup-demo
npm run cleanup-demo -- --confirm

# Destructive wipe (blocked in production; requires --confirm)
npm run clear-db -- --confirm
```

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
| `GET` | `/api/items` | Public | List/filter items (`department`, `status`, `search`, `category`, `page`, `limit`) |
| `GET` | `/api/items/:id` | Public | Item detail |
| `POST` | `/api/items` | `dept_head` | Create item in own department (JSON or multipart with `image`) |
| `PUT` | `/api/items/:id/status` | `dept_head` | Toggle `active` / `claimed` (own department only) |
| `DELETE` | `/api/items/:id` | `dept_head` | Delete item + orphan image cleanup (own department only) |

### Images (`/api/images`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/images/:id` | Public | Stream optimized WebP binary from MongoDB |

### Admin (`/api/admin`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/admin/users` | `dept_head` | Create `student` account in own department |
| `GET` | `/api/admin/users` | `dept_head` | List `student` accounts in own department (no password hashes) |
| `DELETE` | `/api/admin/users/:id` | `dept_head` | Delete a `student` account in own department |
| `GET` | `/api/admin/departments` | Public | Department name list |
