---
description: Debugging practices for investigating test failures
alwaysApply: true
---

## Debugging Practices

When a test fails, use these tools in order before modifying the test:

1. **Read the error message and stack trace** — Playwright errors are descriptive; the element and action that failed are shown
2. **Check the HTML report** (`npm run report`) — includes screenshots and traces attached on failure
3. **Run in headed mode** to watch the browser: `npx playwright test --headed`
4. **Run in debug mode** for step-by-step execution: `npx playwright test --debug`
5. **Open the Trace Viewer** for a recorded test run: `npx playwright show-trace trace.zip`
6. **Use `page.pause()`** temporarily in the test to freeze execution at a specific point (remove before committing)

```ts
// Temporary debug breakpoint — remove before committing
await page.pause();
```

**When adding logs:** use `console.log()` sparingly for values, remove before committing. Do not leave debug logs in the codebase.

---

## API Test Debugging

When an API test fails, inspect the full response before assuming the test is wrong:

```ts
const response = await api.getBooks();
console.log("Status:", response.status());
console.log("Body:", await response.text());
```

**Common API failure patterns:**

| Symptom | Likely cause | Fix |
|---|---|---|
| `401 Unauthorized` | `httpCredentials` missing or wrong | Check `ADMIN_USER` / `ADMIN_PASSWORD` in `.env` and `playwright.config.ts` |
| `404 Not Found` | URL path resolves incorrectly | See URL Resolution section below |
| `500 Internal Server Error` | Application bug on invalid input | Document with `test.fixme()` in `bug-hunting/`, promote to `test.fail()` in `known-bugs/` |
| `ECONNREFUSED` | Flask app is not running | Start the application before running tests |

---

## URL Resolution Pitfall

This is a known footgun with Playwright's `APIRequestContext`.

**Rule:** When `baseURL` contains a path (e.g. `http://host/api`), endpoint strings must be **relative** (no leading `/`).

```ts
// ✅ Correct — resolves to http://127.0.0.1:5000/api/books
baseURL: "http://127.0.0.1:5000/api/"   // trailing slash required
endpoint: "books"                         // no leading slash

// ❌ Incorrect — resolves to http://127.0.0.1:5000/books (drops /api)
baseURL: "http://127.0.0.1:5000/api"
endpoint: "/books"
```

The `playwright.config.ts` normalizes `API_BASE_URL` with `.replace(/\/?$/, "/")` to ensure the trailing slash. All endpoint paths in `bookstore.api.ts` must use relative paths (e.g. `"books"`, `"books/1"`) — never `"/books"`.

---

## Environment Variable Checklist

Before debugging test failures, verify the environment is configured correctly:

- [ ] `.env` file exists in the project root (copied from `.env.example`)
- [ ] `UI_BASE_URL` is set to `http://127.0.0.1:5000`
- [ ] `API_BASE_URL` is set to `http://127.0.0.1:5000/api`
- [ ] `ADMIN_USER` and `ADMIN_PASSWORD` match the running application's credentials
- [ ] The Flask application is running (`python app.py`)
- [ ] The database is seeded (`npx playwright test tests/ui/seed.spec.ts --project=ui`)

**Verify env vars are loaded:**
```ts
// Temporary check — remove before committing
console.log("UI_BASE_URL:", process.env.UI_BASE_URL);
console.log("API_BASE_URL:", process.env.API_BASE_URL);
```
