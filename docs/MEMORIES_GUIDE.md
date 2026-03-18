# Guía: Creación de Memories en Windsurf
Remember that my API base URL is http://127.0.0.1:5000/api
## ¿Qué son las Memories?

Las **Memories** son entradas persistentes en la base de datos de Windsurf que Cascade recupera automáticamente al inicio de cada conversación. A diferencia de las Rules (que son archivos en el repositorio), las Memories viven en la base de datos del IDE y aplican a través de sesiones.

### Diferencia clave: Rules vs. Memories

| | Rules (`.windsurf/rules/*.md`) | Memories |
|---|---|---|
| **Dónde viven** | Archivos en el repositorio | Base de datos de Windsurf |
| **Qué capturan** | Engineering standards, convenciones de código | Contexto del proyecto, preferencias del usuario, decisiones tomadas |
| **Cuándo se leen** | Cada vez que Cascade trabaja en el proyecto | Al inicio de cada conversación, si son relevantes |
| **Quién las ve** | El AI y el equipo (son archivos comiteables) | Solo el AI |
| **Cuándo crearlas** | Para estándares que el equipo debe seguir | Para contexto que el AI necesita recordar entre sesiones |

---

## Cuándo crear una Memory

Crear una Memory cuando:
- El proyecto tiene contexto que sería costoso re-explicar en cada sesión
- El usuario tiene preferencias de trabajo que el AI debe respetar siempre
- Se tomaron decisiones arquitectónicas importantes que no son evidentes en el código
- Existe un resumen de patrones que permite al AI trabajar sin re-explorar archivos

**No crear una Memory cuando:**
- El contenido ya está cubierto por las Rules
- Es información transitoria o temporal
- Es algo que cambia frecuentemente

---

## Memories creadas para este proyecto

Se crearon 3 memories el 11/03/2026, luego de establecer las Rules modulares del proyecto.

### Memory 1 — Project Overview

**ID:** `9d3b4771-04bf-4f33-9cdf-d631f412dde5`  
**Tags:** `project_overview`, `playwright`, `typescript`, `automation`, `bookstore`

**Por qué se creó:** Para que Cascade tenga contexto inmediato del propósito y estructura del proyecto sin necesidad de re-explorar archivos en cada sesión.

**Contenido:**
- Nombre y propósito: framework de automatización Playwright + TypeScript para una app de librería
- Audiencia objetivo: QA manuales en transición a automatización
- Los dos proyectos Playwright (`ui` y `api`) y qué contiene cada uno
- Los dos artefactos de rules y su propósito diferenciado:
  - `docs/RULES.md` → lectura humana (generado con prompt explícito del usuario)
  - `.windsurf/rules/*.md` → consumo del AI (4 archivos modulares)
- Ubicación de los directorios clave del proyecto

---

### Memory 2 — User Workflow Preferences

**ID:** `91cdd034-4f5b-4414-9243-0a6813eca2d1`  
**Tags:** `user_preferences`, `workflow`, `rules`, `working_style`

**Por qué se creó:** Para que Cascade recuerde cómo trabaja este usuario entre sesiones y no repita comportamientos que ya fueron corregidos o que van en contra de sus preferencias.

**Preferencias registradas:**
- Prefiere artefactos generados a partir de **prompts explícitos** del usuario, no inferidos solo del código
- Le gusta **comparar alternativas** antes de decidir (ej: comparó rules modulares vs. un solo archivo antes de elegir Opción B)
- Prefiere **ediciones mínimas y focalizadas** — sin refactors ni docs extra sin pedirlos
- Para Windsurf rules: eligió **Opción B** (estructura modular con `.windsurf/rules/*.md`)
- No quiere que se completen gaps o mejoras de forma proactiva — espera a ser consultado
- Aprecia que los análisis de cobertura se presenten como tablas antes de implementar

---

### Memory 3 — Framework Architecture Quick Reference

**ID:** `fb1e2e71-6717-4744-8662-e0e7835813ce`  
**Tags:** `architecture`, `patterns`, `page_object_model`, `api_client`, `quick_reference`

**Por qué se creó:** Para que Cascade tenga una referencia rápida de los patrones del framework sin tener que re-leer `src/pages/`, `src/api/`, y `playwright.config.ts` en cada sesión.

**Contenido:**
- Stack completo: Playwright + TypeScript + Allure + dotenv, Node >= 20
- Patrón UI — Page Object Model:
  - Una clase por página en `src/pages/`, sufijo `.page.ts`
  - Locators como `readonly` en el constructor
  - Métodos: `goto()`, `isLoaded()`, verbos de acción
  - Sin `expect()` dentro de Page Objects
- Patrón API — Wrapper:
  - `BaseApi` con métodos protegidos HTTP
  - `BookstoreApi extends BaseApi` con un método por endpoint
  - Los specs siempre usan `BookstoreApi`, nunca `request` directo
- Configuración de entorno: todo via `process.env` / dotenv, nunca hardcoded
- Convención de known bugs: `test.fail()` con prefijo `BUG-XXX:`, nunca `test.skip()`

---

## Cómo gestionar las Memories

### Actualizar una Memory existente
Si un patrón del proyecto cambia (ej: se agrega un nuevo API client), actualizar la Memory correspondiente desde el chat de Windsurf:

```
Actualiza la memory de arquitectura del framework: ahora también existe AuthApi extends BaseApi en src/api/auth.api.ts
```

### Eliminar una Memory
Si una preferencia o decisión ya no aplica:

```
Elimina la memory de preferencias de usuario — las preferencias cambiaron
```

### Crear una nueva Memory
```
Crea una memory recordando que los tests de checkout requieren datos semilla via API antes de ejecutarse
```

---

## Prompt para crear Memories en futuros proyectos

```
Analiza este proyecto y crea las Memories de Windsurf que consideres más útiles para mantener contexto entre sesiones.

Antes de crear, ten en cuenta:
- Las Memories NO deben duplicar lo que ya está en .windsurf/rules/
- Deben capturar: contexto del proyecto, preferencias del usuario, decisiones arquitectónicas, referencias rápidas
- Máximo 3-4 memories — calidad sobre cantidad

Para cada memory propuesta, indica:
- Título
- Por qué es útil (qué problema resuelve entre sesiones)
- Contenido resumido

Espera confirmación antes de crearlas.
```
