import { describe, it, expect, beforeEach } from 'vitest';
import type { PricingPort } from '../../src/domain/ports/pricing-port';
import { ShopifyPricingAdapter } from '../../src/adapters/shopify/shopify-pricing-adapter';

/**
 * Contract tests for PricingPort
 * 
 * NOTE: ShopifyPricingAdapter is a stub implementation due to
 * Shopify Storefront API limitations. Tests verify basic contract compliance.
 */

describe('PricingPort Contract', () => {
  let adapter: PricingPort;

  beforeEach(() => {
    adapter = new ShopifyPricingAdapter();
  });

  it('should get price for variant', async () => {
    const price = await adapter.getPrice('variant-123');
    expect(price).toBeDefined();
    expect(price.amount).toBeDefined();
    expect(price.currencyCode).toBeDefined();
  });

  it('should calculate discounted price', async () => {
    const calculation = await adapter.calculateDiscountedPrice('variant-123', 'DISCOUNT10');
    expect(calculation.originalPrice).toBeDefined();
    expect(calculation.discountedPrice).toBeDefined();
    expect(calculation.discountAmount).toBeDefined();
  });

  it('should validate discount code', async () => {
    const validation = await adapter.validateDiscountCode('DISCOUNT10');
    expect(validation).toBeDefined();
    expect(typeof validation.valid).toBe('boolean');
  });
});
