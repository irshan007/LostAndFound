# Campus Lost & Found

College Lost & Found web app with **Student** and **Department Head** portals.

## Stack

- MongoDB Atlas (`lostandfound`) + Mongoose
- Express.js + JWT + Multer + Sharp
- React + Vite + Tailwind CSS

Images are compressed with Sharp and stored as WebP binaries in MongoDB (`itemimages`).

## Quick start

### Backend

```bash
cd server
cp .env.example .env   # set MONGODB_URI, JWT_SECRET, and CLIENT_URL
npm ci
npm run init-db
npm start
```

### Creating accounts

Use the secure CLI utility (never hardcode passwords):

```bash
cd server
npm run create-user -- --username cse_head --name "CSE Dept Head" --email cse_head@campus.edu --role dept_head --department CSE
```

### Frontend

```bash
cd Frontend
cp .env.example .env   # set VITE_API_URL
npm ci
npm run dev
```

Open `http://localhost:5173` — API defaults to `http://localhost:5000/api` in development (`VITE_API_URL` required in production).

## Docs

- Backend API & DB utilities: [`server/README.md`](server/README.md)
- Production readiness audit: [`PRODUCTION_READINESS_REPORT.md`](PRODUCTION_READINESS_REPORT.md)
