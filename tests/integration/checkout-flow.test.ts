import { test, expect } from '@playwright/test';

/**
 * Integration tests for checkout flow
 * Tests complete checkout and collection browsing
 * 
 * Scenarios from quickstart.md:
 * - Scenario 6: Checkout process
 * - Scenario 7: Browse collections
 * - Scenario 8: Product recommendations
 */

test.describe('Checkout Flow Integration', () => {
  test('Scenario 6: Complete checkout process', async ({ page }) => {
    // Add item to cart first
    await page.goto('/product/acme-cup');
    await page.click('button:has-text("Add to Cart")');
    
    // Click checkout (uses cart.checkoutUrl from CheckoutPort)
    await page.click('button:has-text("Checkout")');
    
    // Expect redirect to checkout URL
    await expect(page).toHaveURL(/checkout/);
  });

  test('Scenario 7: Browse collections', async ({ page }) => {
    await page.goto('/search/all-products');
    
    // Expect collection page to display (via CatalogPort.getCollection)
    await expect(page.locator('h1')).toContainText('All');
    
    // Expect products in collection
    const products = page.locator('[data-testid="product-item"]');
    await expect(products.first()).toBeVisible();
  });

  test('Scenario 8: Product recommendations', async ({ page }) => {
    await page.goto('/product/acme-cup');
    
    // Expect recommendations section (via CatalogPort.getProductRecommendations)
    const recommendations = page.locator('[data-testid="recommendations"]');
    await expect(recommendations).toBeVisible();
  });
});
