# Architecture

The repository contains two separately built applications: a React/Vite client
and an Express API. The API owns database and object-storage access; the
browser-facing client communicates with it over HTTP.

## Components

### Client

- `client/src/features` contains user-facing feature components. The starter
  dashboard reports API/database health and displays example items.
- `client/src/shared/api.ts` defines typed requests and validates API response
  shapes before returning data to UI components.
- Feature styles are scoped in colocated CSS modules. Global resets and
  document-level styles live in `client/src/shared/styles.css`.
- During local development, Vite proxies `/api` requests to the local Express
  server. In a deployed build, `VITE_API_URL` sets the API origin.

### Server

- `server/src/features` contains feature-specific data access and services.
- `server/src/shared` contains infrastructure shared across features, including
  the Prisma client.
- `server/src/app.ts` configures HTTP middleware and API routes. It exposes
  health, items, and object-storage health endpoints.
- `server/src/index.ts` starts the HTTP listener and handles process shutdown.

The API uses Helmet for security headers and a `CLIENT_ORIGINS` allowlist for
CORS. The item feature reads PostgreSQL through Prisma. The storage health
route checks bucket access using the AWS S3 SDK and Neon Object Storage's
S3-compatible endpoint.

### Database and storage

- The Prisma model and SQL migrations are under `server/src/db`.
- `server/src/db/seed.ts` inserts the starter item used by the example UI.
- `DATABASE_URL` is used for application database connections.
- `DIRECT_DATABASE_URL` is used by Prisma commands such as migrations.
- Object-storage credentials are server-side only; do not put them in the
  client environment.

## Request flow

1. The dashboard calls the shared API client for `/api/health` and `/api/items`.
2. Express applies security and CORS middleware, then invokes the relevant
   feature or database service.
3. Prisma queries PostgreSQL and the API returns JSON to the client.
4. For `/api/storage/health`, the server checks the configured object-storage
   bucket and returns its connection status.

## Deployment boundaries

- **Cloudflare Pages** builds and serves the static client.
- **Render** runs the Express API and receives private environment variables.
- **Neon** provides PostgreSQL and the configured object-storage service.

See [setup.md](setup.md) for deployment steps and environment configuration.
