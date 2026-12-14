# Testing

The test suites are organized by what they verify. Unit tests are colocated
with their source; integration tests live in feature-based folders; root
end-to-end tests cover the API workflow across the app boundary.

## Test suites

| Suite              | Location                                   | Purpose                                                           |
| ------------------ | ------------------------------------------ | ----------------------------------------------------------------- |
| Client unit        | `client/src`, beside source files          | Test client API parsing and UI behavior in isolation.             |
| Client integration | `client/tests/integration/features`        | Exercise client features with test helpers and mocked API calls.  |
| Server unit        | `server/src/features`, beside source files | Test individual server services without a live database.          |
| Server integration | `server/tests/integration/features`        | Exercise Express routes and repositories against PostgreSQL.      |
| End-to-end         | `tests/e2e`                                | Verify database-backed API workflows across the app boundary.     |
| Smoke              | `tests/smoke`                              | Confirm the production client build contains its loadable assets. |

Server integration and end-to-end tests need local PostgreSQL, with migrations
and seed data applied. Start the database and prepare it using the database
tasks described in [setup.md](setup.md).

## VS Code tasks

Run tasks from **Terminal > Run Task**:

- Client suites: **🧪 Client: Unit Tests (Run Once)**,
  **🧪 Client: Integration Tests (Run Once)**, or **🧪 Client: All Tests (Run Once)**.
- Server suites: **🧪 Server: Unit Tests (Run Once)**,
  **🧪 Server: Integration Tests (Run Once)**, or **🧪 Server: All Tests (Run Once)**.
- Watch mode: choose the corresponding **(Watch)** task for a client or server
  suite.
- Cross-app checks: **🧪 End-To-End: Tests (Run Once)**,
  **💨 Smoke: Tests (Run Once)**, or **🧪 Regression: Tests (Run Once)**.
- Reports: **📊 Client: Coverage Report**, **📊 Server: Coverage Report**, or
  **📊 Test Reports: Generate Coverage**.
- Other checks: **🔍 Lint: Check All**, **🎨 Format: Check**,
  **🔎 Typecheck: All**, and **🏗️ Build: All**.

The regression task runs unit, integration, and end-to-end suites. It requires
the local database for database-backed integration and end-to-end tests.
