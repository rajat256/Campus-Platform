# CampusConnect – Smart Campus Placement & Opportunity Management Platform

CampusConnect is a production-oriented, full-stack MERN application designed to streamline campus placements for students, placement officers, and institutional administrators.

---

## Key Highlights

- **Role-Based Access Control (RBAC)**: Strict server-side route protection for Student, Placement Officer, and Administrator roles.
- **Pure Server-Side Eligibility Engine**: 6-tier validation (CGPA, active backlogs, department matching, graduation batch, deadline, and drive status) preventing frontend data tampering.
- **Application State Machine**: Tracks transitions (`Applied` → `Under Review` → `Shortlisted` → `Assessment` → `Technical Interview` → `HR Interview` → `Selected` / `Rejected` / `Withdrawn`) with immutable profile snapshots.
- **Real-Time Notifications & Socket.IO**: Instant alerts for drive publications, application status updates, and interview schedules.
- **Automated Deadline Reminders**: Hourly background cron worker for impending application deadlines and automated drive closing.
- **Interview Preparation Hub**: Curated syllabus across 12 categories (DSA, React, Node, DBMS, Aptitude, HR) with transparent readiness scoring.
- **Comprehensive Administration**: Department management, account activation/deactivation, student academic verification, and tamper-evident audit logs.

---

## Technology Stack

- **Frontend**: React 19, Vite, Tailwind CSS, Zustand, Axios, Lucide React
- **Backend**: Node.js (ESM), Express 5, MongoDB, Mongoose 8, Socket.IO, Helmet, Cookie Parser, Multer, Node-Cron, bcryptjs, jsonwebtoken

---

## Quick Start Guide

### 1. Backend Setup

```bash
cd backend
npm install
copy .env.example .env
```

Ensure `.env` contains:
```env
NODE_ENV=development
PORT=5000
JWT_SECRET=
CLIENT_URL=http://localhost:5173
MONGO_URI=mongodb://127.0.0.1:27017/campusconnect
```
Generate a unique `JWT_SECRET` of at least 32 bytes for your environment; do not use a committed or shared value in production. An unset `MONGO_URI` (or `MONGODB_URI`) uses the non-persistent in-memory store only in development. A configured but unreachable database causes startup to fail rather than falling back to memory. `CLIENT_URL` (`CLIENT_ORIGIN` is also accepted) must be the exact frontend origin.
*(If using MongoDB Atlas, replace `MONGO_URI` with your Atlas connection string).*

For production, also configure a separate `MFA_ENCRYPTION_KEY` of at least 32 bytes and set `TRUST_PROXY_HOPS` to the trusted TLS proxy count. See [backend security and deployment](./backend/README.md#security-and-deployment) for HTTPS, CORS, token, and rate-limit requirements. Create declared schema indexes with `npm run db:indexes` before starting the API; see [database operations](./backend/README.md#database-operations) for index management and backup/restore guidance.

#### Seed Demo Data (Optional)
```bash
npm run seed -- --allow-destructive
```
Only run the seed command against an isolated development database. It deletes existing demo collections and refuses to run in production.

#### Run Backend Server
```bash
npm run dev
```
The API starts on `http://localhost:5000` with real-time Socket.IO listening on the same port.

---

### 2. Frontend Setup

In a new terminal:
```bash
cd frontend
npm install
npm run dev
```
The application runs on `http://localhost:5173`.

Alternatively, after configuring the backend `.env`, run `npm run dev` from the repository root to start the API first and then the frontend.

---

## Pre-Configured Demo Accounts

For local development only, sign in with:

| Role | Email | Password |
| :--- | :--- | :--- |
| **Student** | `arjun@campusconnect.edu` | `password123` |
| **Placement Officer** | `officer@campusconnect.edu` | `password123` |
| **Administrator** | `admin@campusconnect.edu` | `password123` |

---

## Architectural Reference

- Complete technical audit & module checklist:
  [AUDIT.md](./AUDIT.md)
