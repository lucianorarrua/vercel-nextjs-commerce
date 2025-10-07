/**
 * Domain error types
 * Framework-agnostic error hierarchy for hexagonal architecture
 */

/**
 * Base domain error class
 * All domain-specific errors extend from this class
 */
export class DomainError extends Error {
  constructor(message: string, public cause?: Error) {
    super(message);
    this.name = this.constructor.name;
    // Maintains proper stack trace for where error was thrown (only available on V8)
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

// ============================================================================
// Catalog Errors
// ============================================================================

/**
 * Thrown when a requested product cannot be found
 */
export class ProductNotFoundError extends DomainError {
  constructor(productId: string, cause?: Error) {
    super(`Product not found: ${productId}`, cause);
  }
}

/**
 * Thrown when a requested collection cannot be found
 */
export class CollectionNotFoundError extends DomainError {
  constructor(collectionHandle: string, cause?: Error) {
    super(`Collection not found: ${collectionHandle}`, cause);
  }
}

// ============================================================================
// Cart/Checkout Errors
// ============================================================================

/**
 * Thrown when a cart operation fails because the cart doesn't exist
 */
export class CartNotFoundError extends DomainError {
  constructor(cartId?: string, cause?: Error) {
    super(`Cart not found${cartId ? `: ${cartId}` : ''}`, cause);
  }
}

/**
 * Thrown when checkout process fails
 */
export class CheckoutFailedError extends DomainError {
  constructor(reason: string, cause?: Error) {
    super(`Checkout failed: ${reason}`, cause);
  }
}

/**
 * Thrown when cart item validation fails
 */
export class InvalidCartItemError extends DomainError {
  constructor(reason: string, cause?: Error) {
    super(`Invalid cart item: ${reason}`, cause);
  }
}

// ============================================================================
// Order Errors
// ============================================================================

/**
 * Thrown when a requested order cannot be found
 */
export class OrderNotFoundError extends DomainError {
  constructor(orderId: string, cause?: Error) {
    super(`Order not found: ${orderId}`, cause);
  }
}

/**
 * Thrown when order creation fails
 */
export class OrderCreationFailedError extends DomainError {
  constructor(reason: string, cause?: Error) {
    super(`Order creation failed: ${reason}`, cause);
  }
}

/**
 * Thrown when an invalid order status transition is attempted
 */
export class InvalidOrderStatusError extends DomainError {
  constructor(currentStatus: string, targetStatus: string, cause?: Error) {
    super(`Invalid order status transition: ${currentStatus} → ${targetStatus}`, cause);
  }
}

// ============================================================================
// Inventory Errors
// ============================================================================

/**
 * Thrown when requested quantity exceeds available stock
 */
export class InsufficientStockError extends DomainError {
  constructor(variantId: string, requested: number, available: number, cause?: Error) {
    super(
      `Insufficient stock for variant ${variantId}: requested ${requested}, available ${available}`,
      cause
    );
  }
}

/**
 * Thrown when stock reservation fails
 */
export class StockReservationFailedError extends DomainError {
  constructor(variantId: string, reason: string, cause?: Error) {
    super(`Stock reservation failed for variant ${variantId}: ${reason}`, cause);
  }
}

// ============================================================================
// Pricing Errors
// ============================================================================

/**
 * Thrown when a discount code is invalid or expired
 */
export class InvalidDiscountCodeError extends DomainError {
  constructor(code: string, reason: string, cause?: Error) {
    super(`Invalid discount code '${code}': ${reason}`, cause);
  }
}

/**
 * Thrown when price calculation fails
 */
export class PriceCalculationFailedError extends DomainError {
  constructor(reason: string, cause?: Error) {
    super(`Price calculation failed: ${reason}`, cause);
  }
}

// ============================================================================
// Messaging Errors
// ============================================================================

/**
 * Thrown when message sending fails
 */
export class MessageSendFailedError extends DomainError {
  constructor(recipient: string, reason: string, cause?: Error) {
    super(`Failed to send message to ${recipient}: ${reason}`, cause);
  }
}

// ============================================================================
// Adapter Errors
// ============================================================================

/**
 * Thrown when a requested adapter is not found or not configured
 */
export class AdapterNotFoundError extends DomainError {
  constructor(adapterType: string, cause?: Error) {
    super(`Adapter not found: ${adapterType}`, cause);
  }
}

/**
 * Thrown when adapter initialization fails
 */
export class AdapterInitializationError extends DomainError {
  constructor(adapterType: string, reason: string, cause?: Error) {
    super(`Failed to initialize ${adapterType} adapter: ${reason}`, cause);
  }
}
