import { test, expect } from "@playwright/test";
import { BookstoreApi } from "../../../src/api/bookstore.api";

/**
 * Known Bug Tests
 *
 * Purpose: Document and verify bugs that have been identified but not yet fixed.
 * Use test.fail() to mark tests that are expected to fail due to a known bug.
 * Once the bug is fixed, remove test.fail() and the test should pass normally.
 *
 * Template:
 *   test.fail("BUG-001: <short description>", async ({ request }) => { ... });
 */

test.describe("Books API - Known Bugs", () => {
  test.fail(
    "BUG-PLACEHOLDER: replace this with a real known bug test",
    async ({ request }) => {
      const api = new BookstoreApi(request);

      const response = await api.getBooks();

      // This is a placeholder — replace with the actual failing assertion
      // that documents the known bug behaviour.
      expect(response.status()).toBe(999);
    }
  );
});
