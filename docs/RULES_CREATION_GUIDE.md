# Guía: Creación de Windsurf Rules para proyectos de automatización

## ¿Qué son las Rules?

Las **Rules** son archivos Markdown que Windsurf (Cascade) lee automáticamente al inicio de cada conversación. Proveen contexto persistente sobre el proyecto sin que el usuario tenga que repetirlo en cada sesión.

Se pueden definir de dos maneras:
- **Opción A:** Un único archivo `.windsurfrules` en la raíz del proyecto
- **Opción B (recomendada):** Archivos `.md` modulares en `.windsurf/rules/`

---

## Pasos seguidos para crear las rules de este proyecto

### 1. Exploración del proyecto

Antes de escribir cualquier regla, se leyeron los siguientes archivos para entender el stack, patrones y convenciones existentes:

| Archivo | Qué reveló |
|---|---|
| `package.json` | Stack: Playwright, TypeScript, Allure, dotenv |
| `playwright.config.ts` | Dos proyectos: `ui` y `api`, configuración de reportes y variables de entorno |
| `src/api/base.api.ts` | Patrón BaseApi con métodos protegidos HTTP |
| `src/api/bookstore.api.ts` | Patrón de extensión: `BookstoreApi extends BaseApi` |
| `src/pages/home.page.ts` | Page Object Model: locators `readonly`, métodos de acción |
| `src/pages/book-detail.page.ts` | Uso de `data-testid` y `h1` como locators |
| `tests/ui/cart.ui.spec.ts` | Instanciación de pages en specs, uso de `getByText`, `waitForResponse` |
| `tests/api/books.api.smoke.spec.ts` | Instanciación de `BookstoreApi` en spec, verificación de status |
| `tests/api/known-bugs/` | Convención de `test.fail()` con prefijo `BUG-XXX:` |
| `tests/ui/` (listado) | Nombres de archivos: `kebab-case.ui.spec.ts` |

### 2. Identificación de áreas de reglas

Con el contexto del proyecto, se agruparon las reglas en 4 áreas:

1. **Stack y arquitectura** — qué tecnologías se usan y cómo está organizado el código
2. **Convenciones de nomenclatura** — cómo nombrar archivos, clases, métodos y tests
3. **Disciplina de testing** — cómo escribir tests correctamente
4. **Comportamiento del AI** — qué puede y qué no puede hacer Cascade sin consultar

### 3. Creación de los archivos

Se crearon 4 archivos en `.windsurf/rules/`:

```
.windsurf/
└── rules/
    ├── stack-and-architecture.md   ← stack, POM, BaseApi, estructura de dirs
    ├── naming-conventions.md       ← archivos, clases, métodos, test names
    ├── testing-conventions.md      ← locators, assertions, API tests, known bugs
    └── ai-behavior.md              ← restricciones y comportamiento esperado del AI
```

Cada archivo incluye un frontmatter con `description:` para que Windsurf lo identifique correctamente.

---

## Modos de activación de las Rules

Cada archivo de rule tiene un frontmatter YAML que controla **cuándo se activa**. Es una decisión a evaluar en cada proyecto.

### Tipos de activación

| Modo | Frontmatter | Cuándo aplica |
|---|---|---|
| **Always On** | `alwaysApply: true` | Se carga en **cada conversación** del proyecto, sin excepción |
| **Auto / Glob** | `globs: "tests/**/*.spec.ts"` | Se activa automáticamente cuando el archivo activo en el IDE coincide con el patrón |
| **Manual** | *(sin frontmatter extra)* | Solo cuando la rule es mencionada explícitamente en el chat (ej: `@naming-conventions`) |

> Si el frontmatter solo tiene `description:`, la rule está en modo **Manual** por defecto.

### Decisión para este proyecto: `alwaysApply: true`

Los 4 archivos de este proyecto fueron configurados con `alwaysApply: true` por las siguientes razones:

- Las reglas aplican a **todo el código** del proyecto — naming, arquitectura, locators, etc. no son context-specific
- La audiencia incluye **QA manuales en transición** — el AI debe aplicar las convenciones siempre, no solo cuando el usuario las invoca
- Los archivos son **concisos** — cargarlos en cada sesión no impacta significativamente el contexto del AI
- Evita la fricción de tener que mencionar las rules manualmente antes de cada tarea

### Cuándo usar Glob en vez de Always On

Usar `globs:` cuando la rule aplica solo a un subconjunto de archivos:

```yaml
# Aplica solo al editar specs
globs: "tests/**/*.spec.ts"

# Aplica solo al editar Page Objects
globs: "src/pages/**/*.page.ts"
```

Esto es útil en proyectos grandes con múltiples stacks o reglas muy específicas por capa.

### Para futuros proyectos: evaluar antes de decidir

Al crear rules en un nuevo proyecto, evaluar estas preguntas antes de elegir el modo:

1. ¿Las reglas aplican a **todo** el código o solo a ciertos tipos de archivo?
   - Todo → `alwaysApply: true`
   - Solo algunos → `globs:`
2. ¿Los archivos de rules son **largos** (>300 líneas)?
   - Sí → preferir `globs:` para no sobrecargar el contexto
   - No → `alwaysApply: true` es seguro
3. ¿El equipo recuerda fácilmente invocar las rules manualmente?
   - No → `alwaysApply: true`
   - Sí → Manual puede funcionar

---

## Prompt para crear Rules en futuros proyectos

Copia y pega el siguiente prompt al inicio de una nueva sesión en Windsurf:

---

```
Quiero que analices este proyecto de automatización y crees rules modulares para Windsurf usando la Opción B (.windsurf/rules/*.md).

Antes de crear los archivos, explora el proyecto leyendo:
- package.json (stack y dependencias)
- El archivo de configuración principal (playwright.config.ts, jest.config.ts, etc.)
- Los archivos base de API o HTTP client en src/
- Al menos una clase de Page Object en src/pages/ o similar
- Al menos un spec de UI y uno de API en tests/
- La estructura de carpetas de tests/ completa

Luego crea exactamente 4 archivos en .windsurf/rules/:

1. stack-and-architecture.md
   - Stack tecnológico (lenguaje, framework de testing, reporters)
   - Patrones arquitectónicos detectados (POM, base client, fixtures)
   - Estructura de directorios con su propósito
   - Dónde viven los diferentes tipos de archivos

2. naming-conventions.md
   - Patrón de nombre para cada tipo de archivo (.spec, .page, .api, etc.)
   - Convención de nombres para clases y métodos
   - Convención para nombres de test.describe y test()

3. testing-conventions.md
   - Reglas sobre independencia de tests
   - Orden de preferencia para locators UI
   - Cómo escribir assertions correctamente
   - Organización de carpetas de specs
   - Cuándo usar test.fail(), test.skip(), test.only()
   - Reglas de timeout

4. ai-behavior.md
   - Qué archivos NO modificar sin consultar (config, .env, etc.)
   - Qué acciones requieren aprobación explícita (instalar deps, refactors, etc.)
   - Alcance esperado de los cambios (mínimo y focalizado)
   - Estilo de comunicación esperado

Cada archivo debe tener frontmatter con description: y usar formato Markdown con tablas donde aplique.
Basa todo en lo que observes en el código real, no en suposiciones.
```

---

## Tips para personalizar el prompt

- Si el proyecto tiene fixtures o helpers propios, menciónalos: *"también revisa src/fixtures/"*
- Si usas ESLint o Prettier, agrega: *"incluye en stack-and-architecture las reglas de linting"*
- Si el equipo tiene una guía de estilo propia, enlázala: *"toma en cuenta las convenciones de [URL o archivo]"*
- Si quieres más o menos archivos de rules, especifícalo en el prompt
