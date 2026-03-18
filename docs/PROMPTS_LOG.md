# Prompts Log — Bookstore Automation Framework Session

> All prompts submitted during the Windsurf AI-assisted development session on 2026-03-06.

---

## Prompt 1 — Playwright Configuration

> Generate a professional Playwright configuration file for a reusable automation testing framework using TypeScript.
>
> Requirements:
> - Load environment variables using dotenv.
> - Use UI_BASE_URL from the .env file as baseURL.
> - Enable parallel execution.
> - retries: 1
> - trace: "on-first-retry"
> - screenshot: "only-on-failure"
> - video: "retain-on-failure"
> - reporter: html
> - Support both UI tests and API tests.
> - Keep the configuration simple and stable.
>
> Return the full content of playwright.config.ts.

**Outcome:** `playwright.config.ts` created with dotenv, parallel execution, retries, artifact settings, HTML reporter, and two projects (`ui`, `api`).

---

## Prompt 2 — API Testing Base Layer

> Create the base API testing layer for a reusable Playwright + TypeScript automation framework.
>
> Context:
> - I am building an automation framework for a Flask Bookstore application running locally.
> - UI base URL: http://127.0.0.1:5000
> - API base URL: http://127.0.0.1:5000/api
> - The framework must be reusable, maintainable, and suitable for a QA challenge.
> - I am a Manual QA, so keep the solution clear and simple but professional.
>
> Goal: Design the base structure for API testing using Playwright request context.
>
> Requirements:
> 1. Create a reusable API client base.
> 2. Create a Bookstore API client class under src/api.
> 3. Keep the design clean and scalable.
> 4. Use environment variables for API_BASE_URL.
> 5. Prepare the framework so later we can add:
>    - regression API tests
>    - known bug API tests
>    - bug hunting API tests
> 6. Create one initial API smoke test that validates the API is reachable and returns a successful response.
> 7. Use TypeScript.
> 8. Keep the implementation simple and stable.

**Outcome:** `src/api/base.api.ts`, `src/api/bookstore.api.ts`, and `tests/api/books.api.smoke.spec.ts` created. `playwright.config.ts` updated with `API_BASE_URL` for the api project.

---

## Prompt 3 — API Test Failure Debugging

> I executed this but failed, how can I proceed?

**Context:** `npx playwright test --project=api` returned exit code 1 with `404 Not Found`.

**Outcome:** Two bugs identified and fixed:
1. **401 Unauthorized** — `httpCredentials` added to `playwright.config.ts` using `.env` credentials.
2. **404 Not Found** — `API_BASE_URL` normalized with trailing slash; endpoint paths in `bookstore.api.ts` changed from `/books` to `books`. Test passed ✅.

---

## Prompt 4 — Session Summary

> Can you say me the steps executed until now?

**Outcome:** Chronological summary of all 9 steps delivered verbally in chat.

---

## Prompt 5 — Save Steps to Docs

> Can you save it in docs please.

**Outcome:** `docs/SESSION_STEPS.md` created with all steps at that point.

---

## Prompt 6 — Run UI Test

> Can run the test ui?

**Outcome:** `npx playwright test --project=ui` executed. ✅ `1 passed` — `home page loads successfully` (24.6s).

---

## Prompt 7 — Enhance Execution Evidence

> Please add Assertions Validated and the Windsurf assisted debugging.

**Outcome:** `docs/TEST_EXECUTION_EVIDENCE.md` updated with two new sections: **Assertions Validated** (per-test assertion tables) and **Windsurf Assisted Debugging** (root cause + fix for both bugs).

---

## Prompt 8 — Completeness Check

> Please check if my second prompt is complete, verify if known bug and bug hunting is done.

**Outcome:** Gap identified — regression, known-bug, and bug-hunting scaffolds were missing. Three new files created:
- `tests/api/regression/books.api.regression.spec.ts`
- `tests/api/known-bugs/books.api.known-bugs.spec.ts`
- `tests/api/bug-hunting/books.api.bug-hunting.spec.ts`

Second prompt confirmed 100% complete ✅.

---

## Prompt 9 — Update Session Steps

> Please update the session steps.md.

**Outcome:** `docs/SESSION_STEPS.md` updated with steps 10–16 covering UI test executions, evidence file creation, gap analysis, and the three new test scaffolds.

---

## Prompt 10 — Save Prompts Log

> Please save the prompts in a new md docs.

**Outcome:** This file — `docs/PROMPTS_LOG.md` — created with all prompts and outcomes logged.

---

## Prompt 11 — Optimized MCP Installation Prompt *(reusable template)*

> **Context:** This prompt was engineered after a failed MCP installation process that required 6+ debugging iterations. Use this exact prompt in the future to avoid repeating those errors.

---

### Prompt Template — Copy and use as-is

```
Role: You are a senior DevOps and QA automation engineer with deep expertise in
Windsurf IDE, MCP (Model Context Protocol), Node.js on Windows, and Playwright.

Context:
- OS: Windows 10/11 x64
- IDE: Windsurf (CURRENT VERSION — check via Help → About before starting)
- Project: Playwright + TypeScript automation framework
- Node.js is installed at: C:\Program Files\nodejs\
- The project is located at: [YOUR PROJECT PATH]

Task:
I want to install and activate the Playwright MCP server in Windsurf so that
Cascade (the AI) can control a real browser during sessions.

Before doing anything, you MUST:
1. Ask me to go to Help → About and paste the exact Windsurf version
2. Search your knowledge for how MCP is configured in THAT specific version
3. Determine whether my version uses:
   a) MCP Marketplace UI → install via the Cascade panel, no manual config needed
   b) Manual mcp_config.json → edit the file directly using safe methods
   c) Another method introduced in newer versions → adapt accordingly
4. Always check if the MCP Marketplace is accessible FIRST before touching any file
   (Cascade panel → ... menu → scroll to bottom → look for MCP section)
5. If unsure which method applies, prefer the UI/Marketplace approach and
   only fall back to manual config if the UI method is unavailable

If MCP Marketplace is available:
- Guide me step by step to open it
- Install "Playwright" (Official) from Available MCPs
- Verify the green dot and tool count appear in the Cascade panel
- Do NOT edit any config files manually — the Marketplace handles that

If manual config is required (fallback only):
- Use ONLY the .NET WriteAllLines method with UTF-8 no-BOM encoding
- NEVER use PowerShell Set-Content or ConvertTo-Json for JSON files
- Use npx.cmd (not npx) or the full absolute path to node.exe
- Validate the JSON with ConvertFrom-Json before saving
- Do NOT add anything to Windsurf's settings.json
- The config file path is: C:\Users\[USERNAME]\.codeium\windsurf\mcp_config.json
- The correct minimal starting content is: { "mcpServers": {} }

Windows-specific rules you must always follow:
- Never use plain "npx" as a command — use "npx.cmd" or full path
- Always double-escape backslashes in JSON paths: C:\\Program Files\\...
- Always write JSON files with UTF-8 encoding WITHOUT BOM
- Always restart Windsurf after any config file change
- Never modify settings.json at AppData\Roaming\Windsurf\User\settings.json
  for MCP purposes — it conflicts with the Marketplace

After installation, verify by:
1. Checking the Cascade panel for "● mcp-playwright  22" with green dot
2. Asking me to navigate to a URL with the browser tool to confirm it works

Audience: I am a Manual QA engineer transitioning into automation.
Keep explanations clear and step-by-step. Confirm each step before proceeding.
```

---

### Why each element of the prompt matters

| Element | Why it matters |
|---|---|
| **Role definition** | Sets the AI's expertise level — prevents generic answers that ignore Windows/IDE specifics |
| **OS + IDE version — detected at runtime** | The version changes the entire approach — hardcoding a version number makes the prompt stale after any Windsurf update |
| **"Ask for version before acting"** | The #1 mistake was assuming the manual config approach without checking if a UI method existed — forces AI to adapt to the actual installed version |
| **"Do NOT edit config files"** | Prevents the cascading JSON errors that occurred from manual edits |
| **Windows-specific rules block** | Addresses all 6 errors encountered: `npx` vs `npx.cmd`, backslash escaping, BOM encoding, settings.json conflict |
| **Fallback section** | Gives precise technical instructions only if Marketplace fails |
| **Verification step** | Confirms success before the session continues — avoids assuming it worked |
| **Audience note** | Ensures explanations are beginner-friendly and confirm each step |

---

### Errors this prompt prevents

| Error from original session | How this prompt prevents it |
|---|---|
| Used manual config when Marketplace existed | "Ask for version before acting" + "prefer Marketplace if available" |
| `npx` not found on Windows | "Never use plain npx" rule in Windows block |
| JSON invalid (unescaped backslashes) | "Use .NET WriteAllLines only" + backslash rule |
| BOM encoding broke JSON parser | "UTF-8 without BOM" explicitly required |
| `settings.json` conflict blocked Marketplace | "Never modify settings.json" rule |
| Restarting Windsurf forgotten | "Always restart after config change" |

---

## Sesión 2 — Cart UI Tests con MCP (Marzo 9, 2026)

### Prompts de esta sesión

---

### Prompt S2-1 — Cart Page Object y tests del carrito

```
Usando los selectores que el MCP detectó en vivo del DOM de la app, creá:
- src/pages/cart.page.ts con los locators reales
- tests/ui/cart.ui.spec.ts con 3 tests:
  1. Agregar un libro actualiza el contador del carrito
  2. El carrito muestra el libro que fue agregado
  3. El formulario de compra aparece cuando hay items en el carrito
```

**Outcome:** `cart.page.ts` y `cart.ui.spec.ts` creados. 3 tests pasando.

**Aprendizajes clave:**
- Los selectores se obtuvieron directamente del MCP en tiempo real — sin adivinar ni inspeccionar el HTML manualmente
- El endpoint `POST /store/cart/add_to_cart` fue detectado también con el MCP via network requests

---

### Prompt S2-2 — Test: los 3 libros más baratos al carrito

```
Agregá un caso de prueba que entre a la app, busque entre los libros
los 3 más baratos y los agregue al carrito.
```

**Outcome:** test híbrido API + UI creado y pasando. Usa `GET /api/books` para obtener precios, ordena en memoria, luego navega la UI para agregar cada libro.

**Por qué híbrido:** los precios no están visibles en el listado de la app — solo en la API y en páginas de detalle individuales.

---

### Prompt S2-3 — Screenshots como evidencia de bugs

```
Ejecutá de nuevo el caso de prueba de los 3 libros más baratos
pero agregá tomar un screenshot que pueda ser usado como evidencia
en el reporte de esos bugs.
```

**Outcome:** 8 screenshots guardados en `docs/screenshots/cheapest-3-books/` con nombres descriptivos que incluyen el precio, el ID del libro y el momento del flujo.

---

### Problemas resueltos en esta sesión

| # | Problema | Solución en el test | Causa en la app |
|---|---|---|---|
| 1 | Race condition AJAX — carrito vacío al navegar muy rápido | `page.waitForResponse(/add_to_cart/)` | Frontend no espera confirmación antes de actualizar UI |
| 2 | `getByLabel('Email:')` falla — formulario sin `<label>` | `getByRole('textbox', { name: 'Email:' })` | Form usa `<div>` en lugar de `<label for="...">` |
| 3 | Flakiness por 3 workers paralelos contra Flask single-thread | `test.describe.configure({ mode: 'serial' })` | Flask dev server corre con 1 solo hilo |
| 4 | Precios no visibles en el listado de libros | Test híbrido API + UI | Precio ausente en las cards del listado |

---

### Patrones aprendidos en esta sesión

#### Patrón 1 — Sync point con `waitForResponse`
Para cualquier acción AJAX, registrar el listener **antes** del click:
```typescript
const response = page.waitForResponse(/endpoint/);
await page.getByText("ACCIÓN").click();
await response; // espera el 200 OK
```
> Si el listener se registra después del click, la respuesta puede llegar antes de que Playwright empiece a escuchar.

#### Patrón 2 — `getByRole` cuando `getByLabel` falla
```typescript
// Cuando el formulario no usa <label for="...">
page.getByRole("textbox", { name: "Email:" })     // ✅
page.getByLabel("Email:")                          // ❌ si usa <div>
```

#### Patrón 3 — Test híbrido API + UI
```typescript
// 1. API: obtener y procesar datos (rápido, sin UI)
const apiCtx = await playwrightRequest.newContext({ ... });
const books = await (await apiCtx.get("books")).json();
const cheapest3 = [...books].sort((a, b) => a.price - b.price).slice(0, 3);

// 2. UI: verificar comportamiento con datos reales
for (const book of cheapest3) {
  await page.goto(`/store/books/${book.id}`);
  // ...interacción UI
}
```
> Usar la API para recolectar datos que la UI no expone directamente. Mantener el UI solo para lo que importa verificar.

#### Patrón 4 — Screenshots de evidencia con nombres autodescriptivos
```typescript
await page.screenshot({
  path: `docs/screenshots/${testName}/01-book-detail-${book.id}-price-$${book.price}.png`,
});
```
> Incluir el contexto en el nombre del archivo (ID, precio, momento del flujo) para que la evidencia sea útil sin abrir cada imagen.
