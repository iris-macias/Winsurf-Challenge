## Summary

<!-- One sentence: what does this PR do? -->

## Type of change

- [ ] New test(s)
- [ ] New Page Object or API client method
- [ ] Bug fix (test or framework)
- [ ] CI / infrastructure change
- [ ] Documentation update
- [ ] Dependency update

## Related issue / bug

<!-- BUG-XXX or N/A -->

## Checklist

- [ ] Tests pass locally (`npm test`)
- [ ] Smoke gate passes (`npm run test:smoke`)
- [ ] New tests have at least one tag (`@smoke`, `@regression`, `@critical`, `@bug-hunting`)
- [ ] No `expect()` inside Page Objects
- [ ] No direct `request.get/post()` calls in specs
- [ ] No hardcoded `page.waitForTimeout()` calls
- [ ] Known bugs use `test.fail()` with `BUG-XXX:` prefix, not `test.skip()`
- [ ] Rules updated in `docs/RULES.md` and `.windsurf/rules/` if applicable

## Evidence

<!-- Screenshot, trace file, or Allure report link (if UI change) -->
