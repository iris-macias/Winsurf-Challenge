# Contributing to Bookstore Automation Framework

## Branch naming

| Type | Pattern | Example |
|---|---|---|
| New test | `test/<feature>` | `test/search-pagination` |
| New Page Object | `feat/po-<page>` | `feat/po-checkout` |
| Bug fix (test) | `fix/<bug-id>` | `fix/BUG-003` |
| CI / infra | `ci/<description>` | `ci/add-sharding` |
| Documentation | `docs/<description>` | `docs/update-rules` |

## Commit conventions

Format: `<type>(<scope>): <short description>`

| Type | When to use |
|---|---|
| `test` | Adding or modifying test files |
| `feat` | New Page Object, API client, fixture, or reporter |
| `fix` | Fixing a broken test or framework bug |
| `ci` | Changes to GitHub Actions workflows |
| `docs` | Documentation only changes |
| `chore` | Dependency updates, config changes |
| `refactor` | Code reorganisation with no behaviour change |

Examples:
```
test(cart): add @critical tests for purchase flow
feat(po): add CheckoutPage Page Object
fix(BUG-003): remove test.fail() after stock update bug fixed
ci: add sharding across 4 workers
chore(deps): bump @playwright/test to 1.52.0
```

## Pull request checklist

- [ ] Tests pass locally (`npm test`)
- [ ] Smoke tests pass (`npm run test:smoke`)
- [ ] New tests have at least one tag (`@smoke`, `@regression`, `@critical`, `@bug-hunting`)
- [ ] New Page Objects follow the pattern in `src/pages/cart.page.ts`
- [ ] No `expect()` inside Page Object files
- [ ] No `request.get/post()` called directly in specs — use `BookstoreApi` methods
- [ ] No hardcoded waits (`page.waitForTimeout()`)
- [ ] Known bugs documented with `test.fail()` and `BUG-XXX` prefix
- [ ] `docs/RULES.md` and `.windsurf/rules/` updated if a rule changed

## AI agent guidelines

When using the Copilot agents in `.github/agents/`:

- **Planner** — run when `specs/bookstore-app.md` needs updating after app changes
- **Generator** — run when new test plan items need to be turned into spec stubs
- **Healer** — run when tests fail due to selector changes or app changes (not for real bugs)

The full chain can be run locally with the `/run-agents` Windsurf workflow.

## Code style

Follow `.windsurf/rules/` and `docs/RULES.md`. The AI assistant enforces these automatically.
