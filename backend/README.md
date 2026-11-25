# CampusConnect backend

JavaScript/Express API for the CampusConnect placement management system.

## Run

```bash
npm install
copy .env.example .env
npm run dev
```

The API starts on `http://localhost:5000`.

The current service uses an in-memory store so the complete API can be run immediately without MongoDB. Demo credentials:

- Student: `arjun@campusconnect.edu` / `password123`
- Placement officer: `officer@campusconnect.edu` / `password123`
- Admin: `admin@campusconnect.edu` / `password123`

## Main endpoints

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/drives`
- `POST /api/drives`
- `POST /api/drives/:id/apply`
- `GET /api/applications`
- `PATCH /api/applications/:id/status`
- `GET /api/readiness`
- `PATCH /api/readiness/activities/:id`
- `GET /api/analytics`

The next persistence step is replacing `src/store.js` with MongoDB/Mongoose repositories while keeping the route contracts stable.
