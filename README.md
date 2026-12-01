# Campus Lost & Found

College Lost & Found web app with **Student** and **Admin** portals.

## Stack

- MongoDB Atlas (`lostandfound`) + Mongoose
- Express.js + JWT + Multer + Sharp
- React + Vite + Tailwind CSS

Images are compressed with Sharp and stored as binaries in MongoDB (`itemimages`). No Cloudinary or MySQL runtime dependency.

## Quick start

### Backend

```bash
cd server
cp .env.example .env   # set MONGODB_URI and JWT_SECRET
npm install
npm start
```

### Frontend

```bash
cd Frontend
npm install
npm run dev
```

Open http://localhost:5173 — API defaults to http://localhost:5000/api (`VITE_API_URL` override supported).

### Demo accounts (development seed)

| Username | Password | Portal |
|----------|----------|--------|
| `student` | `123` | Student feed |
| `cse_head` | `123` | Admin |
| `library_head` / `mech_head` | `123` | Admin |
| `super` | `123` | Admin (elevated user management) |

## Docs

- Backend API & DB utilities: [`server/README.md`](server/README.md)
- Living audit checklist: [`AUDIT_REPORT.md`](AUDIT_REPORT.md)
