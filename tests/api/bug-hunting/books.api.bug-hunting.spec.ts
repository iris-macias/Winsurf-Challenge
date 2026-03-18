import { test, expect } from "@playwright/test";
import { BookstoreApi } from "../../../src/api/bookstore.api";

/**
 * Bug Hunting Tests
 *
 * Purpose: Actively probe the API for unexpected or unstable behaviour.
 * These tests explore edge cases, boundary values, and invalid inputs
 * to surface potential defects before they reach production.
 *
 * These tests are NOT expected to fail — if one fails, it may indicate a real bug.
 * Document any failures and move confirmed bugs to known-bugs/.
 */

test.describe("Books API - Bug Hunting", () => {
  test("GET book with non-existent id - returns 404 @bug-hunting", async ({ request }) => {
    const api = new BookstoreApi(request);

    const response = await api.getBook(999999);

    expect(response.status()).toBe(404);
  });

  test("GET book with invalid id (string) - returns 400 or 404 @bug-hunting", async ({
    request,
  }) => {
    const api = new BookstoreApi(request);

    const response = await api.getBook(NaN);

    expect([400, 404, 422]).toContain(response.status());
  });

  test.fixme(
    "POST create book with missing required fields - returns 400 @bug-hunting",
    async ({ request }) => {
      const api = new BookstoreApi(request);

      // APP BUG: The server crashes with 500 Internal Server Error when required
      // fields are missing, instead of validating the input and returning 400 Bad Request.
      // Expected: 400 Bad Request with a validation error message.
      // Actual:   500 Internal Server Error (unhandled exception).
      const response = await api.createBook({});

      expect(response.status()).toBe(400);
    }
  );

  test.fixme(
    "POST create book with empty string title - returns 400 @bug-hunting",
    async ({ request }) => {
      const api = new BookstoreApi(request);

      // APP BUG: The server accepts an empty string as a valid title and creates the book
      // returning 201 Created, instead of rejecting the input with 400 Bad Request.
      // Expected: 400 Bad Request with a validation error message.
      // Actual:   201 Created (book with empty title is persisted).
      const response = await api.createBook({ title: "" });

      expect(response.status()).toBe(400);
    }
  );
});
