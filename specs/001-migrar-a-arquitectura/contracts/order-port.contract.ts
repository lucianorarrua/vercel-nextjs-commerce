/**
 * OrderPort Contract Specification
 * 
 * This contract defines the interface that ALL order management adapters must implement.
 * Adapters: ShopifyAdapter (active), SupabaseAdapter (planned)
 * 
 * Contract Tests: tests/contract/order-port.test.ts
 */

import type { Address, Order, OrderLineItem, OrderStatus } from '../../../src/domain/entities';

export interface CreateOrderInput {
  lineItems: OrderLineItem[];
  shippingAddress?: Address;
  billingAddress?: Address;
}

/**
 * OrderPort: Order management operations
 */
export interface OrderPort {
  /**
   * Get order by ID
   * 
   * @param id - Order ID
   * @returns Order if found, undefined if not found
   * 
   * Contract Requirements:
   * - MUST return undefined for non-existent orders
   * - MUST include all line items with full details
   * - MUST include addresses if present
   * - MUST have valid OrderStatus
   */
  getOrder(id: string): Promise<Order | undefined>;

  /**
   * Get all orders for a customer
   * 
   * @param customerId - Customer ID
   * @returns Array of orders (empty if customer has no orders)
   * 
   * Contract Requirements:
   * - MUST return empty array if customer doesn't exist
   * - MUST return orders sorted by createdAt (newest first)
   * - All orders MUST have required fields
   */
  getCustomerOrders(customerId: string): Promise<Order[]>;

  /**
   * Create a new order
   * 
   * @param orderData - Order details (line items, addresses)
   * @returns Created order with ID assigned
   * @throws OrderCreationFailedError if creation fails
   * 
   * Contract Requirements:
   * - MUST assign unique order ID
   * - MUST assign unique orderNumber
   * - MUST set status to "pending"
   * - MUST calculate totalAmount from line items
   * - MUST include all line items in created order
   * - MUST validate lineItems is not empty
   */
  createOrder(orderData: CreateOrderInput): Promise<Order>;

  /**
   * Update order status
   * 
   * @param id - Order ID
   * @param status - New order status
   * @returns Updated order
   * @throws OrderNotFoundError if order doesn't exist
   * @throws InvalidOrderStatusError if status transition invalid
   * 
   * Contract Requirements:
   * - MUST validate status is valid OrderStatus value
   * - MUST validate status transitions (e.g., can't go from delivered to pending)
   * - MUST throw OrderNotFoundError if order doesn't exist
   * - MUST throw InvalidOrderStatusError for invalid transitions
   */
  updateOrderStatus(id: string, status: OrderStatus): Promise<Order>;
}

/**
 * Valid Order Status Transitions
 * 
 * - pending → processing, cancelled
 * - processing → shipped, cancelled
 * - shipped → delivered, cancelled (if not yet delivered)
 * - delivered → (terminal state, no transitions)
 * - cancelled → (terminal state, no transitions)
 */

/**
 * Contract Test Requirements
 * 
 * All implementations of OrderPort MUST pass these tests:
 * 
 * 1. getOrder
 *    - Returns undefined for non-existent order
 *    - Returns Order with all required fields
 *    - Order has non-empty lineItems array
 *    - Order has valid OrderStatus
 *    - Order has valid totalAmount (> 0)
 *    - Addresses included if present
 * 
 * 2. getCustomerOrders
 *    - Returns empty array for non-existent customer
 *    - Returns orders sorted by createdAt descending
 *    - All orders have required fields
 *    - Handles customer with no orders gracefully
 * 
 * 3. createOrder
 *    - Creates order with unique ID
 *    - Creates order with unique orderNumber
 *    - Sets initial status to "pending"
 *    - Calculates totalAmount from lineItems
 *    - Includes all lineItems in response
 *    - Throws error if lineItems is empty
 *    - Includes addresses if provided
 *    - Sets createdAt timestamp
 * 
 * 4. updateOrderStatus
 *    - Throws OrderNotFoundError for non-existent order
 *    - Updates status successfully for valid transition
 *    - Throws InvalidOrderStatusError for invalid status value
 *    - Throws InvalidOrderStatusError for invalid transition
 *    - Validates: pending → processing (valid)
 *    - Validates: delivered → pending (invalid)
 *    - Validates: Any → cancelled (valid)
 * 
 * 5. Data Validation
 *    - orderNumber must be unique across all orders
 *    - lineItems array must not be empty
 *    - Each lineItem must have quantity > 0
 *    - totalAmount must match sum of lineItem prices
 *    - OrderStatus must be one of: pending, processing, shipped, delivered, cancelled
 * 
 * 6. Address Handling
 *    - shippingAddress is optional
 *    - billingAddress is optional
 *    - Address fields validated when present (non-empty strings)
 */
