import { Money } from '../entities';

/**
 * PricingPort
 * Port interface for pricing and discount operations
 * 
 * Implementations:
 * - ShopifyAdapter: Uses Shopify pricing and discount APIs
 * - SupabaseAdapter: Custom pricing engine (future)
 */
export interface PricingPort {
  /**
   * Get current price for a product variant
   * @param variantId - Product variant identifier
   * @returns Current price
   */
  getPrice(variantId: string): Promise<Money>;

  /**
   * Calculate price with discounts applied
   * @param variantId - Product variant identifier
   * @param discountCode - Optional discount code
   * @returns Price calculation with discount details
   */
  calculateDiscountedPrice(
    variantId: string,
    discountCode?: string
  ): Promise<PriceCalculation>;

  /**
   * Validate a discount code
   * @param code - Discount code to validate
   * @returns Validation result with discount details
   */
  validateDiscountCode(code: string): Promise<DiscountValidation>;
}

/**
 * Price calculation result
 */
export interface PriceCalculation {
  originalPrice: Money;
  discountedPrice: Money;
  discountAmount: Money;
  discountPercentage?: number;
}

/**
 * Discount validation result
 */
export interface DiscountValidation {
  valid: boolean;
  code?: string;
  discountPercentage?: number;
  expiresAt?: string;
}
