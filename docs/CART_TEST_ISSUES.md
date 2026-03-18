# Cart UI Tests — Problemas y Soluciones

**Archivo de test:** `tests/ui/cart.ui.spec.ts`  
**Page Object:** `src/pages/cart.page.ts`  
**Fecha:** Marzo 2026

> **Nota importante:** todas las soluciones descritas en este documento son **workarounds aplicados en el código de los tests**, no cambios en el código de la aplicación. Donde corresponde, se indica también la solución que debería aplicarse en la app para eliminar el problema de raíz.

---

## Problema 1 — `locator('table')` no encontrado (carrito vacío)

### Síntoma
```
Error: expect(locator).toContainText(expected) failed
Locator: locator('table')
Expected substring: "Remain call anyone"
Error: element(s) not found
```

### Causa
El test navegaba al carrito **inmediatamente** después de hacer click en ADD TO CART, sin esperar a que el servidor confirmara la operación. ADD TO CART es una llamada AJAX asíncrona. Cuando la página del carrito se cargaba, el servidor aún no había registrado el libro, por lo que la tabla aparecía vacía o directamente no existía.

### Primer intento fallido
Esperar que el contador del nav se actualizara a `(1)`:
```typescript
await page.getByText("ADD TO CART").click();
await expect(cartPage.cartNavLink).toContainText("(1)"); // ❌ flaky
```
El contador se actualiza vía JavaScript *después* del response, a veces más lento que el timeout de 5s.

### Segundo intento fallido
Esperar la notificación toast `"Book added to cart!"`:
```typescript
await page.getByText("ADD TO CART").click();
await expect(page.getByText("Book added to cart!")).toBeVisible(); // ❌ flaky
```
El toast aparece y desaparece en menos de 2 segundos. Si la UI ya lo había ocultado antes del `expect`, la aserción fallaba con "element not found".

### Solución aplicada en el test ✅
Usar `waitForResponse` para interceptar la respuesta HTTP del endpoint `POST /store/cart/add_to_cart`. El response de red es el evento más temprano y confiable que confirma que el servidor procesó la acción.

```typescript
// tests/ui/cart.ui.spec.ts
const addToCartResponse = page.waitForResponse(/add_to_cart/);
await page.getByText("ADD TO CART").click();
await addToCartResponse; // espera el 200 OK antes de continuar
```

### Solución recomendada en la app ⚠️
El frontend podría deshabilitar el botón ADD TO CART mientras el request está en curso y solo actualizar el contador una vez confirmado el response. Esto eliminaría la necesidad del `waitForResponse` en los tests y haría la UI más robusta para el usuario final.

> **Regla general:** ante acciones AJAX, usar `waitForResponse` como sync point en lugar de verificar elementos de UI que pueden desaparecer o actualizarse con delay.

---

## Problema 2 — `getByLabel('Email:')` no encontrado

### Síntoma
```
Error: expect(locator).toBeVisible() failed
Locator: getByLabel('Email:')
Error: element(s) not found
```

### Causa
El formulario de compra del carrito **no usa elementos `<label>` HTML estándar**. Usa `<div>` con texto para los títulos de cada campo. Playwright's `getByLabel()` busca asociaciones `<label for="...">`, `aria-label` o `aria-labelledby` — ninguna de las cuales existe en este formulario.

Estructura real del DOM (detectada con MCP):
```
- generic: "Email:"        ← <div>, no <label>
- textbox "Email:"         ← <input> con accessible name derivado del div adyacente
```

### Solución aplicada en el test ✅
Usar `getByRole('textbox', { name: '...' })` que busca por **accessible name** del elemento, independientemente de cómo esté implementada la asociación en el HTML:

```typescript
// src/pages/cart.page.ts

// ❌ No funciona — requiere <label for="..."> en el HTML
this.emailInput = page.getByLabel("Email:");

// ✅ Funciona — usa el accessible name que el browser deriva del <div> adyacente
this.emailInput = page.getByRole("textbox", { name: "Email:" });
this.addressInput = page.getByRole("textbox", { name: "Address:" });
```

### Solución recomendada en la app ⚠️
El formulario debería usar elementos `<label>` HTML estándar con el atributo `for` apuntando al `id` del input. Esto es una **deuda técnica de accesibilidad** — lectores de pantalla tampoco pueden asociar correctamente los campos con sus etiquetas en el estado actual.

```html
<!-- ❌ Implementación actual de la app -->
<div>Email:</div>
<input type="text" />

<!-- ✅ Implementación correcta -->
<label for="email">Email:</label>
<input type="text" id="email" />
```

> **Regla general:** cuando `getByLabel` falla, verificar el DOM real con MCP o DevTools. Si el campo tiene accessible name, usar `getByRole` con `name`.

---

## Problema 3 — Tests flaky por ejecución paralela en Flask dev server

### Síntoma
Los 3 tests del suite corrían en paralelo (3 workers). En algunas ejecuciones uno o dos fallaban con timeout de 30s en `waitForResponse`:
```
Error: page.waitForResponse: Test timeout of 30000ms exceeded.
waiting for response /add_to_cart/
```

### Causa
El servidor Flask en modo desarrollo es **single-threaded** (un hilo). Cuando 3 tests ejecutan simultáneamente y todos hacen requests al servidor, las requests se encolan. Si las 3 navegan, cargan páginas y hacen POST al mismo tiempo, la respuesta del servidor puede tardar más de 30s en condiciones de alta carga.

### Solución aplicada en el test ✅
Forzar ejecución **serial** para el suite de carrito usando `test.describe.configure`:

```typescript
// tests/ui/cart.ui.spec.ts
test.describe.configure({ mode: "serial" });

test.describe("Cart - UI", () => {
  // los tests corren uno a la vez, no en paralelo
});
```

Resultado: `Running 4 tests using 1 worker` — sin timeouts, sin flakiness.

### Solución recomendada en la app ⚠️
El servidor Flask debería configurarse con soporte multi-thread para ambientes de test/staging. Esto se hace habilitando `threaded=True` al correr la app:

```python
# app.py — configuración recomendada para ambientes no productivos
if __name__ == "__main__":
    app.run(debug=True, threaded=True)
```

Esto permitiría que los tests corran en paralelo sin degradar la performance del servidor.

> **Regla general:** en ambientes de test con servidor single-threaded (Flask/Express dev mode), los tests que hacen múltiples requests secuenciales deben correr en modo `serial` para evitar timeouts.

---

## Problema 4 — Precios no visibles en el listado de libros (test de los 3 más baratos)

### Síntoma / Restricción
El listado `/store/books` muestra título, autores y categorías, **pero no el precio**. Para encontrar los 3 libros más baratos entre 50, sería necesario navegar a cada página de detalle individual — 50 requests de UI innecesariamente lentas.

### Solución aplicada en el test ✅ — Test híbrido API + UI
Usar la API para obtener todos los precios de una sola llamada, ordenar en memoria, y luego usar la UI solo para lo que realmente importa verificar (agregar al carrito).

```typescript
// 1. API: obtener precios (1 sola llamada, ~500ms)
const apiCtx = await playwrightRequest.newContext({
  baseURL: process.env.API_BASE_URL?.replace(/\/?$/, "/"),
  httpCredentials: {
    username: process.env.ADMIN_USER ?? "",
    password: process.env.ADMIN_PASSWORD ?? "",
  },
});
const books = await (await apiCtx.get("books")).json();
await apiCtx.dispose();

// 2. Ordenar y seleccionar
const cheapest3 = [...books].sort((a, b) => a.price - b.price).slice(0, 3);

// 3. UI: agregar cada libro al carrito
for (const book of cheapest3) {
  await page.goto(`/store/books/${book.id}`);
  const addToCartResponse = page.waitForResponse(/add_to_cart/);
  await page.getByText("ADD TO CART").click();
  await addToCartResponse;
}

// 4. Verificar carrito
await expect(cartPage.cartRows).toHaveCount(3);
```

### Solución recomendada en la app ⚠️
El listado de libros debería mostrar el precio en cada card. Esto beneficiaría tanto a los usuarios finales (que pueden comparar precios sin entrar a cada libro) como a los tests (que podrían hacer todo desde la UI sin necesidad de la API).

> **Regla general:** cuando un dato no es accesible en la UI, usar la API para obtenerlo. Los tests híbridos API+UI son más rápidos y menos frágiles que recorrer la UI para recolectar datos.

---

## Resumen de soluciones

| # | Problema | Solución en el test (aplicada) | Solución en la app (recomendada) |
|---|---|---|---|
| 1 | Carrito vacío por race condition AJAX | `page.waitForResponse(/add_to_cart/)` | Deshabilitar botón durante el request y actualizar contador solo al confirmar respuesta |
| 2 | `getByLabel` falla en formulario sin `<label>` | `getByRole('textbox', { name: '...' })` | Reemplazar `<div>` por `<label for="...">` en el HTML del formulario |
| 3 | Flakiness por 3 workers contra Flask single-thread | `test.describe.configure({ mode: "serial" })` | Configurar Flask con `threaded=True` en ambientes de test |
| 4 | Precios no visibles en el listado UI | Test híbrido API + UI | Mostrar precio en cada card del listado de libros |
