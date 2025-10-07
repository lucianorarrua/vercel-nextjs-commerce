import { Order, OrderStatus, Address, OrderLineItem } from '../entities';

/**
 * OrderPort
 * Port interface for order management operations
 * 
 * Implementations:
 * - ShopifyAdapter: Uses Shopify Admin API (limited in Storefront API)
 * - SupabaseAdapter: Custom order management (future)
 */
export interface OrderPort {
  /**
   * Get order by ID
   * @param id - Order identifier
   * @returns Order or undefined if not found
   * @throws OrderNotFoundError if order doesn't exist
   */
  getOrder(id: string): Promise<Order | undefined>;

  /**
   * Get orders for a customer
   * @param customerId - Customer identifier
   * @returns Array of customer orders
   */
  getCustomerOrders(customerId: string): Promise<Order[]>;

  /**
   * Create a new order (typically called after checkout)
   * @param orderData - Order creation data
   * @returns Created order
   */
  createOrder(orderData: CreateOrderInput): Promise<Order>;

  /**
   * Update order status
   * @param id - Order identifier
   * @param status - New order status
   * @returns Updated order
   * @throws OrderNotFoundError if order doesn't exist
   * @throws InvalidOrderStatusError if status transition is invalid
   */
  updateOrderStatus(id: string, status: OrderStatus): Promise<Order>;
}

/**
 * Order creation input
 */
export interface CreateOrderInput {
  lineItems: OrderLineItem[];
  shippingAddress?: Address;
  billingAddress?: Address;
}
