import { test, expect } from '@playwright/test';

/**
 * Integration tests for catalog flow
 * Tests complete UI → Port → Adapter flow
 * 
 * Scenarios from quickstart.md:
 * - Scenario 1: Browse product catalog
 * - Scenario 2: Search products
 */

test.describe('Catalog Flow Integration', () => {
  test('Scenario 1: Browse product catalog', async ({ page }) => {
    await page.goto('/');
    
    // Expect homepage to display
    await expect(page).toHaveTitle(/Next.js Commerce/);
    
    // Expect products to be visible (via CatalogPort)
    const products = page.locator('[data-testid="product-item"]');
    await expect(products.first()).toBeVisible();
  });

  test('Scenario 2: Search products', async ({ page }) => {
    await page.goto('/search');
    
    // Enter search query
    await page.fill('input[type="search"]', 'shirt');
    
    // Expect filtered results (via CatalogPort.getProducts)
    const results = page.locator('[data-testid="product-item"]');
    await expect(results.first()).toBeVisible();
  });
});
