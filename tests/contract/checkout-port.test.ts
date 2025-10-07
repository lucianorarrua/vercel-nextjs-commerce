import { describe, it, expect, beforeEach, beforeAll, afterEach } from 'vitest';
import type { CheckoutPort } from '../../src/domain/ports/checkout-port';
import { ShopifyCheckoutAdapter } from '../../src/adapters/shopify/shopify-checkout-adapter';
import { clearMockCookies } from '../mocks/next-headers';

/**
 * Contract tests for CheckoutPort
 * Tests validate adapter implementation conforms to port contract
 */

describe('CheckoutPort Contract', () => {
  let adapter: CheckoutPort;

  beforeAll(() => {
    // Check for required environment variables
    if (!process.env.SHOPIFY_STORE_DOMAIN || !process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN) {
      throw new Error(
        'Missing required environment variables: SHOPIFY_STORE_DOMAIN and SHOPIFY_STOREFRONT_ACCESS_TOKEN'
      );
    }
  });

  beforeEach(() => {
    adapter = new ShopifyCheckoutAdapter();
    clearMockCookies();
  });

  afterEach(() => {
    clearMockCookies();
  });

  it('should create a new cart', async () => {
    const cart = await adapter.createCart();
    expect(cart).toBeDefined();
    expect(cart.lines).toEqual([]);
    expect(cart.totalQuantity).toBe(0);
  });

  it('should get existing cart', async () => {
    const cart = await adapter.getCart();
    expect(cart).toBeDefined();
  });

  it('should add items to cart', async () => {
    const cart = await adapter.addToCart([{ merchandiseId: 'test', quantity: 1 }]);
    expect(cart.lines.length).toBeGreaterThan(0);
  });

  it('should remove items from cart', async () => {
    const cart = await adapter.removeFromCart(['line-id']);
    expect(cart).toBeDefined();
  });

  it('should update cart quantities', async () => {
    const cart = await adapter.updateCart([{ id: 'line-id', merchandiseId: 'test', quantity: 2 }]);
    expect(cart).toBeDefined();
  });
});
