# Test Execution Evidence

## Environment
- **App URL**: http://127.0.0.1:5000
- **API Base URL**: http://127.0.0.1:5000/api
- **Date**: 2026-03-06
- **Framework**: Playwright + TypeScript
- **Node**: >=20

---

## API Tests — `--project=api`

**Command:**
```
npx playwright test --project=api --reporter=list
```

**Result:**
```
Running 1 test using 1 worker

  ok 1 [api] › tests\api\books.api.smoke.spec.ts:5:7 › Books API - Smoke › GET /books - API is reachable and returns a successful response (891ms)

  1 passed (9.8s)
```

**Status:** ✅ PASSED

---

## UI Tests — `--project=ui`

**Command:**
```
npx playwright test --project=ui --reporter=list
```

**Result:**
```
Running 1 test using 1 worker

  ok 1 [ui] › tests\ui\home.smoke.ui.spec.ts:4:5 › home page loads successfully (24.6s)

  1 passed (40.7s)
```

**Status:** ✅ PASSED

---

## Debugging History

| Run | Project | Status | Error | Fix Applied |
|-----|---------|--------|-------|-------------|
| 1st | api | ❌ FAILED | `404 Not Found` — no auth sent | Added `httpCredentials` to `api` project in `playwright.config.ts` |
| 2nd | api | ❌ FAILED | `404 Not Found` — wrong URL resolution | Normalized `API_BASE_URL` with trailing slash; removed leading `/` from endpoint paths in `bookstore.api.ts` |
| 3rd | api | ✅ PASSED | — | — |
| 1st | ui | ✅ PASSED | — | — |

---

## Assertions Validated

### API Smoke Test — `tests/api/books.api.smoke.spec.ts`
| # | Assertion | Expected | Actual | Result |
|---|-----------|----------|--------|--------|
| 1 | `GET books` returns HTTP status 200 | `200` | `200` | ✅ PASS |

### UI Smoke Test — `tests/ui/home.smoke.ui.spec.ts`
| # | Assertion | Expected | Actual | Result |
|---|-----------|----------|--------|--------|
| 1 | `body` element is visible after navigation | visible | visible | ✅ PASS |
| 2 | Page URL matches pattern `/127\.0\.0\.1:5000\|localhost:5000/` | match | match | ✅ PASS |

---

---

## Full Suite Run — /run-agents Workflow (Marzo 2026)

**Fecha:** Marzo 17-18, 2026  
**Workflow:** `/run-agents` (Planner → Generator → Healer → Full Run)

### UI Suite — `--project=ui --reporter=line`

**Command:**
```
npx playwright test --project=ui --reporter=line
```

**Result:**
```
24 passed (0 failed, 0 skipped)
Exit code: 0
```

**Status:** ✅ 24 PASSED

| Archivo | Tests | Estado |
|---|---|---|
| `tests/ui/home.smoke.ui.spec.ts` | 1 | ✅ |
| `tests/ui/book-details.ui.spec.ts` | 2 | ✅ |
| `tests/ui/cart.ui.spec.ts` | 9 | ✅ |
| `tests/ui/authors.ui.spec.ts` | 3 | ✅ |
| `tests/ui/categories.ui.spec.ts` | 3 | ✅ |
| `tests/ui/navigation.ui.spec.ts` | 2 | ✅ |
| `tests/ui/search.ui.spec.ts` | 4 | ✅ |

### Healer Fixes Aplicados

| Fix | Archivo(s) | Descripción |
|---|---|---|
| Dialog confirmation | `cart.ui.spec.ts` | Agregar `page.once("dialog", (dialog) => dialog.accept())` antes de clicks en Delete |
| Toast DOM wait | `cart.ui.spec.ts`, `categories.ui.spec.ts`, `navigation.ui.spec.ts` | Reemplazar `waitForResponse(/add_to_cart/)` por `page.getByText("Book added to cart!").waitFor({ state: "visible" })` |

### Smoke Suite — `--grep "@smoke" --reporter=line`

**Command:**
```
npm run test:smoke -- --reporter=line
```

**Result:**
```
2 passed (32.3s)
Exit code: 0
```

| Test | Proyecto | Estado |
|---|---|---|
| `GET /books - API is reachable @smoke` | api | ✅ |
| `home page loads successfully @smoke` | ui | ✅ |

---

## Windsurf Assisted Debugging

### Problem 1 — API returns `401 Unauthorized`
- **Detected by**: Windsurf ran `Invoke-WebRequest` probes against multiple API routes and identified the correct endpoint `/api/books` was returning `401`, not a connection error.
- **Root cause**: The Playwright `request` fixture was sending unauthenticated requests because `httpCredentials` were not configured.
- **Fix**: Windsurf added `httpCredentials` to the `api` project in `playwright.config.ts`, reading `ADMIN_USER` and `ADMIN_PASSWORD` from `.env`.

### Problem 2 — API still returns `404 Not Found` after auth fix
- **Detected by**: Windsurf analysed the URL resolution behaviour of Playwright's `APIRequestContext`.
- **Root cause**: Standard URL resolution discards the base path when a leading slash is used. With `baseURL = "http://127.0.0.1:5000/api"`, calling `request.get("/books")` resolved to `http://127.0.0.1:5000/books` instead of `http://127.0.0.1:5000/api/books`.
- **Fix**: Windsurf applied two changes:
  1. Normalized `API_BASE_URL` with a guaranteed trailing slash in `playwright.config.ts` using `.replace(/\/?$/, "/")`.
  2. Removed the leading `/` from all endpoint paths in `bookstore.api.ts` (e.g. `"/books"` → `"books"`).
- **Outcome**: URL resolves correctly to `http://127.0.0.1:5000/api/books`. Test passes ✅.
