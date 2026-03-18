# Template Guide — Forking This Framework for a New Project

This document explains how to use this framework as a starting template for a different application, technology stack, or team. It lists everything that needs to be replaced or renamed, and what can be kept as-is.

---

## Table of Contents

1. [What is reusable without changes](#1-what-is-reusable-without-changes)
2. [What must be replaced](#2-what-must-be-replaced)
3. [Step-by-step fork checklist](#3-step-by-step-fork-checklist)
4. [Adapting for a different technology stack](#4-adapting-for-a-different-technology-stack)
5. [Keeping the Rules in sync](#5-keeping-the-rules-in-sync)

---

## 1. What is reusable without changes

These parts of the framework are application-agnostic and can be copied directly into any new project:

| Artifact | Why it's reusable |
|---|---|
| `playwright.config.ts` structure | Dual-project pattern, env var loading, reporter setup |
| `src/api/base.api.ts` | Generic HTTP wrapper — works for any REST API |
| `src/fixtures/index.ts` | Fixture pattern — just swap the Page Object and API classes |
| `.windsurf/rules/*.md` | Engineering rules apply to any Playwright + TypeScript project |
| `.windsurf/workflows/*.md` | Workflows apply to any framework using the same patterns |
| `docs/WORKFLOWS.md` | Human-readable version of the same workflows |
| `docs/SKILLS.md` | Skill templates are pattern-based, not bookstore-specific |
| `docs/BUG_STRATEGY.md` | Bug testing strategy applies to any project |
| `.github/workflows/playwright.yml` | CI pipeline — update the app startup steps only |
| `.env.example` structure | Pattern is the same; only variable values change |

---

## 2. What must be replaced

These parts are specific to the bookstore application and must be updated for any new project:

| File / Artifact | What to replace | With |
|---|---|---|
| `package.json` → `name` | `"bookstore-automation-framework-macias"` | New project name |
| `src/api/bookstore.api.ts` | All endpoint methods (`getBooks`, `createBook`, etc.) | Methods matching the new application's API |
| `src/pages/*.page.ts` | All Page Object classes | New pages matching the new application's UI |
| `src/fixtures/index.ts` | `BookstoreApi`, `HomePage`, `CartPage` references | New API client and Page Object classes |
| `src/data/books.data.ts` | `getFirstBookId()` helper | Helpers for the new application's data |
| `tests/ui/*.spec.ts` | All bookstore-specific UI tests | New tests for the new application |
| `tests/api/**/*.spec.ts` | All bookstore-specific API tests | New tests for the new application |
| `specs/bookstore-app.md` | Bookstore test plan | New test plan for the new application |
| `.env.example` | Variable values (URLs, credentials) | New application's URLs and auth |
| `docs/WINDSURF_EVIDENCE.md` | Project name, debugging history | New project's contribution evidence |
| `.github/workflows/playwright.yml` | Flask app startup steps | New application's startup steps |
| `README.md` | All bookstore references | New project name and description |

---

## 3. Step-by-step fork checklist

Use this checklist when setting up the framework for a new project.

**Step 1 — Copy the framework structure**

```bash
cp -r bookstore-automation-framework-macias my-new-framework
cd my-new-framework
```

---

**Step 2 — Update `package.json`**

Change `name`, `description`, and verify all dependencies are still applicable:

```json
{
  "name": "my-new-app-automation-framework",
  "description": "Playwright automation framework for My New App"
}
```

---

**Step 3 — Update `.env.example`**

Replace the base URLs and credential variable names to match the new application:

```env
UI_BASE_URL=http://localhost:3000
API_BASE_URL=http://localhost:3000/api/v1
APP_USER=user@example.com
APP_PASSWORD=yourpassword
```

---

**Step 4 — Update `playwright.config.ts`**

Update environment variable references to match the new `.env.example`:

```typescript
use: {
  baseURL: process.env.UI_BASE_URL,
},
// api project:
baseURL: process.env.API_BASE_URL?.replace(/\/?$/, "/"),
httpCredentials: {
  username: process.env.APP_USER ?? "",
  password: process.env.APP_PASSWORD ?? "",
},
```

---

**Step 5 — Replace the API client**

Delete `src/api/bookstore.api.ts` and create a new file for the new application:

```
src/api/<app-name>.api.ts
```

The class must extend `BaseApi` (which can be kept unchanged) and expose one method per endpoint.

---

**Step 6 — Replace the Page Objects**

Delete all files in `src/pages/` and create new ones for each page in the new application. Use `src/pages/cart.page.ts` as the structural reference.

---

**Step 7 — Update `src/fixtures/index.ts`**

Replace the imported classes with the new API client and Page Objects:

```typescript
import { NewAppApi } from "../api/new-app.api";
import { DashboardPage } from "../pages/dashboard.page";
// etc.
```

---

**Step 8 — Replace test files**

Clear `tests/ui/` and `tests/api/` and write new tests for the new application. Keep the folder structure:

```
tests/api/
  <resource>.api.smoke.spec.ts
  regression/
  known-bugs/
  bug-hunting/
tests/ui/
  <feature>.ui.spec.ts
```

---

**Step 9 — Update the CI workflow**

Replace the Flask app startup steps in `.github/workflows/playwright.yml` with the new application's startup command:

```yaml
- name: Start application
  run: npm start &   # or docker-compose up -d, etc.

- name: Wait for app to be ready
  run: npx wait-on http://localhost:3000
```

---

**Step 10 — Update `README.md`**

Replace the project name, description, and test suites table with the new project's details.

---

**Step 11 — Run smoke tests to verify the setup**

```bash
npm run test:smoke
```

If both UI and API smoke tests pass, the framework is correctly configured for the new application.

---

## 4. Adapting for a different technology stack

The framework is built on Playwright + TypeScript, which supports multiple targets. Here is how to adapt it for common scenarios:

### Different frontend framework (React, Vue, Angular)

No framework changes needed. Playwright tests are browser-based and do not depend on the frontend technology. Update the Page Objects with the new application's selectors.

### Different backend language (Node.js, Java Spring, .NET)

No test code changes needed. Only the CI pipeline startup steps change. Update `.github/workflows/playwright.yml` to start the new backend.

### Different authentication scheme (JWT, OAuth, Cookie-based)

Update `playwright.config.ts` to use the appropriate auth mechanism:

```typescript
// For bearer token auth (instead of Basic Auth):
use: {
  extraHTTPHeaders: {
    Authorization: `Bearer ${process.env.API_TOKEN}`,
  },
},
```

Remove `httpCredentials` from the `api` project and add the relevant headers.

### Mobile testing (Playwright mobile emulation)

Add a new project to `playwright.config.ts` targeting mobile viewport:

```typescript
{
  name: "mobile-ui",
  testDir: "./tests/ui",
  use: { ...devices["iPhone 14"] },
},
```

### GraphQL API

Keep `BaseApi` but add a `query()` method that posts to the GraphQL endpoint with a `{ query: "..." }` body. Create a new API client class extending `BaseApi`.

---

## 5. Keeping the Rules in sync

This framework has two rules artifacts that must stay consistent:

| Artifact | Audience | Source of truth for |
|---|---|---|
| `docs/RULES.md` | Human readers (QA engineers) | The canonical, human-readable version of all rules |
| `.windsurf/rules/*.md` | Windsurf AI | Machine-consumable rules that guide code generation |

### Rule: `docs/RULES.md` is the source of truth

When a rule changes:
1. Update `docs/RULES.md` first — this is the canonical version
2. Then update the corresponding `.windsurf/rules/*.md` file
3. The mapping is: each section in `RULES.md` corresponds to one of the four rule files

| `docs/RULES.md` sections | `.windsurf/rules/` file |
|---|---|
| Folder Structure, Page Objects, API Clients, Env Config | `stack-and-architecture.md` |
| File Naming, Classes, Test Naming, Tagging | `naming-conventions.md` |
| Locators, Flaky Tests, Test Independence, Known Bugs | `testing-conventions.md` |
| Debugging tools, API debugging, URL resolution | `debugging.md` |

### When to add a new rule file

Add a new `.windsurf/rules/` file when a new concern emerges that does not fit the existing four files (e.g. `reporting.md` if Allure configuration rules grow significantly). Add a matching section to `docs/RULES.md` at the same time.

---

*Last updated: March 2026*
