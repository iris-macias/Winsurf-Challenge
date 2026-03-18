# Bookstore Automation Framework — Resumen de la Solución

**Fecha:** Marzo 2026  
**Asistente IA:** Cascade (Windsurf)  
**Modelo:** Claude Sonnet 4  
**Audiencia:** QA manual en transición a automation

---

## ¿Qué se construyó?

Un framework de automatización de tests completo y reutilizable para una aplicación Flask de librería (bookstore), usando **Playwright + TypeScript**. El framework cubre dos capas de testing:

### Capa UI — 24 tests en 7 archivos

| Archivo | Tests | Qué cubre |
|---|---|---|
| `tests/ui/home.smoke.ui.spec.ts` | 1 | La página principal carga correctamente |
| `tests/ui/book-details.ui.spec.ts` | 2 | Navegación a detalle de libro y botón "Back" |
| `tests/ui/cart.ui.spec.ts` | 9 | Carrito completo: agregar, eliminar, checkout, formulario, vacío |
| `tests/ui/authors.ui.spec.ts` | 3 | Agrupación por autor y navegación |
| `tests/ui/categories.ui.spec.ts` | 3 | Categorías, navegación y agregar al carrito |
| `tests/ui/navigation.ui.spec.ts` | 2 | Links de nav y contador del carrito entre páginas |
| `tests/ui/search.ui.spec.ts` | 4 | Búsqueda: resultados, case-insensitive, sin resultados |

### Capa API — 8 tests en 4 archivos

| Archivo | Tests | Qué cubre |
|---|---|---|
| `tests/api/books.api.smoke.spec.ts` | 1 | API accesible y autenticada |
| `tests/api/regression/` | 2 | Lista de libros y obtener libro por ID |
| `tests/api/known-bugs/` | 1 | Bugs confirmados (usa `test.fail()`) |
| `tests/api/bug-hunting/` | 4 | Edge cases: IDs inválidos, payloads malformados |

### Infraestructura adicional

- **Page Object Model** — 3 clases (`HomePage`, `BookDetailPage`, `CartPage`) en `src/pages/`
- **API Wrapper** — `BaseApi` + `BookstoreApi` en `src/api/`
- **Fixtures compartidas** — `src/fixtures/index.ts` con `api`, `homePage`, `cartPage`
- **Allure Reporting** — reporte HTML interactivo con historial por test
- **GitHub Actions CI/CD** — pipeline que corre tests en cada push + publica reporte en GitHub Pages
- **Playwright MCP** — integración para que la IA controle el browser en tiempo real
- **GitHub Copilot Agents** — Planner, Generator y Healer como `.agent.md` en `.github/agents/`

---

## Cómo ayudó Cascade — Modo Plan y Modo Code

### 🔵 Modo Plan (Planning Mode)

Cascade usa el modo Plan cuando la tarea requiere **analizar antes de actuar**. En este proyecto se usó para:

- **Gap analysis** — revisar qué escenarios del `specs/bookstore-app.md` no tenían test generado aún, y presentar la tabla con los 7 escenarios faltantes antes de crear ningún archivo
- **Audit de mecanismos Windsurf** — verificar estado de Rules, Workflows, Skills, Memories, MCP y DeepWiki, y producir el reporte antes de hacer cambios
- **Diagnóstico de fallos** — leer los errores de Playwright, identificar la causa raíz (ej. `waitForResponse` vs. sincronización DOM) y proponer el fix antes de editar el código
- **Estrategia de testing** — definir la estructura de carpetas, convenciones de naming, y el approach de Page Object Model

En modo Plan, Cascade **no edita archivos**. Sólo lee, analiza y guarda un artefacto `.md` en `C:\Users\imacias\.windsurf\plans\` para que el usuario revise y confirme antes de implementar.

### 🟢 Modo Code (Implementation Mode)

Una vez confirmado el plan, Cascade pasa a modo Code y ejecuta los cambios:

- **Scaffolding del framework** — creación de todos los archivos base (`playwright.config.ts`, `tsconfig.json`, `package.json`, `src/`, `tests/`)
- **Page Objects** — generación de `HomePage`, `BookDetailPage` y `CartPage` con locators y métodos de acción
- **Tests specs** — generación de todos los archivos `.spec.ts` con estructura `test.describe` + assertions
- **Fix de tests fallidos** — edición quirúrgica de los archivos afectados (ej. reemplazar `waitForResponse` por `waitFor toast`, agregar `page.once("dialog", ...)`)
- **Archivos de configuración** — `.github/workflows/playwright.yml`, `.windsurf/rules/*.md`, `.windsurf/workflows/*.md`, `SKILL.md`
- **Commits** — staging y commit de todos los cambios al repositorio Git

---

## Mecanismos Windsurf Implementados

### 📋 Plans
**Qué son:** Archivos Markdown que Cascade genera al analizar una tarea. Documentan el plan de acción antes de implementar.  
**Cómo se usan:** Cascade guarda el plan en `C:\Users\imacias\.windsurf\plans\`. El usuario lo revisa y confirma (o rechaza) antes de que Cascade empiece a editar.  
**En este proyecto:** 15 planes creados a lo largo de las sesiones (framework scaffold, reglas, MCP setup, agentes, fixes, etc.)

### 📏 Rules (`.windsurf/rules/`)
**Qué son:** Instrucciones permanentes que Cascade lee en cada sesión para mantener consistencia técnica.  
**Cómo se usan:** Se definen como archivos `.md` en `.windsurf/rules/`. Cascade las aplica automáticamente sin que el usuario las repita cada vez.  
**En este proyecto:** 4 reglas modulares:
- `stack-and-architecture.md` — Playwright + TS + POM + API wrapper
- `naming-conventions.md` — nombres de archivos, clases, métodos y tests
- `testing-conventions.md` — estructura de describes, tags, fixtures, assertions
- `debugging.md` — protocolo de diagnóstico cuando un test falla

### ⚡ Workflows (`.windsurf/workflows/`)
**Qué son:** Slash commands que ejecutan una secuencia de pasos predefinidos. El usuario escribe `/nombre` en el chat y Cascade ejecuta el workflow.  
**Cómo se usan:** Archivos `.md` en `.windsurf/workflows/` con pasos numerados.  
**En este proyecto:** 5 workflows:
- `/run-agents` — cadena Planner → Generator → Healer completa
- `/new-ui-test` — crear un nuevo test de UI siguiendo las convenciones
- `/new-api-test` — crear un nuevo test de API
- `/debug-failing-test` — protocolo de debugging paso a paso
- `/document-known-bug` — documentar un bug confirmado con `test.fail()`

### 🎯 Skills (`.windsurf/skills/`)
**Qué son:** Capacidades reutilizables que Cascade invoca automáticamente cuando detecta que la tarea lo requiere.  
**Cómo se usan:** Archivos en `.windsurf/skills/<nombre>/SKILL.md` con descripción e instrucciones.  
**En este proyecto:** 1 skill:
- `run-tests` — le indica a Cascade cómo verificar la app Flask, qué comando usar según el contexto (smoke, regression, UI, API), cómo interpretar resultados y qué hacer si hay fallos

### 🧠 Memories
**Qué son:** Contexto persistente que Cascade recuerda entre sesiones, sin necesidad de repetirlo en cada chat.  
**Cómo se usan:** Cascade las crea/actualiza automáticamente, o el usuario le pide que recuerde algo específico.  
**En este proyecto:** 4 memorias activas:
- **Entorno local** — URLs de la app Flask, credenciales de admin, directorio del proyecto
- **Perfil de usuario** — QA manual en transición a automation, necesita pasos detallados en español, ejemplos concretos
- **Arquitectura del framework** — Stack, patrón POM, convención de known-bugs, estructura de carpetas
- **Resumen del proyecto** — Proyectos Playwright (ui/api), ubicaciones clave de código, artefactos de reglas

---

## Problems & Blockers Encontrados

### 1. API retorna `401 Unauthorized`
- **Causa raíz:** El fixture `request` de Playwright no enviaba credenciales porque `httpCredentials` no estaba configurado en `playwright.config.ts`
- **Fix:** Agregar `httpCredentials: { username, password }` al proyecto `api` en `playwright.config.ts`, leyendo los valores desde `.env`

### 2. API retorna `404 Not Found` (después de corregir el 401)
- **Causa raíz:** Playwright resuelve URLs de forma estándar — si `baseURL = "http://host/api"` y la llamada usa `"/books"` (con slash inicial), la URL resulta `http://host/books` (descarta el path base)
- **Fix:** Dos cambios coordinados: agregar trailing slash al `API_BASE_URL` en `playwright.config.ts`, y quitar el slash inicial de todos los paths en `bookstore.api.ts` (`"/books"` → `"books"`)

### 3. Tests de carrito con timeout (`waitForResponse`)
- **Causa raíz:** `page.waitForResponse(/add_to_cart/)` espera una respuesta de red específica. Si la red es lenta o el request ya se completó antes del `await`, el test falla con timeout de 60s
- **Fix:** Reemplazar con `page.getByText("Book added to cart!").waitFor({ state: "visible" })` — espera la confirmación visual en el DOM, que es más robusto y no depende del timing de red

### 4. Dialog de confirmación no manejado en tests de delete
- **Causa raíz:** El botón "Delete" del carrito dispara un `window.confirm()` nativo del browser. Playwright no lo acepta automáticamente — el test quedaba colgado
- **Fix:** Agregar `page.once("dialog", (dialog) => dialog.accept())` justo antes del click en el botón de delete

### 5. Flask app se cae durante la suite completa
- **Causa raíz:** La app Flask (modo desarrollo) es de un solo hilo. Bajo carga de muchos tests concurrentes accediendo simultáneamente, crashea por condiciones de carrera
- **Fix:** Reinicio manual de la app. Mitigación a futuro: reducir concurrencia o usar `test.describe.configure({ mode: "serial" })` en suites de carrito

### 6. Git HEAD apuntaba a rama inválida (`.invalid`)
- **Causa raíz:** El archivo `.git/HEAD` contenía `ref: refs/heads/.invalid` — nombre de rama inválido generado por la herramienta que inicializó el repo. Los commits fallaban con `fatal: unable to resolve HEAD`
- **Fix:** Editar directamente `.git/HEAD` para cambiar `.invalid` → `main`

### 7. DeepWiki y Skills no activables desde código
- **Causa raíz:** Ambas features son configuración de UI de Windsurf, no archivos del repositorio. No se pueden activar programáticamente desde Cascade
- **Workaround:** Documentar los pasos manuales; para Skills se creó el archivo `SKILL.md` que funciona en paralelo con la activación de UI

---

## Estimación de Tiempo para Recrear el Framework

| Fase | Descripción | Tiempo estimado con IA |
|---|---|---|
| **Scaffold básico** | `playwright.config.ts`, `package.json`, `tsconfig.json`, `.env.example`, estructura de carpetas | 15-30 min |
| **API layer** | `BaseApi` + `BookstoreApi` + test smoke de API | 20-30 min |
| **Page Objects** | `HomePage`, `BookDetailPage`, `CartPage` | 30-45 min |
| **Test suites UI** | 7 archivos con 24 tests | 60-90 min |
| **Test suites API** | 4 archivos con 8 tests | 30-45 min |
| **CI/CD + Allure** | GitHub Actions workflow + configuración de Allure | 20-30 min |
| **Windsurf mechanisms** | Rules (4) + Workflows (5) + Skills (1) + Memories | 45-60 min |
| **MCP + Agents** | Configuración MCP + `.github/agents/` con Planner/Generator/Healer | 20-30 min |
| **Debugging y fixes** | Iteración healer para tests que fallan | 30-60 min |
| **Total** | | **~4-6 horas** |

> Sin asistencia de IA, el mismo framework tomaría **2-4 semanas** para un QA manual aprendiendo Playwright desde cero.

---

## Prompts para Recrear el Framework desde Cero

Los siguientes prompts, ejecutados en orden, reproducen el framework completo en Windsurf:

### Prompt 1 — Scaffold del framework
```
Crea un framework de automatización de tests para una app web Flask de librería.
Stack: Playwright + TypeScript. Node >= 20. Patrón Page Object Model.
Dos proyectos Playwright: "ui" (Desktop Chrome) y "api" (HTTP Basic Auth).
Estructura de carpetas: src/pages/, src/api/, src/fixtures/, src/data/, tests/ui/, tests/api/.
URLs desde .env: UI_BASE_URL, API_BASE_URL, ADMIN_USER, ADMIN_PASSWORD.
Incluir playwright.config.ts, tsconfig.json, package.json y .env.example.
```

### Prompt 2 — API wrapper
```
Crea un API wrapper para el bookstore. 
BaseApi en src/api/base.api.ts con métodos get/post/put/patch/delete que wrapean APIRequestContext.
BookstoreApi en src/api/bookstore.api.ts extendiendo BaseApi, con métodos: getBooks, getBook(id), createBook, updateBook(id), deleteBook(id).
Endpoints base: GET /books, GET /books/:id, POST /books, PUT /books/:id, DELETE /books/:id.
```

### Prompt 3 — Page Objects UI
```
Crea Page Objects para las siguientes páginas del bookstore:
1. HomePage (src/pages/home.page.ts): locators para el heading, lista de libros, método goto() e isLoaded(). Método clickFirstBook() que retorna el título del libro clickeado.
2. BookDetailPage (src/pages/book-detail.page.ts): locators para heading (h1), summary, authors, pages, backLink. Método isLoaded().
3. CartPage (src/pages/cart.page.ts): locators para heading, cartNavLink (data-testid="cart-menu"), cartRows (table tbody tr), totalAmount, emailInput, addressInput, creditCardInput, expirationInput, securityCodeInput, deliveryTypeSelect, purchaseHeading, purchaseButton, deleteButtons. Métodos goto() e isLoaded().
No agregar expect() dentro de los Page Objects — las assertions van en los specs.
```

### Prompt 4 — Test suites de UI
```
Crea los siguientes archivos de test UI usando los Page Objects existentes:
- tests/ui/home.smoke.ui.spec.ts: 1 test @smoke — verifica que la home page carga
- tests/ui/book-details.ui.spec.ts: 2 tests @regression — navegar a detalle de libro, link "Back to Books"
- tests/ui/cart.ui.spec.ts: tests @critical @regression — agregar libro, ver en carrito, formulario de compra, carrito vacío, eliminar libro, dropdown delivery, botón comprar. Usar test.describe.configure({ mode: "serial" }). Usar page.getByText("Book added to cart!").waitFor({ state: "visible" }) para confirmar add to cart. Usar page.once("dialog", (dialog) => dialog.accept()) antes de clicks en delete.
- tests/ui/authors.ui.spec.ts: 3 tests @regression — agrupación por autor
- tests/ui/categories.ui.spec.ts: 3 tests @regression — categorías y navegación
- tests/ui/navigation.ui.spec.ts: 2 tests @regression — links de nav y contador carrito
- tests/ui/search.ui.spec.ts: 4 tests @regression — búsqueda, case-insensitive, sin resultados
```

### Prompt 5 — Test suites de API
```
Crea los siguientes archivos de test API usando BookstoreApi:
- tests/api/books.api.smoke.spec.ts: 1 test @smoke — GET /books retorna 200
- tests/api/regression/books.api.regression.spec.ts: 2 tests @regression — lista con al menos 1 libro, obtener libro por ID
- tests/api/known-bugs/books.api.known-bugs.spec.ts: placeholder con test.fail() y convención "BUG-001: descripción"
- tests/api/bug-hunting/books.api.bug-hunting.spec.ts: 4 tests @bug-hunting — ID inexistente (404), ID inválido (400/404), POST sin campos (400), POST con título vacío (400)
```

### Prompt 6 — CI/CD + Allure
```
Agrega:
1. GitHub Actions workflow en .github/workflows/playwright.yml que: corra en push/PR a main y develop, inicie la app Flask (Python), instale deps, corra todos los tests, suba HTML report y allure-results como artifacts (14 días), y publique Allure en GitHub Pages en push a main.
2. Allure reporting: instalar allure-playwright y allure-commandline. Configurar en playwright.config.ts. Agregar scripts npm: report:allure:generate, report:allure:open, report:allure.
```

### Prompt 7 — Mecanismos Windsurf
```
Configura los mecanismos de Windsurf para este proyecto:

Rules (.windsurf/rules/):
- stack-and-architecture.md: Stack Playwright+TS, patrón POM, API wrapper, fixtures
- naming-conventions.md: nombres de archivos .page.ts, .api.ts, .spec.ts, clases y métodos
- testing-conventions.md: test.describe, tags @smoke/@regression/@critical, assertions en specs no en POs
- debugging.md: protocolo cuando un test falla (aislar, leer error, revisar snapshot/trace, fix mínimo)

Workflows (.windsurf/workflows/):
- /run-agents: Planner → Generator → Healer chain completa
- /new-ui-test: crear nuevo test UI siguiendo convenciones
- /new-api-test: crear nuevo test API
- /debug-failing-test: debug paso a paso
- /document-known-bug: documentar bug con test.fail()

Skills (.windsurf/skills/run-tests/SKILL.md): instrucciones para verificar Flask app, correr tests por tipo, interpretar resultados, actuar en fallos.

Memories: guardar entorno local (URLs, credenciales), perfil de usuario (QA manual → automation), arquitectura del framework.
```

### Prompt 8 — Playwright Agents (/run-agents)
```
Ejecuta el workflow /run-agents:
1. Verifica que la app Flask esté corriendo en http://127.0.0.1:5000
2. Corre el Planner para identificar escenarios no cubiertos en specs/bookstore-app.md
3. Corre el Generator para crear los test stubs de los escenarios nuevos
4. Corre la suite completa de UI: npx playwright test --project=ui --reporter=line
5. Si hay fallos, corre el Healer para diagnosticar y reparar cada uno
6. Verifica que la suite completa pase (0 failures)
7. Commitea todos los cambios
```
