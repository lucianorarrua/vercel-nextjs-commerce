import { Cart } from '../entities';

/**
 * CheckoutPort
 * Port interface for cart and checkout operations (mutations)
 * 
 * Implementations:
 * - ShopifyAdapter: Uses Shopify Storefront Cart API
 * - WhatsAppAdapter: Custom checkout via WhatsApp (future)
 */
export interface CheckoutPort {
  /**
   * Create a new empty cart
   * @returns New cart instance
   */
  createCart(): Promise<Cart>;

  /**
   * Get cart by ID (from cookie)
   * @returns Cart or undefined if cart doesn't exist or is expired
   */
  getCart(): Promise<Cart | undefined>;

  /**
   * Add items to cart
   * @param lines - Array of items to add
   * @returns Updated cart
   * @throws CartNotFoundError if cart doesn't exist
   */
  addToCart(lines: CartLine[]): Promise<Cart>;

  /**
   * Remove items from cart
   * @param lineIds - Array of line item IDs to remove
   * @returns Updated cart
   * @throws CartNotFoundError if cart doesn't exist
   */
  removeFromCart(lineIds: string[]): Promise<Cart>;

  /**
   * Update cart item quantities
   * @param lines - Array of line items with updated quantities
   * @returns Updated cart
   * @throws CartNotFoundError if cart doesn't exist
   */
  updateCart(lines: CartUpdateLine[]): Promise<Cart>;
}

/**
 * Cart line item for adding to cart
 */
export interface CartLine {
  merchandiseId: string;
  quantity: number;
}

/**
 * Cart line item for updating quantities
 */
export interface CartUpdateLine {
  id: string;
  merchandiseId: string;
  quantity: number;
}
