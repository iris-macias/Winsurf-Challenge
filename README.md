# Bookstore Automation Framework

A reusable Playwright + TypeScript automation framework for UI and API testing of the Flask Bookstore application.

---

## Tech Stack

| Tool | Purpose |
|---|---|
| [Playwright](https://playwright.dev/) | Browser automation and API testing |
| [TypeScript](https://www.typescriptlang.org/) | Strongly-typed test code |
| [dotenv](https://github.com/motdotla/dotenv) | Environment variable management |
| Node.js ≥ 20 | Runtime |

---

## Project Structure

```
bookstore-automation-framework-macias/
├── .env                          # Environment variables (not committed)
├── playwright.config.ts          # Playwright configuration
├── tsconfig.json                 # TypeScript configuration
│
├── src/
│   ├── api/
│   │   ├── base.api.ts           # Reusable base API client
│   │   └── bookstore.api.ts      # Bookstore-specific API methods
│   ├── pages/
│   │   ├── home.page.ts          # Page Object for the Home page
│   │   ├── book-detail.page.ts   # Page Object for the Book Detail page
│   │   └── cart.page.ts          # Page Object for the Cart page
│   ├── fixtures/
│   │   └── index.ts              # Base Playwright fixture (api, homePage, cartPage)
│   ├── data/
│   │   └── books.data.ts         # Shared data helpers (getFirstBookId)
│   └── utils/                    # Helper utilities (extendable)
│
├── tests/
│   ├── ui/
│   │   ├── home.smoke.ui.spec.ts
│   │   ├── book-details.ui.spec.ts
│   │   ├── cart.ui.spec.ts
│   │   ├── authors.ui.spec.ts
│   │   ├── categories.ui.spec.ts
│   │   ├── navigation.ui.spec.ts
│   │   └── search.ui.spec.ts
│   └── api/
│       ├── books.api.smoke.spec.ts
│       ├── regression/
│       │   └── books.api.regression.spec.ts
│       ├── known-bugs/
│       │   └── books.api.known-bugs.spec.ts
│       └── bug-hunting/
│           └── books.api.bug-hunting.spec.ts
│
├── specs/
│   └── bookstore-app.md          # Full test plan (26 scenarios, 9 feature areas)
│
└── docs/
    ├── RULES.md                  # Engineering rules (13 sections)
    ├── WORKFLOWS.md              # Step-by-step workflows for recurring tasks
    ├── SKILLS.md                 # AI-assisted skill templates
    ├── BUG_STRATEGY.md           # Bug testing strategy
    ├── TEMPLATE_GUIDE.md         # How to fork this framework for a new project
    ├── WINDSURF_EVIDENCE.md      # AI-assisted development evidence
    └── TEST_EXECUTION_EVIDENCE.md
```

---

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Install Playwright browsers

```bash
npx playwright install
```

### 3. Configure environment variables

Create a `.env` file in the project root (already present):

```env
UI_BASE_URL=http://127.0.0.1:5000
API_BASE_URL=http://127.0.0.1:5000/api
ADMIN_USER=admin
ADMIN_PASSWORD=your_password
```

> Make sure the Flask Bookstore app is running locally before executing any tests.

---

## Running Tests

### Run all tests

```bash
npx playwright test
```

### Run UI tests only

```bash
npx playwright test --project=ui
```

### Run API tests only

```bash
npx playwright test --project=api
```

### Run a specific test file

```bash
npx playwright test tests/api/regression/books.api.regression.spec.ts
```

### Run in headed mode (browser visible)

```bash
npx playwright test --project=ui --headed
```

### Run in debug mode

```bash
npx playwright test --debug
```

### Open the HTML report

```bash
npx playwright show-report
```

---

## Test Categories

### Smoke (`tests/api/books.api.smoke.spec.ts`, `tests/ui/home.smoke.ui.spec.ts`)
Fast, minimal tests that verify the application is reachable and responding.
Run these first to confirm the environment is healthy before executing deeper test suites.

### Regression (`tests/api/regression/`)
Core business logic tests that verify expected behaviour is working correctly.
Run after every code change to catch regressions early.

### Known Bugs (`tests/api/known-bugs/`)
Tests that document confirmed bugs not yet fixed. Uses Playwright's `test.fail()` so the suite stays green even while the bug is open.

**Convention:**
- Name tests as `BUG-001: short description`
- Remove `test.fail()` once the bug is resolved

### Bug Hunting (`tests/api/bug-hunting/`)
Exploratory tests that probe edge cases, boundary values, and invalid inputs to surface new defects.
If a test here fails, investigate whether it is a real bug and move it to `known-bugs/` if confirmed.

---

## Test Suites

A detailed breakdown of every test suite currently in the framework, including what it covers and how to run it individually.

---

### UI Suite

| | |
|---|---|
| **Project** | `ui` |
| **Browser** | Desktop Chrome |

| File | Tests | Tags |
|---|---|---|
| `tests/ui/home.smoke.ui.spec.ts` | 1 | `@smoke` |
| `tests/ui/book-details.ui.spec.ts` | 2 | `@regression` |
| `tests/ui/cart.ui.spec.ts` | 9 | `@critical @regression` |
| `tests/ui/authors.ui.spec.ts` | 3 | `@regression` |
| `tests/ui/categories.ui.spec.ts` | 3 | `@regression` |
| `tests/ui/navigation.ui.spec.ts` | 2 | `@regression` |
| `tests/ui/search.ui.spec.ts` | 4 | `@regression` |

```bash
npx playwright test --project=ui
```

---

### API Smoke Suite

| | |
|---|---|
| **Project** | `api` |
| **File** | `tests/api/books.api.smoke.spec.ts` |
| **Tests** | 1 |

| Test | Description |
|---|---|
| `GET /books - API is reachable and returns a successful response` | Calls `GET books` and asserts HTTP `200` — confirms the API is up and authenticated |

```bash
npx playwright test tests/api/books.api.smoke.spec.ts
```

---

### API Regression Suite

| | |
|---|---|
| **Project** | `api` |
| **File** | `tests/api/regression/books.api.regression.spec.ts` |
| **Tests** | 2 |

| Test | Description |
|---|---|
| `GET books - returns a list with at least one book` | Asserts response is `200`, body is a non-empty array |
| `GET book by id - returns a single book with expected fields` | Fetches first book from list, retrieves it by ID, asserts `id` and `title` fields are present |

```bash
npx playwright test tests/api/regression/books.api.regression.spec.ts
```

---

### API Known Bugs Suite

| | |
|---|---|
| **Project** | `api` |
| **File** | `tests/api/known-bugs/books.api.known-bugs.spec.ts` |
| **Tests** | 1 (placeholder) |
| **Pattern** | Uses `test.fail()` — tests are expected to fail while the bug is open |

| Test | Description |
|---|---|
| `BUG-PLACEHOLDER` | Template test — replace with a real `BUG-001: description` once a bug is confirmed |

> **Convention:** Name tests as `BUG-001: short description`. Remove `test.fail()` once the bug is fixed.

```bash
npx playwright test tests/api/known-bugs/books.api.known-bugs.spec.ts
```

---

### API Bug Hunting Suite

| | |
|---|---|
| **Project** | `api` |
| **File** | `tests/api/bug-hunting/books.api.bug-hunting.spec.ts` |
| **Tests** | 4 |

| Test | Description |
|---|---|
| `GET book with non-existent id - returns 404` | Requests book ID `999999`, expects `404` |
| `GET book with invalid id (string) - returns 400 or 404` | Passes `NaN` as ID, expects `400`, `404`, or `422` |
| `POST create book with missing required fields - returns 400` | Sends empty `{}` payload, expects `400` |
| `POST create book with empty string title - returns 400` | Sends `{ title: "" }`, expects `400` |

> If any test here **fails**, investigate it as a potential real bug and move it to `known-bugs/` if confirmed.

```bash
npx playwright test tests/api/bug-hunting/books.api.bug-hunting.spec.ts
```

---

### Full Suite Summary

| Suite | Project | Tests | Tag |
|---|---|---|---|
| UI Smoke | `ui` | 1 | `@smoke` |
| UI Regression | `ui` | 23 | `@regression` / `@critical` |
| API Smoke | `api` | 1 | `@smoke` |
| API Regression | `api` | 2 | `@regression` |
| API Known Bugs | `api` | 1 | — |
| API Bug Hunting | `api` | 4 | `@bug-hunting` |
| **Total** | | **32** | |

---

## Architecture

### `src/api/base.api.ts`
Wraps Playwright's `APIRequestContext` with typed `get`, `post`, `put`, `patch`, and `delete` methods. All API clients extend this class.

### `src/api/bookstore.api.ts`
Extends `BaseApi` with Bookstore-specific methods (`getBooks`, `getBook`, `createBook`, `updateBook`, `deleteBook`). Add new endpoint methods here as the test suite grows.

### `src/pages/home.page.ts`
Page Object Model class for the Home page. Encapsulates locators and actions so tests stay readable and maintainable.

---

## Configuration Notes

- **`UI_BASE_URL`** is used as `baseURL` for the `ui` project — all `page.goto("/")` calls resolve against it.
- **`API_BASE_URL`** is normalised with a trailing slash at config load time so Playwright's URL resolution works correctly with relative paths (e.g. `books` → `http://host/api/books`).
- **`httpCredentials`** are injected into the `api` project automatically from `.env`, so all API requests include Basic Auth without any test-level setup.
- **Artifacts** (trace, screenshot, video) are configured to capture only on failure, keeping storage lean during normal runs.

---

## Allure Reports

Allure provides a rich, interactive test report with history, categories, and step-level detail — a step above the built-in Playwright HTML report.

### How it works
Every test run automatically writes raw results to `allure-results/` via the `allure-playwright` reporter configured in `playwright.config.ts`. The Allure CLI then converts those results into a browsable HTML report.

### Generate and open locally

```bash
# 1. Run tests (results are written to allure-results/ automatically)
npm test

# 2. Generate the HTML report from results
npm run report:allure:generate

# 3. Open the report in your browser
npm run report:allure:open

# Or do steps 2 + 3 in one command
npm run report:allure
```

### Output folders

| Folder | Purpose |
|---|---|
| `allure-results/` | Raw JSON output per test — input to the CLI |
| `allure-report/` | Generated browsable HTML report |

> Both folders are git-ignored. In CI, they are uploaded as build artifacts and published to GitHub Pages automatically.

---

## CI/CD

The framework includes a GitHub Actions workflow at `.github/workflows/playwright.yml`.

### What it does
1. Triggers on pushes and pull requests to `main` and `develop`.
2. Starts the Flask Bookstore app (Python).
3. Installs Node dependencies and Playwright browsers (Chromium only for speed).
4. Runs the full test suite.
5. Uploads the Playwright HTML report and Allure results as downloadable build artifacts (retained 14 days).
6. Generates and publishes the Allure report to **GitHub Pages** on every push to `main`.

### Required GitHub Secrets

Go to your repository → **Settings → Secrets and variables → Actions** and add:

| Secret | Value |
|---|---|
| `ADMIN_USER` | `admin` |
| `ADMIN_PASSWORD` | your admin password |

> `UI_BASE_URL` and `API_BASE_URL` are hardcoded in the workflow as `http://127.0.0.1:5000` since the Flask app always starts locally in the runner.

### Enabling GitHub Pages for Allure
1. Go to your repository → **Settings → Pages**.
2. Set **Source** to `Deploy from a branch`.
3. Set **Branch** to `gh-pages` / `/ (root)`.
4. After the first successful `main` run, your Allure report will be live at `https://<your-username>.github.io/<repo-name>/`.

---

## Playwright MCP

**MCP (Model Context Protocol)** allows Windsurf to control a real browser during AI sessions. This means Windsurf can navigate the app, inspect live HTML, identify selectors, and help write tests against the actual running application — instead of relying on static code analysis.

### What was installed
```bash
npm install --save-dev @playwright/mcp
```

### How to activate in Windsurf

1. Open Windsurf → **Settings** → **MCP** (or press `Ctrl+Shift+P` → `Open MCP Config`).
2. Add the following server entry to your MCP config JSON:

```json
{
  "mcpServers": {
    "playwright": {
      "command": "npx",
      "args": ["@playwright/mcp@latest"]
    }
  }
}
```

3. Restart Windsurf. The Playwright MCP server will appear in the MCP panel as active.

> A workspace-level reference config is saved at `.windsurf/mcp_config.json`.

### What you can do with it active
- Ask Windsurf to **navigate to a page** and describe what it sees.
- Ask Windsurf to **find stable selectors** for a specific element on the live app.
- Ask Windsurf to **write a test** based on a live interaction flow it just performed.
- Ask Windsurf to **debug a flaky selector** by inspecting the real DOM.
