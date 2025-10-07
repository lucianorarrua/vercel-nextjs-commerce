import type { InventoryPort } from '../../domain/ports/inventory-port';
import { InsufficientStockError } from '../../domain/errors';

/**
 * Shopify implementation of InventoryPort
 * 
 * NOTE: This is a stub implementation. Shopify Storefront API provides limited
 * inventory information through the product availableForSale field.
 * For full inventory management, the Shopify Admin API would be required.
 */
export class ShopifyInventoryAdapter implements InventoryPort {
  async getStock(variantId: string): Promise<number> {
    // Shopify Storefront API doesn't expose exact stock quantities
    // This would require Admin API access
    console.warn('ShopifyInventoryAdapter.getStock: Stub implementation - returns mock data');
    return 100; // Mock available stock
  }

  async isAvailable(variantId: string): Promise<boolean> {
    // This information is available through product.availableForSale
    // but requires querying the product first
    console.warn('ShopifyInventoryAdapter.isAvailable: Stub implementation');
    return true;
  }

  async reserveStock(variantId: string, quantity: number): Promise<void> {
    // Stock reservation requires custom backend or Admin API
    console.warn('ShopifyInventoryAdapter.reserveStock: Stub implementation - no-op');
    // No-op: Shopify handles this internally during checkout
  }

  async releaseStock(variantId: string, quantity: number): Promise<void> {
    // Stock release requires custom backend or Admin API
    console.warn('ShopifyInventoryAdapter.releaseStock: Stub implementation - no-op');
    // No-op: Shopify handles this internally when carts are abandoned
  }
}
