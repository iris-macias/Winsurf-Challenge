# Playwright Test Planner — Reporte de Ejecución

**Agente:** `playwright-test-planner`  
**Fecha:** Marzo 2026  
**Modelo:** Claude Sonnet 4  
**Output generado:** `specs/bookstore-app.md`

---

## ¿Qué es el Planner?

El **Playwright Test Planner** es un agente de IA especializado en exploración de aplicaciones web y diseño de planes de test. Su objetivo es recorrer la aplicación como lo haría un tester humano experto, identificar todos los flujos de usuario posibles y documentarlos en un plan de test estructurado y accionable.

No escribe código. Su único output es un archivo Markdown con escenarios detallados que luego pueden ser consumidos por el agente Generator.

---

## Herramientas utilizadas

| Herramienta | Propósito |
|---|---|
| `browser_navigate` | Navegar entre páginas de la app |
| `browser_snapshot` | Capturar el estado accesible del DOM |
| `browser_type` | Interactuar con campos de texto (ej. búsqueda) |
| `browser_click` | Hacer clic en elementos interactivos |
| `browser_evaluate` | Ejecutar JavaScript para inspeccionar elementos |
| `browser_network_requests` | Analizar llamadas de red |
| `planner_setup_page` | Inicializar la sesión del Planner |
| `planner_save_plan` | Guardar el plan final como archivo Markdown |

---

## Pasos de ejecución

### Paso 1 — Setup inicial
- Inicialización con `planner_setup_page` apuntando a `http://127.0.0.1:5000`
- Verificación de que la aplicación responde correctamente

### Paso 2 — Exploración de la página principal
- Navegación a `/store/books`
- Análisis del snapshot accesible: listado de 50 libros, nav bar, search box
- Identificación de la estructura de cada tarjeta de libro:
  - Título (link), Autor(es), Categorías (tags), ícono Add to Cart

### Paso 3 — Exploración del detalle de libro
- Navegación a `/store/books/1`
- Análisis de campos: título `<h1>`, imagen, resumen, páginas, autores, categorías
- Identificación del botón "ADD TO CART" y el link "< Back to Books"

### Paso 4 — Exploración de Search
- Tipeo de "population" en el searchbox → clic en "Search"
- Observación del comportamiento: redirige a `/store/search?q=population`
- Prueba directa de URL `?q=population` → nota de posible inconsistencia
- Documentación como punto de verificación

### Paso 5 — Exploración de Categories
- Navegación a `/store/categories/`
- Identificación de 10 categorías: Walk, Debate, Congress, Discussion, Say, Once, Ago, Green, Even, Weight
- Análisis de que un libro puede aparecer bajo múltiples categorías

### Paso 6 — Exploración de Authors
- Navegación a `/store/authors/`
- Identificación de 15 autores con sus libros asociados
- Análisis de secciones individuales (ej. Brad Harris → 3 libros)

### Paso 7 — Exploración del Cart
- Navegación a `/store/cart/` en sesión vacía
- Adición de un libro y observación del comportamiento:
  - Contador en nav: `Cart (0)` → `Cart (1)`
  - Toast "Book added to cart!"
  - Tabla con columnas: ID, Title, Author, Qty, Price, Subtotal
  - Formulario de compra visible solo cuando hay items

### Paso 8 — Análisis de formulario de compra
- Identificación de todos los campos: Email, Address, Credit Card, Expiration, Security Code
- Dropdown "Delivery Type" con opciones NORMAL / EXPEDITE

### Paso 9 — Generación del plan
- Estructuración de 9 módulos con 26 escenarios totales
- Clasificación por prioridad (High / Medium) y tipo (Smoke / Functional / Edge Case)
- Guardado via `planner_save_plan` → `specs/bookstore-app.md`

---

## Findings durante la exploración

### Hallazgo 1 — Comportamiento inconsistente del Search
La búsqueda desde la UI redirige a `/store/search?q=<term>`, pero navegar directamente a `/store/books?q=<term>` muestra todos los libros sin filtrar. El Planner documentó esto como punto a verificar en el escenario 3.4.

> Posteriormente el Generator confirmó que esta es la URL correcta para la búsqueda y actualizó el plan en consecuencia.

### Hallazgo 2 — Libros co-autorados aparecen en múltiples secciones
En `/store/authors/`, un mismo libro aparece bajo la sección de cada uno de sus autores. Esto es comportamiento esperado pero puede generar duplicados visuales. El Planner lo documentó en el escenario 5.2.

### Hallazgo 3 — Purchase form condicional
El formulario de compra en `/store/cart/` solo es visible cuando hay al menos un item en el carrito. Con carrito vacío, el formulario no aparece en el DOM. Documentado en escenarios 6.1 y 8.1.

---

## Estructura del plan generado

```
specs/bookstore-app.md
│
├── 1. Book Listing Page          (3 escenarios)
├── 2. Book Detail Page           (3 escenarios)
├── 3. Search Functionality       (4 escenarios)
├── 4. Categories Page            (3 escenarios)
├── 5. Authors Page               (3 escenarios)
├── 6. Cart — Adding and Viewing  (3 escenarios)
├── 7. Cart — Removing Items      (2 escenarios)
├── 8. Cart — Purchase Form       (3 escenarios)
└── 9. Navigation                 (2 escenarios)
                                  ─────────────
                                  26 escenarios
```

---

## Métricas

| Métrica | Valor |
|---|---|
| Páginas exploradas | 6 (`/books`, `/books/1`, `/search`, `/categories/`, `/authors/`, `/cart/`) |
| Escenarios diseñados | 26 |
| Módulos cubiertos | 9 |
| Prioridad High | 14 escenarios |
| Prioridad Medium | 12 escenarios |
| Tipos: Smoke | 3 |
| Tipos: Functional | 20 |
| Tipos: Edge Case | 3 |

---

## Mejoras identificadas para futuras iteraciones

- **Pruebas de validación del formulario de compra:** testear campos requeridos, formato de tarjeta inválida, email mal formado
- **Pruebas de cantidad en carrito:** agregar el mismo libro dos veces y verificar si la cantidad se acumula o se crea una segunda fila
- **Pruebas de paginación:** verificar si la app tiene paginación cuando crece el catálogo
- **Pruebas de accesibilidad:** el Planner podría integrar axe-core para análisis de accesibilidad durante la exploración
- **Pruebas de búsqueda avanzada:** términos con caracteres especiales, búsqueda por autor
