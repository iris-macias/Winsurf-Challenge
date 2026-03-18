---
description: Run the full AI agent chain — planner, generator, and healer — against the bookstore app
---

1. Confirm the Flask app is running locally (`http://127.0.0.1:5000` responds). If not, start it first.

2. Run the **Planner agent** to explore the live app and update the test plan:
   - Open `.github/agents/playwright-test-planner.agent.md`
   - Invoke it with: "Explore the bookstore app and update specs/bookstore-app.md with any new or changed scenarios"
   - Wait for `planner_save_plan` to complete

3. Run the **Generator agent** to turn new plan items into test stubs:
   - Open `.github/agents/playwright-test-generator.agent.md`
   - Invoke it with: "Generate test stubs for all new scenarios added to specs/bookstore-app.md that do not yet have a corresponding spec file in tests/"
   - Verify new `.spec.ts` files are created in the correct folder (`tests/ui/` or `tests/api/`)

4. Run the test suite to discover failures introduced by new stubs or app changes:
   ```
   npx playwright test --project=ui
   ```

5. Run the **Healer agent** for any failing tests:
   - Open `.github/agents/playwright-test-healer.agent.md`
   - Invoke it with: "Debug and fix all failing tests in the test suite"
   - The healer will: run all tests → debug each failure → edit the test → re-run until passing

6. Verify the full suite passes:
   ```
   npm test
   ```

7. Open the report to confirm results:
   ```
   npm run report
   ```

8. Commit all generated and healed tests:
   ```
   git add tests/ specs/
   git commit -m "test: AI agent chain — plan updated, new stubs generated, failures healed"
   ```
