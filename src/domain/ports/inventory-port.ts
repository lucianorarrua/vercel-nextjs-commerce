/**
 * InventoryPort
 * Port interface for stock management operations
 * 
 * Implementations:
 * - ShopifyAdapter: Uses Shopify inventory APIs
 * - SupabaseAdapter: Custom inventory management (future)
 */
export interface InventoryPort {
  /**
   * Get available stock for a product variant
   * @param variantId - Product variant identifier
   * @returns Available stock quantity
   */
  getStock(variantId: string): Promise<number>;

  /**
   * Check if a variant is available for purchase
   * @param variantId - Product variant identifier
   * @returns True if available, false otherwise
   */
  isAvailable(variantId: string): Promise<boolean>;

  /**
   * Reserve stock for a cart (temporary hold)
   * @param variantId - Product variant identifier
   * @param quantity - Quantity to reserve
   * @throws InsufficientStockError if not enough stock
   */
  reserveStock(variantId: string, quantity: number): Promise<void>;

  /**
   * Release reserved stock (e.g., cart abandoned)
   * @param variantId - Product variant identifier
   * @param quantity - Quantity to release
   */
  releaseStock(variantId: string, quantity: number): Promise<void>;
}
