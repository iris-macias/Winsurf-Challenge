# Session Steps — Bookstore Automation Framework

## 1. `playwright.config.ts` — Playwright Configuration
- Generated a professional config with `dotenv`, parallel execution, retries, trace/screenshot/video settings, HTML reporter, and two projects: `ui` and `api`.
- **Later updated** to add `httpCredentials` (Basic Auth from `.env`) and a normalized `API_BASE_URL` with trailing slash for correct URL resolution.

## 2. `src/pages/home.page.ts`
- Page Object for the Home page with `goto()` and `isLoaded()` methods.

## 3. `tests/ui/home.smoke.ui.spec.ts`
- UI smoke test that navigates to `/` via `HomePage` and asserts the URL.

## 4. `src/api/base.api.ts`
- Reusable base API client wrapping `APIRequestContext` with typed `get`, `post`, `put`, `patch`, `delete` methods.

## 5. `src/api/bookstore.api.ts`
- Bookstore-specific API client extending `BaseApi` with `getBooks()`, `getBook(id)`, `createBook()`, `updateBook()`, `deleteBook()`.

## 6. `tests/api/books.api.smoke.spec.ts`
- Initial API smoke test: `GET books` → expects `200`.

## 7. Debugging & Fixing the API smoke test (2 bugs)
- **Bug 1 — 401 Unauthorized**: `httpCredentials` added to the `api` project in `playwright.config.ts` using `ADMIN_USER` / `ADMIN_PASSWORD` from `.env`.
- **Bug 2 — 404 Not Found**: URL resolution issue — `/books` with a non-trailing-slash base URL discards the `/api` segment. Fixed by normalizing `API_BASE_URL` with `.replace(/\/?$/, "/")` and removing leading slashes from all `bookstore.api.ts` endpoints.
- **Result**: ✅ `1 passed`

## 8. `tsconfig.json`
- Added `playwright.config.ts` to the `include` list to resolve a TypeScript lint warning.

## 9. `docs/WINDSURF_EVIDENCE.md`
- Evidence document capturing the AI-assisted debugging session.

## 10. UI Test — First Execution
- Ran `npx playwright test --project=ui --reporter=list`.
- **Result**: ✅ `1 passed` — `home page loads successfully` (24.6s via Desktop Chrome).

## 11. `docs/TEST_EXECUTION_EVIDENCE.md`
- Created execution evidence file with full terminal output for both API and UI test runs, a debugging history table, an Assertions Validated table, and a Windsurf Assisted Debugging section.

## 12. UI Test — Second Execution (headed mode)
- Ran `npx playwright test tests/ui/home.smoke.ui.spec.ts --headed`.
- **Result**: ✅ `1 passed` (17.5s, browser visible).

## 13. Gap analysis — second prompt completeness check
- Identified that `known-bugs` and `bug-hunting` test scaffolds were missing from the original delivery of the API testing layer.

## 14. `tests/api/regression/books.api.regression.spec.ts`
- Regression scaffold with two executable tests: list returns ≥1 book, single book has expected fields.

## 15. `tests/api/known-bugs/books.api.known-bugs.spec.ts`
- Known bug scaffold using `test.fail()` pattern. Placeholder test documents the convention for registering known bugs.

## 16. `tests/api/bug-hunting/books.api.bug-hunting.spec.ts`
- Bug hunting scaffold with four edge case probes: non-existent ID, invalid ID, empty payload, empty title field.
