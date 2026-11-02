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

### 2. Database Migration & Seeding

Ensure your MySQL service is running (e.g. MySQL Server, XAMPP, WAMP, or Docker) and execute:

```bash
npm run init-db
```

This automatically:
1. Creates the `lostandfound` database if it doesn't already exist.
2. Provisions the `departments` table (with 8 campus departments).
3. Provisions the `users` table (with demo accounts for `super_admin`, `dept_head`, and `student`).
4. Provisions the `items` table (with initial lost & found listings).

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

#### Sample Login Request:
```json
{
  "username": "cse_head",
  "password": "123"
}
```

#### Sample Login Response:
```json
{
  "success": true,
  "message": "Login successful.",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6...",
  "user": {
    "id": "USR-003",
    "username": "cse_head",
    "name": "Rajan Pillai",
    "email": "rajan.p@campus.edu",
    "role": "dept_head",
    "department": "CSE",
    "staffId": "CSE-2207",
    "avatarInitials": "RP"
  }
}
```

---

## 🔑 Demo Login Accounts

| Username | Password | Role | Department | Access Level |
| :--- | :--- | :--- | :--- | :--- |
| `super` | `123` | `super_admin` | Central Administration | Full CRUD, Department Heads & Student User Management |
| `library_head` | `123` | `dept_head` | Library | Department items management & Department student creation |
| `cse_head` | `123` | `dept_head` | CSE | Department items management & Department student creation |
| `mech_head` | `123` | `dept_head` | Mechanical | Department items management & Department student creation |
| `student` | `123` | `student` | CSE | Read-only item directory & claims assistance |

---

### Items Management (`/api/items`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/items` | Public | Fetch all items with optional filters (`?department=`, `?status=`, `?search=`, `?category=`) |
| `GET` | `/api/items/:id` | Public | Retrieve single item details with custodian info joined |
| `POST` | `/api/items` | `dept_head`, `super_admin` | Create a new lost/found item listing |
| `PUT` | `/api/items/:id/status` | `dept_head`, `super_admin` | Toggle item status between `'active'` and `'claimed'` |
| `DELETE` | `/api/items/:id` | `dept_head`, `super_admin` | Remove an item listing |

#### Sample Item Creation:
```json
{
  "title": "Dell 65W USB-C Laptop Charger",
  "description": "Found plugged into power strip in lab 3",
  "location": "CSE Block — Lab 3",
  "department": "CSE",
  "category": "Electronics",
  "imageUrl": "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=800&auto=format&fit=crop"
}
```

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
