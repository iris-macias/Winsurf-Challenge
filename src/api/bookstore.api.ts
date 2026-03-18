import { APIRequestContext, APIResponse } from "@playwright/test";
import { BaseApi } from "./base.api";

export class BookstoreApi extends BaseApi {
  constructor(request: APIRequestContext) {
    super(request);
  }

  async getBooks(): Promise<APIResponse> {
    return this.get("books");
  }

  async getBook(id: number): Promise<APIResponse> {
    return this.get(`books/${id}`);
  }

  async createBook(payload: Record<string, unknown>): Promise<APIResponse> {
    return this.post("books", { data: payload });
  }

  async updateBook(
    id: number,
    payload: Record<string, unknown>
  ): Promise<APIResponse> {
    return this.put(`books/${id}`, { data: payload });
  }

  async deleteBook(id: number): Promise<APIResponse> {
    return this.delete(`books/${id}`);
  }
}
