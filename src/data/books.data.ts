import { APIRequestContext } from "@playwright/test";
import { BookstoreApi } from "../api/bookstore.api";

export async function getFirstBookId(
  request: APIRequestContext
): Promise<number> {
  const api = new BookstoreApi(request);
  const response = await api.getBooks();
  const books = await response.json();
  return books[0].id;
}
