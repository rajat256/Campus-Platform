# CampusConnect: Implementation Status & Architecture Audit

## 1. Project Overview & Architecture
CampusConnect is an enterprise-grade Smart Campus Placement & Opportunity Management Platform built on the MERN stack (MongoDB, Express, React, Node.js).

The application features a complete **Layered MVC + Service Architecture**:
- **Presentation Layer**: React (Vite) with responsive SaaS-style visual system, role-tailored dashboards (Student, Placement Officer, Admin), real-time notifications via Socket.IO client, and state management via Zustand.
- **API & Application Layer**: Modular Express 5 application with dedicated route modules, controllers, pure business logic services, Multer file handling, Helmet security headers, and JWT role-based authorization middleware.
- **Data & Persistence Layer**: 14 Mongoose models with field validation, required/default values, uniqueness constraints, query-focused indexes, and timestamped audit logs.
- **Background Automation**: Hourly node-cron deadline reminder job dispatching automated 72h / 24h deadline alerts and auto-closing expired drives.

---

## 2. Implemented Modules & Capabilities

### A. Authentication & Role-Based Access Control (RBAC)
- Multi-role support: `student`, `placement_officer`, `admin`
- Password hashing with `bcryptjs` (salt rounds: 10)
- Bearer JWT token generation, signed validation, and active user verification
- Strict server-side route protection (`requireAuth`, `requireRole`)
- Demographic student onboarding with automated `StudentProfile` creation

### Security Deployment Notes
- Passwords are stored as bcrypt hashes; route validation limits new passwords to bcrypt's 72-byte input limit.
- The API validates request bodies and applies allowlists to sensitive mutations. Mongo query values are not accepted as raw filters.
- Helmet protects API responses; the frontend sets a restrictive Content Security Policy and safely limits user-provided external links to HTTP(S).
- Authentication uses bearer tokens rather than cookies, so the current API does not require cookie-based CSRF tokens. Tokens are held in browser `localStorage`; preventing script injection remains critical.
- Production requires configured signing and MFA encryption secrets, an exact CORS origin, and HTTPS through a trusted TLS-terminating proxy. The in-process rate limiter must be replaced with a shared store before running multiple API replicas.
- Demo seeding is blocked in production and requires explicit destructive confirmation in development. See [backend security and deployment](./backend/README.md#security-and-deployment) for operational requirements.

### B. Student Module
- Comprehensive Student Profile: personal details, academic metrics (CGPA, active backlogs, historical backlogs, branch, graduation batch, semester), professional skills, projects, certifications, and GitHub/LinkedIn/Portfolio URLs.
- **Academic Verification Workflow**: Academic records are protected from student manipulation once verified by placement officers or administrators.
- **Server-Side Eligibility Engine**: 6-tier automated criteria evaluation (CGPA, active backlogs, eligible departments, graduation batch, application deadline, and drive status). Ineligible applications display explicit itemized failure reasons.
- **Application Submission**: Captures immutable snapshot of student profile at the time of application to prevent retroactive data drift; enforces single-submission constraint via compound unique index `{ student: 1, drive: 1 }`.
- Application Status Lifecycle: `applied` → `under_review` → `shortlisted` → `assessment_scheduled` → `technical_interview` → `hr_interview` → `selected` / `rejected` / `withdrawn`.
- Resume upload support with PDF/Word validation and preview link.

### C. Placement Officer Module
- Real-time placement analytics calculated from database records: total registered students, active companies, total drives, total applications, students placed, and live placement percentage.
- Company Management: register recruiting partners, industry categories, headquarters, tiers (Dream, Tier 1, Tier 2), and contact persons.
- Placement Drive Publishing: post full-time and internship drives with configurable CGPA thresholds, backlog limits, department restrictions, CTC breakdown, and application deadlines.
- Candidate & Applicant Management: filter by drive, review student profile snapshots, inspect resumes, advance candidate statuses with custom remarks, and perform bulk shortlisting with a single action.
- Multi-Round Interview Management: configure evaluation stages (Aptitude, Coding, Technical, HR), schedule dates, add shortlisted candidates, record candidate scores, attendance, and qualification outcomes.
- CSV Application Export: generates standard tabular CSV reports for university placement records.

### D. Administrator Console
- System Overview: platform user breakdown, active/inactive ratios, total departments, and company statistics.
- User Account Management: list all accounts, filter by role/status, activate/deactivate users, update roles, and provision new placement officer accounts.
- Department Management: create institutional departments and manage branch codes (CSE, IT, ECE, ME, EE, CE).
- Student Academic Verification: review student academic inputs and toggle institutional verification status.
- Immutable Audit Trail: tamper-evident logging of state changes, operator ID, target entity, timestamp, IP address, and user agent.

### E. Interview Preparation Hub
- 12 comprehensive categories: Data Structures & Algorithms, React.js, Node.js, DBMS & SQL, Operating Systems, Computer Networks, Object-Oriented Programming, Aptitude & Quantitative, and HR Behavioral.
- Interactive topic completion tracking with personal notes and bookmarks.
- Dynamic Placement Readiness Indicator: calculated transparently based on syllabus milestones completed and profile completeness.

### F. Real-time & Background Automation
- Socket.IO bi-directional WebSocket communication:
  - Private user rooms: `user:<userId>` for personalized application updates and deadline alerts.
  - Role-based broadcast channels: `role:<role>` for campus announcements and drive publications.
- Hourly background cron scheduler (`backend/src/jobs/deadlineReminderJob.js`):
  - Detects drives expiring within 24 hours and creates in-app notification alerts for eligible students.
  - Automatically transitions expired drives to `closed` status upon deadline elapsed.

---

## 3. Directory Layout

```text
Major/
├── backend/
│   ├── src/
│   │   ├── config/          # Database connection & Atlas configuration
│   │   ├── controllers/     # Auth, Student, Drive, Company, Application, Admin, Round, Prep, Notification
│   │   ├── jobs/            # Deadline reminder hourly cron scheduler
│   │   ├── middleware/      # JWT auth, RBAC (requireRole), error handling, request validation, upload, audit
│   │   ├── models/          # 12 Mongoose schemas matching the Phase 1 specification
│   │   ├── routes/          # RESTful route modules
│   │   ├── services/        # Eligibility engine, analytics aggregation, notification dispatcher
│   │   ├── sockets/         # Socket.IO connection manager & event emitters
│   │   ├── utils/           # Standardized API response wrappers, CSV export helper
│   │   ├── app.js           # Express application setup
│   │   ├── server.js        # HTTP & Socket.IO server entry point
│   │   └── seed.js          # Database seeder with realistic test accounts
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── lib/             # Axios API client with auth interceptors & Socket.IO realtime client
│   │   ├── store/           # Zustand auth & session store
│   │   ├── App.jsx          # Complete role-tailored SaaS placement application
│   │   ├── index.css        # Space Grotesk & DM Sans responsive design system
│   │   └── main.jsx         # React root entry
│   ├── package.json
│   └── vite.config.js
└── README.md
```

---

## 4. Demo Credentials

| Role | Email | Password | Pre-seeded Features |
| :--- | :--- | :--- | :--- |
| **Student** | `arjun@campusconnect.edu` | `password123` | CSE Department, CGPA 7.8, verified, 1 active application |
| **Student (High CGPA)** | `sneha@campusconnect.edu` | `password123` | IT Department, CGPA 8.6, verified, readiness 88% |
| **Placement Officer** | `officer@campusconnect.edu` | `password123` | Published drives (Cloudnex, Finly, MechWorks), candidate review |
| **Administrator** | `admin@campusconnect.edu` | `password123` | User account management, department configuration, audit logs |
