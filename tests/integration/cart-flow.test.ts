import { test, expect } from '@playwright/test';

/**
 * Integration tests for cart flow
 * Tests CheckoutPort operations through UI
 * 
 * Scenarios from quickstart.md:
 * - Scenario 3: Add to cart
 * - Scenario 4: Update quantity
 * - Scenario 5: Remove item
 */

test.describe('Cart Flow Integration', () => {
  test('Scenario 3: Add product to cart', async ({ page }) => {
    await page.goto('/product/acme-cup');
    
    // Click add to cart (via CheckoutPort.addToCart)
    await page.click('button:has-text("Add to Cart")');
    
    // Expect cart modal to open
    await expect(page.locator('[aria-label="Cart"]')).toBeVisible();
  });

  test('Scenario 4: Update cart quantity', async ({ page }) => {
    // Assumes cart has items
    await page.goto('/');
    await page.click('[aria-label="Open cart"]');
    
    // Update quantity (via CheckoutPort.updateCart)
    await page.click('button[aria-label="Increase quantity"]');
    
    // Expect quantity to update
    await expect(page.locator('[data-testid="cart-quantity"]')).toContainText('2');
  });

  test('Scenario 5: Remove item from cart', async ({ page }) => {
    // Assumes cart has items
    await page.goto('/');
    await page.click('[aria-label="Open cart"]');
    
    // Remove item (via CheckoutPort.removeFromCart)
    await page.click('button[aria-label="Remove item"]');
    
    // Expect item to be removed
    await expect(page.locator('[data-testid="empty-cart"]')).toBeVisible();
  });
});
