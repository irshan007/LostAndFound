# Campus Lost & Found — Backend REST API

A secure Node.js + Express REST API backed by a MySQL database for the Campus Lost & Found system. Features JWT-based role authentication, role-based access control (RBAC), and full CRUD functionality.

---

## 🛠️ Tech Stack & Architecture

- **Runtime & Framework**: Node.js (ES Modules) & Express.js
- **Database**: MySQL (via `mysql2/promise` connection pool)
- **Security & Cryptography**: `bcryptjs` password hashing & `jsonwebtoken` (JWT)
- **Cross-Origin**: `cors` configured for frontend client
- **Environment Management**: `dotenv`

---

## 🚀 Getting Started

### 1. Environment Configuration

Copy `.env.example` to `.env` and verify your credentials:

```bash
cp .env.example .env
```

Default `.env` configuration:
```env
PORT=5000
NODE_ENV=development

# MySQL Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_NAME=lostandfound
DB_USER=root
DB_PASSWORD=root

# JWT Authentication
JWT_SECRET=campus_lost_and_found_jwt_secret_key_2026_super_secure!
JWT_EXPIRES_IN=24h

# Allowed CORS Origins
CLIENT_URL=http://localhost:5173
```

### 2. Database Management Commands

Ensure your MySQL service is running (e.g. MySQL Server, XAMPP, WAMP, or Docker) and use:

```bash
# Provision clean database & tables (no dummy data)
npm run init-db

# Wipe/clear all tables (items, users, departments)
npm run clear-db

# (Optional) Seed sample mock data if ever needed
npm run seed-db
```

### 3. Start the Server

```bash
# Production mode
npm start

# Development mode with hot-reloading (Node 22+)
npm run dev
```

Server will boot on **http://localhost:5000**.

---

## 📡 API Reference

### Health Check
- `GET /api/health`: Returns API and database status.

### Authentication (`/api/auth`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Public | Validates credentials against MySQL, returns signed JWT token and user info |
| `GET` | `/api/auth/me` | Protected | Returns profile for the currently authenticated user |

---

### Items Management (`/api/items`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/items` | Public | Fetch all items with optional filters (`?department=`, `?status=`, `?search=`, `?category=`) |
| `GET` | `/api/items/:id` | Public | Retrieve single item details with custodian info joined |
| `POST` | `/api/items` | `dept_head`, `super_admin` | Create a new lost/found item listing |
| `PUT` | `/api/items/:id/status` | `dept_head`, `super_admin` | Toggle item status between `'active'` and `'claimed'` |
| `DELETE` | `/api/items/:id` | `dept_head`, `super_admin` | Remove an item listing |

---

### Admin Management (`/api/admin`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/admin/users` | `super_admin`, `dept_head` | Provision a new user account with bcrypt password hashing |
| `GET` | `/api/admin/users` | `super_admin`, `dept_head` | List users (excluding password hashes) with optional `?role=` filter |
| `DELETE` | `/api/admin/users/:id` | `super_admin` | Delete a department head or user |
| `GET` | `/api/admin/departments` | Public | List all registered campus departments |

#### Role Hierarchy:
- **Super Admins (`super_admin`)**: Can provision `dept_head` or `student` accounts.
- **Department Heads (`dept_head`)**: Can provision `student` accounts in their department.
- **Students (`student`)**: Read-only directory access; blocked from mutation endpoints (`403 Forbidden`).
