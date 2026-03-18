---
description: Folder structure, architecture patterns, Page Objects, API clients, and environment configuration
alwaysApply: true
---

## Folder Structure

Every file must live in the correct folder. Do not place test logic in `src/` or source helpers inside `tests/`.

```
bookstore-automation-framework-macias/
├── src/
│   ├── api/          ← API client classes (BaseApi, BookstoreApi)
│   ├── data/         ← Reusable test data (static payloads, constants)
│   ├── fixtures/     ← Playwright custom fixtures
│   ├── pages/        ← Page Object classes (one file per page)
│   └── utils/        ← Generic helper functions
├── tests/
│   ├── ui/           ← UI spec files (*.ui.spec.ts)
│   └── api/
│       ├── *.api.smoke.spec.ts   ← Smoke: API is reachable
│       ├── regression/           ← Expected behaviour regression tests
│       ├── known-bugs/           ← Documented bugs (test.fail())
│       └── bug-hunting/          ← Active investigation of unexpected behaviour
├── specs/            ← Business specifications (Markdown, not test code)
├── docs/             ← Project documentation
├── .env              ← Local environment variables (never commit secrets)
├── .env.example      ← Template with all required variables (safe to commit)
└── playwright.config.ts  ← Global configuration, reporters, projects
```

- One Page Object file per application page — no shared "mega" page files
- One spec file per feature or concern — keep specs focused
- Data used by multiple specs goes into `src/data/`, not duplicated in spec files
- Never import from `tests/` inside `src/` — the dependency direction is `tests → src`, never the reverse

---

## Page Object Naming and Responsibilities

### Naming

- Class name = page name + `Page` → `HomePage`, `BookDetailPage`, `CartPage`
- File name = kebab-case equivalent → `home.page.ts`, `book-detail.page.ts`, `cart.page.ts`

### A Page Object SHOULD

- Declare all locators for that page as `readonly` properties in the constructor
- Expose action methods that represent user interactions (`goto()`, `clickFirstBook()`, `addToCart()`)
- Expose a state method `isLoaded()` that waits for the page to be ready
- Return values when needed (e.g., `clickFirstBook()` returns the book title as a string)

### A Page Object SHOULD NOT

- Contain `expect()` assertions — assertions belong in the spec
- Contain business logic or test data
- Navigate to pages other than its own

```ts
// ✅ Correct structure
export class HomePage {
  readonly page: Page;
  readonly firstBookLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.firstBookLink = page.locator("div.book a").first();
  }

  async goto() { await this.page.goto("/"); }
  async isLoaded() { await this.page.locator("body").waitFor({ state: "visible" }); }
  async clickFirstBook(): Promise<string> {
    const title = await this.firstBookLink.locator("div.title").innerText();
    await this.firstBookLink.click();
    return title;
  }
}
```

---

## API Client Responsibilities

### Structure

- `src/api/base.api.ts` → `BaseApi`: wraps `APIRequestContext` with protected methods (`get`, `post`, `put`, `patch`, `delete`)
- `src/api/bookstore.api.ts` → `BookstoreApi extends BaseApi`: exposes one method per API endpoint

### Rules

- Every API endpoint the tests consume must have a dedicated method in `BookstoreApi`
- Specs **never** call `request.get()`, `request.post()`, etc. directly — always use the API client
- API client methods return `Promise<APIResponse>` — no parsing or assertions inside the client
- New endpoints follow the existing pattern: one method, named after the HTTP action + resource

```ts
// ✅ In spec — correct
const api = new BookstoreApi(request);
const response = await api.getBook(1);
expect(response.status()).toBe(200);

// ❌ In spec — incorrect
const response = await request.get("books/1");
```

---

## Environment Variable Usage

- All URLs, credentials, and environment-specific values must come from environment variables via `.env`
- **Never hardcode** base URLs, usernames, passwords, or API keys in source code or test files
- Access variables through `process.env.VARIABLE_NAME` — always provide a fallback with `??` for non-critical values
- The `.env` file is gitignored — use `.env.example` to document required variables without values
- The `playwright.config.ts` distributes env vars to the correct projects — do not replicate this configuration in individual specs

```ts
// ✅ Correct
baseURL: process.env.API_BASE_URL?.replace(/\/?$/, "/"),
username: process.env.ADMIN_USER ?? "",

// ❌ Incorrect
baseURL: "http://localhost:8000/api/",
username: "admin",
```
