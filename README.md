# React + Express Template

A TypeScript starter for building a React frontend and an Express API as
separate applications. It includes a feature-oriented code layout, PostgreSQL
access through Prisma, Neon Object Storage connectivity, and a set of VS Code
tasks and tests for local development.

## What’s Included

- **Client:** React, Vite, TypeScript, feature-scoped CSS modules, and a typed
  API client.
- **Server:** Express, TypeScript, security headers, CORS configuration, and
  feature-based API code.
- **Data:** PostgreSQL and Prisma schema, SQL migrations, and seed data.
- **Object storage:** S3-compatible Neon Object Storage health check.
- **Quality and tests:** Unit, integration, end-to-end, and smoke tests, along
  with typecheck, lint, formatting, and build tasks.
- **Deployment:** Setup guidance for Cloudflare Pages, Render, and Neon.

## Architecture At A Glance

The React client requests health and item data from the Express API. The API
uses Prisma to access PostgreSQL and connects to Neon Object Storage through
its S3-compatible interface. Locally, Vite proxies `/api` requests to Express;
in production, the client uses the configured Render API URL.

Source code is organized by feature, with cross-feature utilities and
infrastructure in `shared` folders. See [docs/architecture.md](docs/architecture.md)
for the component responsibilities and request flow.

## Repository Layout

```text
client/
  src/features/       React screens and feature components
  src/shared/         Shared API client and global styles
  tests/integration/  Client integration tests and helpers
server/
  src/features/       API feature logic
  src/shared/         Shared server infrastructure
  src/db/             Prisma schema, migrations, and seed
  tests/integration/  Server API integration tests and helpers
tests/
  e2e/                Cross-app end-to-end tests
  smoke/              Production build smoke tests
docs/                 Setup, architecture, and testing guides
```

## Documentation

- [Setup and deployment](docs/setup.md): local environment, VS Code tasks,
  Neon configuration, Render, and Cloudflare Pages.
- [Architecture](docs/architecture.md): application components and data flow.
- [Testing](docs/testing.md): test suite boundaries and VS Code test tasks.
