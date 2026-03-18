---
name: run-tests
description: Use this skill whenever the user asks to run tests, execute the test suite, check if tests pass, verify a fix, or run a specific subset of tests (smoke, regression, critical, UI, API). Also use it when the user asks "do the tests pass?" or "run the suite".
---

## Pre-requisito: verificar que la app Flask esté activa

Antes de ejecutar cualquier test UI, verificar que la app esté corriendo:

```bash
curl.exe -s -I http://127.0.0.1:5000
```

- Si responde `HTTP/1.1 302 FOUND` → la app está activa, continuar
- Si no responde → avisar al usuario: "La app Flask no está corriendo. Por favor iniciala con: `cd c:\Endava\EndevLocal\automation-test-app && python app.py`"

## Directorio de trabajo

Siempre ejecutar los comandos desde:
```
c:\Endava\EndevLocal\automation-test-app\bookstore-automation-framework-macias
```

## Comandos disponibles

| Situación | Comando |
|---|---|
| Ejecutar TODA la suite | `npm test` |
| Solo tests de UI | `npm run test:ui` |
| Solo tests de API | `npm run test:api` |
| Solo tests @smoke (verificación rápida) | `npm run test:smoke` |
| Solo tests @regression | `npm run test:regression` |
| Solo tests @critical | `npm run test:critical` |
| Solo tests @bug-hunting | `npm run test:bug-hunting` |
| Tests de API - smoke | `npm run test:api:smoke` |
| Tests de API - regression | `npm run test:api:regression` |
| Ver reporte HTML | `npm run report` |
| Re-correr solo un archivo | `npx playwright test tests/ui/[archivo].spec.ts --project=ui` |

## Cómo interpretar los resultados

- `X passed` → todo OK
- `X failed` → hay tests rotos — reportar cuáles fallaron con el mensaje de error completo
- `X flaky` → inestables — pasaron en el retry, no es bloqueante
- `X did not run` → saltados por fallo previo en modo serial (revisar el primer fallo)
- `Exit code: 0` → suite verde
- `Exit code: 1` → hay al menos un fallo

## Si hay fallos

1. Leer el mensaje de error completo
2. Identificar la causa: selector roto, timeout, lógica del test, o app caída
3. Aplicar el fix mínimo necesario
4. Re-correr solo el archivo afectado para confirmar el fix
5. Correr la suite completa para verificar que no se rompió nada más
