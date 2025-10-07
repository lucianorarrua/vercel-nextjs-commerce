/**
 * CheckoutPort Contract Specification
 * 
 * This contract defines the interface that ALL checkout adapters must implement.
 * Adapters: ShopifyAdapter (active), WhatsAppAdapter (planned)
 * 
 * Contract Tests: tests/contract/checkout-port.test.ts
 */

import type { Cart } from '../../../src/domain/entities';

export interface CartLine {
  merchandiseId: string;
  quantity: number;
}

export interface CartUpdateLine {
  id: string;
  merchandiseId: string;
  quantity: number;
}

/**
 * CheckoutPort: Cart and checkout mutation operations
 */
export interface CheckoutPort {
  /**
   * Create a new empty cart
   * 
   * @returns New cart with id and checkoutUrl
   * 
   * Contract Requirements:
   * - MUST return cart with valid id (non-undefined)
   * - MUST return cart with valid checkoutUrl
   * - MUST return cart with empty lines array
   * - MUST return cart with totalQuantity = 0
   * - MUST return cart with cost.totalAmount.amount = "0.0"
   */
  createCart(): Promise<Cart>;

  /**
   * Get cart by ID (typically from cookie)
   * 
   * @returns Cart if exists and valid, undefined if not found or expired
   * 
   * Contract Requirements:
   * - MUST return undefined if cart doesn't exist
   * - MUST return undefined if cart is expired/checked out
   * - MUST return Cart with all fields populated if valid
   * - MUST include all line items with merchandise details
   */
  getCart(): Promise<Cart | undefined>;

  /**
   * Add items to cart
   * 
   * @param lines - Array of items to add (merchandiseId + quantity)
   * @returns Updated cart with new items
   * @throws CartNotFoundError if cart doesn't exist
   * 
   * Contract Requirements:
   * - MUST throw CartNotFoundError if cart ID invalid
   * - MUST add all lines to cart
   * - MUST update totalQuantity correctly
   * - MUST recalculate cost.totalAmount
   * - MUST merge duplicate merchandiseId (sum quantities)
   */
  addToCart(lines: CartLine[]): Promise<Cart>;

  /**
   * Remove items from cart
   * 
   * @param lineIds - Array of line item IDs to remove
   * @returns Updated cart without removed items
   * @throws CartNotFoundError if cart doesn't exist
   * 
   * Contract Requirements:
   * - MUST throw CartNotFoundError if cart ID invalid
   * - MUST remove all specified line items
   * - MUST update totalQuantity correctly
   * - MUST recalculate cost.totalAmount
   * - MUST ignore non-existent lineIds (no error)
   */
  removeFromCart(lineIds: string[]): Promise<Cart>;

  /**
   * Update cart item quantities
   * 
   * @param lines - Array of line items to update (id + new quantity)
   * @returns Updated cart with modified quantities
   * @throws CartNotFoundError if cart doesn't exist
   * 
   * Contract Requirements:
   * - MUST throw CartNotFoundError if cart ID invalid
   * - MUST update all specified line item quantities
   * - MUST update totalQuantity correctly
   * - MUST recalculate cost.totalAmount
   * - MUST remove line items if quantity = 0
   * - MUST ignore non-existent line IDs (no error)
   */
  updateCart(lines: CartUpdateLine[]): Promise<Cart>;
}

/**
 * Contract Test Requirements
 * 
 * All implementations of CheckoutPort MUST pass these tests:
 * 
 * 1. createCart
 *    - Returns cart with non-undefined id
 *    - Returns cart with valid checkoutUrl (URL format)
 *    - Returns cart with empty lines array
 *    - Returns cart with totalQuantity = 0
 *    - Returns cart with cost.totalAmount.amount = "0.0"
 *    - Returns cart with valid currencyCode
 * 
 * 2. getCart
 *    - Returns undefined when cart doesn't exist
 *    - Returns undefined when cart is checked out (null in API)
 *    - Returns Cart with all fields when valid
 *    - Cart.lines includes merchandise.product details
 *    - Cart cost is calculated correctly
 * 
 * 3. addToCart
 *    - Throws CartNotFoundError when cart ID invalid
 *    - Adds single item to empty cart successfully
 *    - Adds multiple items in one call successfully
 *    - Merges duplicate merchandiseId (adds quantities)
 *    - Updates totalQuantity correctly
 *    - Recalculates cost.totalAmount correctly
 *    - Each line item has valid merchandise details
 * 
 * 4. removeFromCart
 *    - Throws CartNotFoundError when cart ID invalid
 *    - Removes single item successfully
 *    - Removes multiple items in one call successfully
 *    - Ignores non-existent line IDs (no error)
 *    - Updates totalQuantity correctly
 *    - Recalculates cost.totalAmount correctly
 *    - Returns empty cart when all items removed
 * 
 * 5. updateCart
 *    - Throws CartNotFoundError when cart ID invalid
 *    - Updates single item quantity successfully
 *    - Updates multiple items in one call successfully
 *    - Removes item when quantity = 0
 *    - Ignores non-existent line IDs (no error)
 *    - Updates totalQuantity correctly
 *    - Recalculates cost.totalAmount correctly
 *    - Validates quantity > 0 (or removes item)
 * 
 * 6. Error Handling
 *    - All cart operations read cart ID from cookies
 *    - Cookie named "cartId" is used
 *    - CartNotFoundError extends DomainError
 *    - Error messages are descriptive
 * 
 * 7. Cost Calculation
 *    - cost.subtotalAmount calculated correctly
 *    - cost.totalAmount = subtotal + tax
 *    - cost.totalTaxAmount defaults to 0.0 if not provided
 *    - All Money amounts use same currencyCode
 */
