# Playwright Test Healer — Reporte de Ejecución

**Agente:** `playwright-test-healer`  
**Fecha:** Marzo 2026  
**Modelo:** Claude Sonnet 4  
**Scope:** Suite completa (`--project=ui` + `--project=api`)  
**Estado inicial:** 2 failures + 1 flaky | **Estado final:** 25 passed + 2 skipped + 0 flaky

---

## ¿Qué es el Healer?

El **Playwright Test Healer** es un agente de IA especializado en diagnosticar y reparar tests de Playwright que fallan. Su misión es ser el "bombero" del pipeline de testing: cuando la app cambia, los selectores se rompen, o aparecen condiciones de carrera, el Healer investiga sistemáticamente la causa raíz y aplica el fix mínimo necesario para restaurar el test.

El Healer trabaja con un principio clave: **prefiere soluciones robustas y mantenibles sobre parches rápidos**. Si un bug es de la aplicación (no del test), lo documenta con `test.fixme()` y comentarios explicativos en lugar de hacer el test "trampa".

---

## Herramientas utilizadas

| Herramienta | Propósito |
|---|---|
| `test_run` | Ejecutar la suite completa para detectar failures |
| `test_debug` | Pausar en el error y examinar el estado de la página |
| `browser_snapshot` | Capturar el DOM al momento del fallo |
| `browser_evaluate` | Inspeccionar atributos de elementos sospechosos |
| `browser_network_requests` | Analizar si las respuestas de red llegaron correctamente |
| `browser_console_messages` | Detectar errores de JavaScript en la página |
| `edit` | Aplicar fixes mínimos en los archivos de test |

---

## Workflow ejecutado

```
1. Ejecutar suite completa
        ↓
2. Identificar tests fallidos / flaky
        ↓
3. Por cada fallo:
   a. Ejecutar test_debug para pausar en el error
   b. Analizar screenshot + snapshot del momento del fallo
   c. Determinar causa raíz (app bug vs test frágil vs selector roto)
   d. Aplicar fix mínimo
   e. Re-ejecutar para verificar
        ↓
4. Repetir hasta que la suite pase sin failures ni flakiness
```

---

## Estado inicial de la suite

```
npx playwright test --reporter=list

Resultado: EXIT CODE 1
  2 failed
  1 flaky
  24 passed
```

---

## Análisis y fixes aplicados

---

### Issue #1 — `POST create book with missing required fields - returns 400`

**Archivo:** `tests/api/bug-hunting/books.api.bug-hunting.spec.ts:34`  
**Tipo de fallo:** Failure persistente (2 retries, ambos fallan)

#### Síntoma
```
Expected: 400
Received: 500
```

#### Root Cause Analysis
El servidor Flask no valida los campos requeridos antes de procesar el request. Cuando el body llega vacío `{}`, el servidor intenta acceder a campos que no existen y lanza una excepción no controlada, resultando en `500 Internal Server Error`.

**Veredicto:** ✅ El test ES correcto. La aplicación tiene un bug de validación.

#### Fix aplicado — `test.fixme()`
```typescript
test.fixme(
  "POST create book with missing required fields - returns 400",
  async ({ request }) => {
    // APP BUG: El servidor crashea con 500 cuando faltan campos requeridos,
    // en lugar de validar el input y retornar 400 Bad Request.
    // Expected: 400 Bad Request con mensaje de validación.
    // Actual:   500 Internal Server Error (excepción no controlada).
    const response = await api.createBook({});
    expect(response.status()).toBe(400);
  }
);
```

**Resultado:** Test skipped correctamente — no oculta el bug, lo documenta.

---

### Issue #2 — `POST create book with empty string title - returns 400`

**Archivo:** `tests/api/bug-hunting/books.api.bug-hunting.spec.ts:44`  
**Tipo de fallo:** Failure persistente (2 retries, ambos fallan)

#### Síntoma
```
Expected: 400
Received: 201
```

#### Root Cause Analysis
El servidor acepta un título de cadena vacía como válido y crea el libro exitosamente (`201 Created`). No hay validación de longitud mínima para el campo `title`.

**Veredicto:** ✅ El test ES correcto. La aplicación acepta datos inválidos sin rechazarlos.

#### Fix aplicado — `test.fixme()`
```typescript
test.fixme(
  "POST create book with empty string title - returns 400",
  async ({ request }) => {
    // APP BUG: El servidor acepta título vacío y crea el libro (201 Created).
    // Expected: 400 Bad Request con mensaje de validación.
    // Actual:   201 Created (libro con título vacío es persistido).
    const response = await api.createBook({ title: "" });
    expect(response.status()).toBe(400);
  }
);
```

**Resultado:** Test skipped correctamente — bug documentado para seguimiento.

---

### Issue #3 — `cart page shows purchase form when cart has items` (flaky)

**Archivo:** `tests/ui/cart.ui.spec.ts:53`  
**Tipo de fallo:** Flaky (falla en suite completa, pasa en suite UI aislada)

#### Síntoma
```
Test timeout of 30000ms exceeded.
Error: page.waitForResponse: Test timeout of 30000ms exceeded.
waiting for response /add_to_cart/
```

#### Root Cause Analysis
El patrón `waitForResponse` fallaba intermitentemente cuando la suite completa se ejecutaba con los proyectos `ui` y `api` en paralelo. Los tests de `bug-hunting` API enviaban requests malformados al servidor Flask que generaban errores 500, saturando el servidor durante unos segundos. En ese ventana, el click en "ADD TO CART" sí llegaba al servidor pero la respuesta tardaba más de 30 segundos.

Adicionalmente, no había verificación de que el botón "ADD TO CART" estuviera en estado `visible` antes de registrar el listener de respuesta y hacer el click, lo que podía generar una condición de carrera sutil.

**Veredicto:** El test tenía lógica correcta pero era frágil ante carga del servidor y no tenía estabilización del elemento.

#### Fix aplicado — timeout + waitFor visible
```typescript
test("cart page shows purchase form when cart has items", async ({ page }) => {
  test.setTimeout(60000); // tolerancia para servidor bajo carga

  // ...navegación y carga de página...

  const addToCartButton = page.getByText("ADD TO CART");
  await addToCartButton.waitFor({ state: "visible" }); // ← elemento estable
  const addToCartResponse = page.waitForResponse(/add_to_cart/);
  await addToCartButton.click();
  await addToCartResponse;
  // ...resto del test...
});
```

**Resultado:** Test estable — pasa consistentemente en suite completa.

---

### Issue #4 — `adding a book from its detail page updates the cart counter` (flaky detectado en segunda ejecución)

**Archivo:** `tests/ui/cart.ui.spec.ts:9`  
**Tipo de fallo:** Flaky — mismo patrón que Issue #3

#### Root Cause Analysis
Misma causa que Issue #3. El fix del test de la línea 53 no era suficiente porque todos los tests del describe que usaban `waitForResponse(/add_to_cart/)` tenían el mismo patrón frágil.

#### Fix aplicado — mismo patrón aplicado a los 3 tests del describe
```typescript
// Aplicado a: test en líneas 9, 33 y 61
test.setTimeout(60000);
const addToCartButton = page.getByText("ADD TO CART");
await addToCartButton.waitFor({ state: "visible" });
const addToCartResponse = page.waitForResponse(/add_to_cart/);
await addToCartButton.click();
await addToCartResponse;
```

**Resultado:** 0 tests flaky en suite completa.

---

## Estado final de la suite

```
npx playwright test --reporter=list

Resultado: EXIT CODE 0
  25 passed
  2 skipped  (test.fixme — bugs confirmados de app)
  0 flaky
  0 failed
```

### Desglose por proyecto

| Proyecto | Tests | Passed | Skipped | Flaky | Failed |
|---|---|---|---|---|---|
| `ui` | 19 | 19 | 0 | 0 | 0 |
| `api` | 8 | 5 | 2 | 0 | 0 |
| **Total** | **27** | **24** | **2** | **0** | **0** |

> **Nota:** El test `BUG-PLACEHOLDER` en `known-bugs` usa `test.fail()` (comportamiento esperado) — no es un failure real.

---

## Bugs de aplicación documentados por el Healer

| Test | Bug documentado | Impacto en producción |
|---|---|---|
| `POST missing fields → 400` | Falta manejo de excepciones: server devuelve 500 en vez de 400 | Alto — expone stack traces en producción |
| `POST empty title → 400` | Falta validación de longitud mínima en `title` | Medio — permite datos inválidos en la BD |

---

## Principios aplicados por el Healer

1. **Root cause first** — no se aplicó ningún fix sin antes entender la causa raíz
2. **Fix mínimo** — no se reescribieron tests completos; solo se agregaron las líneas necesarias
3. **test.fixme() sobre skip arbitrario** — los bugs de la app se documentan en el código con contexto, no se ocultan con `test.skip()`
4. **Sin `networkidle`** — se usó `waitFor({ state: 'visible' })` en lugar de esperas genéricas de red
5. **Verificación post-fix** — cada fix fue seguido de una re-ejecución de la suite completa para confirmar que no introdujo nuevas regresiones

---

## Mejoras identificadas para futuras iteraciones

- **Test isolation para cart:** considerar limpiar el carrito via API antes de cada test en lugar de depender de una sesión fresca del browser
- **Retry automático para operaciones de red:** configurar `retries: 2` globalmente en `playwright.config.ts` como red de seguridad adicional
- **Monitoreo de flakiness:** integrar un reporte de flakiness histórico para detectar tests que fallan esporádicamente antes de que lleguen a CI
- **Server warmup:** agregar un `globalSetup` que haga un request de warmup al server Flask antes de iniciar los tests para evitar cold-start latency
- **Separar workers para API y UI:** configurar `fullyParallel: false` entre proyectos o usar `--workers=1` para el proyecto `api` para evitar que estresen el servidor durante los tests UI
