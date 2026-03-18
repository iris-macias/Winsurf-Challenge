import { test, expect } from "@playwright/test";
import { BookstoreApi } from "../../../src/api/bookstore.api";

test.describe("Books API - Regression", () => {
  test("GET books - returns a list with at least one book @regression", async ({
    request,
  }) => {
    const api = new BookstoreApi(request);

    const response = await api.getBooks();
    const body = await response.json();

    expect(response.status()).toBe(200);
    expect(Array.isArray(body)).toBeTruthy();
    expect(body.length).toBeGreaterThan(0);
  });

  test("GET book by id - returns a single book with expected fields @regression", async ({
    request,
  }) => {
    const api = new BookstoreApi(request);

    const listResponse = await api.getBooks();
    const books = await listResponse.json();
    const firstBookId: number = books[0].id;

    const response = await api.getBook(firstBookId);
    const book = await response.json();

    expect(response.status()).toBe(200);
    expect(book).toHaveProperty("id");
    expect(book).toHaveProperty("title");
  });
});
