# Windsurf Evidence

## API Base Debugging
Windsurf generated the initial API testing layer for Playwright.

During execution of the first API smoke test, the test failed with 404.

Windsurf identified and resolved two issues:
1. Environment/auth values were not correctly available to Playwright workers.
2. API endpoint paths used leading slashes, causing incorrect URL resolution against the API base URL.

Fixes applied:
- API_BASE_URL normalized with trailing slash in Playwright config.
- API client endpoint paths changed from `/books` to `books`.

Outcome:
- API test base became stable and reusable.
- A real debugging example was captured as evidence of AI-assisted development.