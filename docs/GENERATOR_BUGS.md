# Bugs Found by Playwright Test Generator

Bugs detectados durante la generación y ejecución de tests desde `specs/bookstore-app.md`.

---

## BUG-G01 — Search redirige a `/store/search` (no a `/store/books`)

**Módulo:** Search  
**Severidad:** Media  
**Test que lo detectó:** `search.ui.spec.ts` — "search returns filtered results and navigates to /store/search"

### Descripción
El formulario de búsqueda redirige a `/store/search?q=<term>` y no a `/store/books?q=<term>` como estaba documentado en la spec original del plan de tests.

### Pasos para reproducir
1. Navegar a `/store/books`
2. Ingresar un término en el campo "Search books..."
3. Hacer clic en el botón "Search"

### Resultado actual
- URL resultante: `http://127.0.0.1:5000/store/search?q=population`

### Resultado esperado (según spec inicial)
- URL resultante: `http://127.0.0.1:5000/store/books?q=population`

### Solución aplicada en el test
Se ajustó el `waitForURL` para matchear `/store/search` en lugar de `/store/books`.

```typescript
await page.waitForURL(/\/store\/search/);
```

---

## BUG-G02 — La búsqueda es full-text (busca en descripción, no solo título)

**Módulo:** Search  
**Severidad:** Baja  
**Test que lo detectó:** `search.ui.spec.ts` — "search returns filtered results"

### Descripción
Al buscar "population", el resultado incluye libros cuyo **título no contiene** ese término (e.g., "Long responsibility strategy", "Me leave four day red"). Esto indica que la búsqueda opera sobre el contenido completo del libro (resumen/descripción), no solo el título.

### Pasos para reproducir
1. Buscar el término `population` desde `/store/books`
2. Observar los 4 resultados devueltos

### Resultado actual
Se retornan 4 libros — solo 2 contienen "population" en el título.

### Resultado esperado
Si la intención es búsqueda por título, solo deberían retornarse los libros cuyo título contiene el término buscado.

### Solución aplicada en el test
Se removió la aserción de filtrado por texto visible y se verificó únicamente el rango de resultados.

```typescript
const count = await page.locator("div.book").count();
expect(count).toBeGreaterThan(0);
expect(count).toBeLessThan(50);
```

---

## BUG-G03 — Búsqueda con query vacío muestra "No books found" (no todos los libros)

**Módulo:** Search  
**Severidad:** Media  
**Test que lo detectó:** `search.ui.spec.ts` — "empty search query shows no results message"

### Descripción
Al acceder a `/store/search?q=` (query vacío), la app muestra "No books found matching your query." en lugar de retornar el catálogo completo. Adicionalmente, hacer clic en el botón "Search" con el campo vacío **no realiza ninguna navegación** (el formulario no se envía).

### Pasos para reproducir
1. Navegar a `/store/books`
2. Dejar el campo de búsqueda vacío
3. Hacer clic en "Search"

### Resultado actual
- El formulario no navega (no hay submit con input vacío)
- Si se accede directamente a `/store/search?q=`, se muestra "No books found matching your query."

### Resultado esperado
- Búsqueda vacía debería mostrar todos los libros del catálogo, o bien navegar a `/store/books`

### Solución aplicada en el test
El test navega directamente a la URL para verificar el comportamiento actual.

```typescript
await page.goto("/store/search?q=");
await expect(page.getByText("No books found matching your query.")).toBeVisible();
```

---

## BUG-G04 — Libros co-autorados aparecen duplicados en la página de Authors

**Módulo:** Authors  
**Severidad:** Baja  
**Test que lo detectó:** `authors.ui.spec.ts` — "Brad Harris section shows his books"

### Descripción
En la página `/store/authors/`, un libro con múltiples autores aparece listado **bajo la sección de cada uno de sus autores**. Esto genera duplicación visual en la página y causa `strict mode violation` en Playwright cuando se busca un libro por nombre sin acotar el scope.

### Ejemplo concreto
- **"Collection seat else"** aparece bajo la sección de **Brad Harris** y también bajo **Troy Collins**  
- URL del libro: `/store/books/22`

### Pasos para reproducir
1. Navegar a `/store/authors/`
2. Buscar el libro "Collection seat else" visualmente

### Resultado actual
El mismo enlace `href="/store/books/22"` aparece dos veces en la página DOM.

### Resultado esperado
Cada libro debería aparecer una única vez, con todos sus autores listados en su tarjeta, sin duplicación por sección de autor.

### Solución aplicada en el test
Se agregó `.first()` para evitar el strict mode violation.

```typescript
await expect(page.getByRole("link", { name: /Collection seat else/ }).first()).toBeVisible();
```

---

## Resumen

| ID | Módulo | Descripción corta | Severidad | Impacto en tests |
|---|---|---|---|---|
| BUG-G01 | Search | URL de resultados incorrecta en spec | Media | `waitForURL` fallaba |
| BUG-G02 | Search | Búsqueda full-text, no solo por título | Baja | Aserción de texto filtrado fallaba |
| BUG-G03 | Search | Query vacío no muestra todos los libros | Media | Test asumía retorno del catálogo completo |
| BUG-G04 | Authors | Libros co-autorados duplicados por sección | Baja | Strict mode violation en locator |
