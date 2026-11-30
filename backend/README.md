# CampusConnect backend

JavaScript/Express API for the CampusConnect placement management system.

## Run locally

```bash
npm install
copy .env.example .env
npm run dev
```

In development, an unset `MONGO_URI` (or `MONGODB_URI`) selects the non-persistent in-memory demo store. Configure either variable to use persistent storage. If a URI is configured but MongoDB cannot be reached, startup fails instead of silently switching stores. Production requires a reachable MongoDB instance.

Demo accounts are available when using the in-memory store:

- Student: `arjun@campusconnect.edu` / `password123`
- Placement officer: `officer@campusconnect.edu` / `password123`
- Admin: `admin@campusconnect.edu` / `password123`

These credentials are for local development only. The database seed script deletes demo collections and requires `npm run seed -- --allow-destructive`; it refuses to run when `NODE_ENV=production`. Never point demo seeding at production or a database containing real data.

## Security and deployment

- Passwords are stored as bcrypt hashes, never plaintext. New passwords must contain at least 8 characters and no more than 72 UTF-8 bytes because bcrypt truncates longer inputs.
- Access tokens are JWT bearer tokens with a seven-day expiry, sent in the `Authorization` header. The browser currently keeps the token in `localStorage`; this avoids cookie-based CSRF but makes preventing cross-site scripting essential. React escapes rendered text, and user-provided external links are restricted to HTTP(S). Do not render untrusted HTML.
- Authentication does not use cookies, so CSRF tokens are not required for the current bearer-token flow. CORS does not allow credentialed requests. If authentication is moved to cookies, use `HttpOnly`, `Secure`, and an appropriate `SameSite` policy, and add CSRF protection before deployment.
- Helmet supplies security headers and the API sends `Cache-Control: no-store`. The API process serves HTTP behind a TLS-terminating reverse proxy; production requires `TRUST_PROXY_HOPS` to match the trusted proxy chain and rejects requests that are not marked HTTPS. Restrict direct access to the API so clients cannot bypass the proxy. Configure TLS and HSTS at the frontend host as well.
- Set `CLIENT_URL` (or `CLIENT_ORIGIN`) to the exact frontend origin. Set `NODE_ENV=production`, `JWT_SECRET`, `MFA_ENCRYPTION_KEY`, and `MONGO_URI` (or `MONGODB_URI`) using the deployment secret manager. Both signing/encryption keys must be random and at least 32 bytes; keep `MFA_ENCRYPTION_KEY` stable because changing it requires users to enroll in MFA again.
- Login and API rate limits use an in-process store. For multiple API replicas, configure a shared rate-limit store at the hosting layer or before scaling out; per-process limits are not cluster-wide.
- `.env` files are ignored by Git. Never commit secrets, real user data, or database dumps. Rotate any credential that has ever been committed or shared.

## Database operations

Database credentials belong in environment variables or a deployment secret manager; never commit `.env` files, connection strings, or database dumps.

Production disables Mongoose's automatic index creation. Run the index setup command as a deployment step after configuring `MONGODB_URI`:

```bash
npm run db:indexes
```

This command creates indexes declared by the Mongoose models. It does not remove existing indexes. Review index changes and any legacy indexes before manually removing them, and back up the database before schema migrations.

### Backup and restore strategy

The application does not create database backups. For MongoDB Atlas, enable managed Cloud Backups and point-in-time recovery, with encrypted backups and retention that meets the institution's recovery requirements. For self-managed MongoDB, schedule `mongodump` from a protected backup host, encrypt the archive, and copy it to storage separate from the database host. Keep backup credentials in the host's secret manager, not in command history, source files, or this repository.

Document recovery-point and recovery-time objectives with the operator. Test restores into an isolated non-production database at least quarterly and after significant schema changes; a backup is not considered verified until a restore succeeds.

## Pagination and query behavior

Paginated list endpoints use bounded page-based pagination. The default page size is endpoint-specific, the maximum `limit` is 100, and requests that exceed the supported offset or contain invalid page values return `400`. List responses include total counts and page metadata. Use exact filters where available; supported free-text search is length-limited and treats input literally rather than as a regular expression.

Mongoose schemas declare unique constraints and compound indexes for common filters and sort orders. When changing a query's filter or sort fields, review its matching index and verify the query plan against representative data (for example with MongoDB `explain('executionStats')`). Deep offset pagination is bounded; cursor pagination is preferable for collections that grow beyond that range.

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
