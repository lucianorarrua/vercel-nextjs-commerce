import { describe, it, expect, beforeEach } from 'vitest';
import type { InventoryPort } from '../../src/domain/ports/inventory-port';
import { ShopifyInventoryAdapter } from '../../src/adapters/shopify/shopify-inventory-adapter';

/**
 * Contract tests for InventoryPort
 * 
 * NOTE: ShopifyInventoryAdapter is a stub implementation due to
 * Shopify Storefront API limitations. Tests verify basic contract compliance.
 */

describe('InventoryPort Contract', () => {
  let adapter: InventoryPort;

  beforeEach(() => {
    adapter = new ShopifyInventoryAdapter();
  });

  it('should get stock for variant', async () => {
    const stock = await adapter.getStock('variant-123');
    expect(typeof stock).toBe('number');
    expect(stock).toBeGreaterThanOrEqual(0);
  });

  it('should check availability', async () => {
    const available = await adapter.isAvailable('variant-123');
    expect(typeof available).toBe('boolean');
  });

  it('should reserve stock', async () => {
    await expect(adapter.reserveStock('variant-123', 1)).resolves.not.toThrow();
  });

  it('should release stock', async () => {
    await expect(adapter.releaseStock('variant-123', 1)).resolves.not.toThrow();
  });
});
