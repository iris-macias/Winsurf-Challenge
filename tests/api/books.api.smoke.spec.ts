import { test, expect } from "@playwright/test";
import { BookstoreApi } from "../../src/api/bookstore.api";

test.describe("Books API - Smoke", () => {
  test("GET /books - API is reachable and returns a successful response @smoke", async ({
    request,
  }) => {
    const api = new BookstoreApi(request);

    const response = await api.getBooks();

    expect(response.status()).toBe(200);
  });
});
