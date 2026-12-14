# Local setup and deployment

This project has a Vite/React frontend, an Express API, PostgreSQL, and a
Neon Object Storage bucket. The frontend calls the Express API; only the API
connects to PostgreSQL or object storage. Never put database or storage
credentials in the client.

## 1. Install and start locally

Prerequisites: Node.js 22 or newer, npm, Git, and Docker Desktop (with Docker
Compose enabled). From the repository root:

1. In VS Code, run **🛠️ Setup: Create Environment Files** from
   **Terminal > Run Task**. It copies the client and server examples without
   overwriting files that already exist.
2. In VS Code, run **📦 Dependencies: Install All** from
   **Terminal > Run Task**.
3. Start the local database with the **🗃️ Database: Start Local** task.
4. Run **🗃️ Database: Migrate Local**, then **🌱 Database: Seed Local** from
   **Terminal > Run Task**. These use Prisma migrations in
   `server/src/db/migrations`.
5. Run **🚀 Development: Start Client And Server**. Open
   <http://localhost:5173>. The API indicator and database indicator should
   both say **connected**.

The client uses Vite's `/api` development proxy to reach `http://localhost:3000`.
The local database maps to port `55433` to avoid conflicting with a PostgreSQL
service already listening on the default port `5432`.
To stop the local database, run **⏹️ Database: Stop Local**. Local PostgreSQL
data stays in the Docker volume; **⚠️ Database: Reset Local** drops and
recreates the local schema, applies migrations, and runs the seed.

The server uses `server/.env` for local runtime, database tasks, integration
tests, and end-to-end tests. `server/.env.remote` is reserved for explicit
Neon/remote database tasks. There is no separate server `.env.local` file.
The repository-root `.env.local` created by the Neon CLI is separate and is
used only as the source for Neon Object Storage values.

Run **🔎 Typecheck: All** for client, server, and root TypeScript checks.
Run **🏗️ Build: All** to build both applications, **💨 Smoke: Tests (Run Once)**
for the production asset check, and **🧪 Regression: Tests (Run Once)** for
unit, integration, and end-to-end tests. Use the client/server test tasks for
specific suites or watch mode, and **📊 Test Reports: Generate Coverage** for
coverage reports. The folder layout follows the feature-oriented test
structure in each app (`tests/integration/features` and `tests/integration/helpers`);
cross-app e2e tests are in root `tests/e2e`, with build smoke checks in
`tests/smoke`. Unit tests live beside their corresponding source files. Client
feature components keep their CSS modules beside the component and its tests.

## 2. Create and connect the Neon project

1. If you do not have a Neon account, open <https://neon.com>, choose **Sign
   up**, and complete account creation. Then sign in and open the Neon Console.
2. From VS Code, open **Terminal > Run Task** and run **🪐 Neon CLI: Install**.
   Then run **🔐 Neon: Sign In** and complete the browser sign-in. If the
   global install fails, run Neon commands directly as
   `npx neon@latest <command>`.
3. Run **🪐 Neon: Initialize Project**. In the prompts, select the Neon
   organization and project you intend to use, then choose its branch. This
   declares PostgreSQL and Object Storage and links the repository. Review
   each selected project and branch carefully: later deploy tasks affect that
   linked branch. The task skips optional coding-agent tooling setup.
4. Run **🧾 Neon: Config Plan** to review the proposed changes, then
   **🚀 Neon: Deploy Services** to apply them. Deploy provisions the services
   declared in `neon.ts` and pulls Neon-managed values into the ignored root
   `.env.local` (or an existing root `.env`). Do not deploy until the plan and
   linked branch are correct; Neon may ask before changing protected branch
   settings.
   If `neon.ts` does not declare the `app-files` bucket, add that bucket to its
   `buckets` configuration before deploying.
5. In the Neon Console, open the project you selected, choose **Connect**, and
   select the correct branch and database. Neon project IDs identify projects;
   they are not passwords or credentials. This reusable template does not
   hard-code any particular organization's or project's identifiers.
6. Copy the Neon Postgres URLs into `server/.env.remote`:
   - `DATABASE_URL`: pooled URL for Render web requests.
   - `DIRECT_DATABASE_URL`: direct URL for migrations and seeding. Neon CLI
     calls this value `DATABASE_URL_UNPOOLED` in `.env.local`.
7. **🚀 Neon: Deploy Services** and **⬇️ Neon: Pull Environment** provide the
   Object Storage values (`AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`,
   `AWS_ENDPOINT_URL_S3`, and `AWS_REGION`). Copy those four values from the
   repository-root `.env.local` into `server/.env.remote`. Set
   `NEON_STORAGE_BUCKET=app-files`.
8. Prisma migrations use `DIRECT_DATABASE_URL`; the API uses the pooled
   `DATABASE_URL`. Run **🗃️ Database: Migrate Remote** and
   **🌱 Database: Seed Remote** to use `server/.env.remote`.
9. After deploying the API to Render and adding the storage variables there,
   request `https://your-api.onrender.com/api/storage/health`. It returns
   `{"status":"connected"}` when the credentials and bucket work.

The Neon context file `.neon` is ignored by Git and stores only the selected
organization, project, and branch identifiers. The root `.env.local` contains
database and service credentials and is also ignored by Git. Never commit or
share it. **🪐 Neon: Link Project** can be used later to switch or relink this
repository; linking also pulls the selected branch's environment values.

Object Storage is available only in selected Neon regions (US East, Frankfurt,
and Singapore at the time this template was prepared). If `neon deploy` reports
that the project's region is unsupported, the storage service cannot be
provisioned in that project.

## 3. Deploy the API to Render

1. Push this repository to a Git provider and create a **Web Service** in
   Render, selecting the repository.
2. Set **Root Directory** to `server`.
3. Choose a Node runtime. Set **Build Command** to
   `npm install && npm run build` and **Start Command** to `npm start`.
4. Open the Render service's **Environment** page and add:
   - `DATABASE_URL`: Neon pooled URL.
   - `DIRECT_DATABASE_URL`: Neon direct URL. Prisma reads this at build time
     for client generation and uses it for migrations; app queries use the
     pooled URL.
   - `CLIENT_ORIGINS`: your Cloudflare Pages production URL, e.g.
     `https://your-project.pages.dev` (no trailing slash). Include additional
     allowed preview origins as comma-separated URLs if needed.
   - `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_ENDPOINT_URL_S3`,
     `AWS_REGION`, and `NEON_STORAGE_BUCKET=app-files`.
5. Save changes and wait for the service to deploy. Copy its public URL, for
   example `https://your-api.onrender.com`.

Keep both database URLs private in Render's environment settings. You can apply
production migrations explicitly from your local machine using
**🗃️ Database: Migrate Remote**; the Render service does not automatically
migrate your database during startup.

## 4. Deploy the frontend to Cloudflare Pages

1. In the Cloudflare dashboard, select **Workers & Pages** in the left
   navigation.
2. Select **Create application**, then **Pages**, then **Connect to Git**.
   Authorize your Git provider if Cloudflare asks, and choose this repository.
3. In the build setup, set **Root directory (advanced)** to `client`.
   Set **Build command** to `npm run build` and **Build output directory** to
   `dist`.
4. Before the first deploy (or in **Settings > Environment variables**), add
   `VITE_API_URL` with the public Render URL from step 3, without a trailing
   slash. Add it for both **Production** and **Preview** if both environments
   should call that API.
5. Save and deploy. Cloudflare shows the published `*.pages.dev` URL when the
   deployment finishes.
6. Add that exact Pages URL to Render's `CLIENT_ORIGINS` and redeploy Render.
   If using a custom domain, add its origin there too.

Vite embeds `VITE_API_URL` into the static build, so changing it in Cloudflare
requires a new deployment. Only `VITE_API_URL` is public; do not add database,
S3, or other server secrets to Cloudflare Pages.

## Values needed to populate environment files

The local `.env` files are ignored by Git. To have the environment files filled
in, save these values directly into the local files, or provide the non-secret
values and tell me once the secrets are present in the workspace:

| File                 | Variable                | Where to get it                                                                                 |
| -------------------- | ----------------------- | ----------------------------------------------------------------------------------------------- |
| `client/.env`        | `VITE_API_URL`          | Public Render service URL, e.g. `https://your-api.onrender.com`                                 |
| `server/.env.remote` | `DATABASE_URL`          | Neon **pooled** connection string from **Connect**                                              |
| `server/.env.remote` | `DIRECT_DATABASE_URL`   | Neon direct connection string from **Connect**, or `DATABASE_URL_UNPOOLED` in root `.env.local` |
| `server/.env.remote` | `CLIENT_ORIGINS`        | Cloudflare Pages URL, e.g. `https://your-project.pages.dev`                                     |
| `server/.env.remote` | `AWS_ACCESS_KEY_ID`     | Neon Object Storage values in the repository-root `.env.local` after `neon deploy`              |
| `server/.env.remote` | `AWS_SECRET_ACCESS_KEY` | Neon Object Storage values in the repository-root `.env.local` after `neon deploy`              |
| `server/.env.remote` | `AWS_ENDPOINT_URL_S3`   | Neon Object Storage values in the repository-root `.env.local` after `neon deploy`              |
| `server/.env.remote` | `AWS_REGION`            | Neon Object Storage values in the repository-root `.env.local` after `neon deploy`              |
| `server/.env.remote` | `NEON_STORAGE_BUCKET`   | `app-files` (must match the bucket declared in Neon)                                            |

Database URLs and the S3 access/secret keys contain credentials. Do not paste
them into chat; keep them in the ignored local env files. You can share the
public Render and Pages URLs if you want help filling those non-secret values.

## 5. Database tasks and safety

Open **Terminal > Run Task** in VS Code to start client/server, install
dependencies, run tests and quality checks, or manage the database. Remote
migrations use the direct Neon URL. Remote seeding writes the sample item.
**⚠️ Database: Reset Remote (Dangerous)** is intentionally blocked unless you
explicitly set `CONFIRM_REMOTE_RESET=true` in `server/.env.remote`; it drops all
app migrations and data managed by this project.

The Prisma schema, SQL migrations, and seed are in `server/src/db`; feature
code is in `server/src/features` and shared infrastructure in `server/src/shared`.
Frontend features and shared utilities follow the same split in
`client/src/features` and `client/src/shared`.
