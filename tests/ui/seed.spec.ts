import { test, expect } from '@playwright/test';

test.describe('Bookstore App', () => {
  test('seed', async ({ page }) => {
    await page.goto('/store/books');
    await expect(page.getByRole('heading', { name: 'All Books' })).toBeVisible();
  });
});
