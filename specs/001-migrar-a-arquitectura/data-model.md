# Data Model: Hexagonal Architecture Migration

**Feature**: Migración a Arquitectura Hexagonal  
**Date**: 2025-10-05  
**Status**: Complete

## Overview

This data model defines the domain entities and port interfaces for the hexagonal architecture. All entities are framework-agnostic and independent of external APIs (Shopify, Supabase, etc.).

## Domain Entities

### Product
**Purpose**: Represents a product in the catalog  
**Source**: Extracted from existing `lib/shopify/types.ts`

```typescript
// src/domain/entities/product.ts
export interface Product {
  id: string;
  handle: string;
  title: string;
  description: string;
  descriptionHtml: string;
  availableForSale: boolean;
  priceRange: {
    minVariantPrice: Money;
    maxVariantPrice: Money;
  };
  featuredImage: Image;
  images: Image[];
  variants: ProductVariant[];
  options: ProductOption[];
  seo: SEO;
  tags: string[];
  updatedAt: string;
}

export interface ProductVariant {
  id: string;
  title: string;
  availableForSale: boolean;
  selectedOptions: SelectedOption[];
  price: Money;
}

export interface ProductOption {
  id: string;
  name: string;
  values: string[];
}

export interface SelectedOption {
  name: string;
  value: string;
}
```

**Validation Rules**:
- `id` must be non-empty string
- `handle` must be URL-safe string
- `priceRange.minVariantPrice.amount` must be >= 0
- `images` array must contain at least 1 image
- `variants` array must contain at least 1 variant

**State Transitions**: Immutable (read-only entity)

---

### Cart
**Purpose**: Represents shopping cart with line items  
**Source**: Extracted from existing `lib/shopify/types.ts`

```typescript
// src/domain/entities/cart.ts
export interface Cart {
  id: string | undefined;
  checkoutUrl: string;
  cost: {
    subtotalAmount: Money;
    totalAmount: Money;
    totalTaxAmount: Money;
  };
  lines: CartItem[];
  totalQuantity: number;
}

export interface CartItem {
  id: string | undefined;
  quantity: number;
  cost: {
    totalAmount: Money;
  };
  merchandise: {
    id: string;
    title: string;
    selectedOptions: SelectedOption[];
    product: CartProduct;
  };
}

export interface CartProduct {
  id: string;
  handle: string;
  title: string;
  featuredImage: Image;
}
```

**Validation Rules**:
- `totalQuantity` must be >= 0
- `cost.totalAmount.amount` must be >= 0
- Each `CartItem.quantity` must be > 0
- `lines` array can be empty (empty cart)

**State Transitions**:
- `undefined` → `Cart` (create cart)
- `Cart` → `Cart` (add/remove/update items)
- `Cart` → `undefined` (checkout complete, cart deleted)

---

### Collection
**Purpose**: Represents a product collection/category  
**Source**: Extracted from existing `lib/shopify/types.ts`

```typescript
// src/domain/entities/collection.ts
export interface Collection {
  handle: string;
  title: string;
  description: string;
  path: string;
  seo: SEO;
  updatedAt: string;
}
```

**Validation Rules**:
- `handle` must be URL-safe string
- `path` must start with `/search/`
- `title` must be non-empty

**State Transitions**: Immutable (read-only entity)

---

### Order
**Purpose**: Represents a completed order  
**Source**: New entity for order management port

```typescript
// src/domain/entities/order.ts
export interface Order {
  id: string;
  orderNumber: string;
  createdAt: string;
  totalAmount: Money;
  lineItems: OrderLineItem[];
  shippingAddress?: Address;
  billingAddress?: Address;
  status: OrderStatus;
}

export interface OrderLineItem {
  id: string;
  title: string;
  quantity: number;
  price: Money;
  variant: {
    id: string;
    title: string;
  };
}

export type OrderStatus = 
  | 'pending'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export interface Address {
  firstName: string;
  lastName: string;
  address1: string;
  address2?: string;
  city: string;
  province?: string;
  country: string;
  zip: string;
  phone?: string;
}
```

**Validation Rules**:
- `orderNumber` must be unique
- `totalAmount.amount` must be > 0
- `lineItems` array must not be empty
- Valid `OrderStatus` values only

**State Transitions**:
- `pending` → `processing` → `shipped` → `delivered`
- Any status → `cancelled` (if allowed by business rules)

---

### Shared Types
**Purpose**: Common types used across entities

```typescript
// src/domain/entities/shared.ts
export interface Money {
  amount: string; // Decimal string (e.g., "19.99")
  currencyCode: string; // ISO 4217 (e.g., "USD")
}

export interface Image {
  url: string;
  altText: string;
  width: number;
  height: number;
}

export interface SEO {
  title: string;
  description: string;
}

export interface Menu {
  title: string;
  path: string;
}

export interface Page {
  id: string;
  title: string;
  handle: string;
  body: string;
  bodySummary: string;
  seo?: SEO;
  createdAt: string;
  updatedAt: string;
}
```

---

## Port Interfaces

### CatalogPort
**Purpose**: Product catalog operations (read-only)  
**Implementation**: ShopifyAdapter (now), SupabaseAdapter (future)

```typescript
// src/domain/ports/catalog-port.ts
export interface CatalogPort {
  /**
   * Get a single product by handle
   * @throws ProductNotFoundError if product doesn't exist
   */
  getProduct(handle: string): Promise<Product | undefined>;

  /**
   * Get multiple products with optional filtering
   */
  getProducts(options: ProductQueryOptions): Promise<Product[]>;

  /**
   * Get product recommendations based on a product ID
   */
  getProductRecommendations(productId: string): Promise<Product[]>;

  /**
   * Get a single collection by handle
   */
  getCollection(handle: string): Promise<Collection | undefined>;

  /**
   * Get all collections
   */
  getCollections(): Promise<Collection[]>;

  /**
   * Get products within a collection
   */
  getCollectionProducts(options: CollectionProductsOptions): Promise<Product[]>;

  /**
   * Get menu items by handle
   */
  getMenu(handle: string): Promise<Menu[]>;

  /**
   * Get a page by handle
   */
  getPage(handle: string): Promise<Page>;

  /**
   * Get all pages
   */
  getPages(): Promise<Page[]>;
}

export interface ProductQueryOptions {
  query?: string;
  sortKey?: string;
  reverse?: boolean;
}

export interface CollectionProductsOptions {
  collection: string;
  sortKey?: string;
  reverse?: boolean;
}
```

---

### CheckoutPort
**Purpose**: Cart and checkout operations (mutations)  
**Implementation**: ShopifyAdapter (now), WhatsAppAdapter (future)

```typescript
// src/domain/ports/checkout-port.ts
export interface CheckoutPort {
  /**
   * Create a new empty cart
   */
  createCart(): Promise<Cart>;

  /**
   * Get cart by ID (from cookie)
   * @returns undefined if cart doesn't exist or is expired
   */
  getCart(): Promise<Cart | undefined>;

  /**
   * Add items to cart
   * @throws CartNotFoundError if cart doesn't exist
   */
  addToCart(lines: CartLine[]): Promise<Cart>;

  /**
   * Remove items from cart
   * @throws CartNotFoundError if cart doesn't exist
   */
  removeFromCart(lineIds: string[]): Promise<Cart>;

  /**
   * Update cart item quantities
   * @throws CartNotFoundError if cart doesn't exist
   */
  updateCart(lines: CartUpdateLine[]): Promise<Cart>;
}

export interface CartLine {
  merchandiseId: string;
  quantity: number;
}

export interface CartUpdateLine {
  id: string;
  merchandiseId: string;
  quantity: number;
}
```

---

### OrderPort
**Purpose**: Order management operations  
**Implementation**: ShopifyAdapter (now), SupabaseAdapter (future)

```typescript
// src/domain/ports/order-port.ts
export interface OrderPort {
  /**
   * Get order by ID
   * @throws OrderNotFoundError if order doesn't exist
   */
  getOrder(id: string): Promise<Order | undefined>;

  /**
   * Get orders for a customer
   */
  getCustomerOrders(customerId: string): Promise<Order[]>;

  /**
   * Create a new order (typically called after checkout)
   */
  createOrder(orderData: CreateOrderInput): Promise<Order>;

  /**
   * Update order status
   * @throws OrderNotFoundError if order doesn't exist
   */
  updateOrderStatus(id: string, status: OrderStatus): Promise<Order>;
}

export interface CreateOrderInput {
  lineItems: OrderLineItem[];
  shippingAddress?: Address;
  billingAddress?: Address;
}
```

---

### InventoryPort
**Purpose**: Stock management operations  
**Implementation**: ShopifyAdapter (now), SupabaseAdapter (future)

```typescript
// src/domain/ports/inventory-port.ts
export interface InventoryPort {
  /**
   * Get available stock for a product variant
   */
  getStock(variantId: string): Promise<number>;

  /**
   * Check if a variant is available for purchase
   */
  isAvailable(variantId: string): Promise<boolean>;

  /**
   * Reserve stock for a cart (temporary hold)
   * @throws InsufficientStockError if not enough stock
   */
  reserveStock(variantId: string, quantity: number): Promise<void>;

  /**
   * Release reserved stock (e.g., cart abandoned)
   */
  releaseStock(variantId: string, quantity: number): Promise<void>;
}
```

---

### PricingPort
**Purpose**: Pricing and discount operations  
**Implementation**: ShopifyAdapter (now), SupabaseAdapter (future)

```typescript
// src/domain/ports/pricing-port.ts
export interface PricingPort {
  /**
   * Get current price for a product variant
   */
  getPrice(variantId: string): Promise<Money>;

  /**
   * Calculate price with discounts applied
   */
  calculateDiscountedPrice(
    variantId: string,
    discountCode?: string
  ): Promise<PriceCalculation>;

  /**
   * Validate a discount code
   */
  validateDiscountCode(code: string): Promise<DiscountValidation>;
}

export interface PriceCalculation {
  originalPrice: Money;
  discountedPrice: Money;
  discountAmount: Money;
  discountPercentage?: number;
}

export interface DiscountValidation {
  valid: boolean;
  code?: string;
  discountPercentage?: number;
  expiresAt?: string;
}
```

---

### MessagingPort
**Purpose**: Notifications and messaging operations  
**Implementation**: WhatsAppAdapter (future), EmailAdapter (future)

```typescript
// src/domain/ports/messaging-port.ts
export interface MessagingPort {
  /**
   * Send order confirmation message
   */
  sendOrderConfirmation(order: Order, recipient: string): Promise<void>;

  /**
   * Send shipping notification
   */
  sendShippingNotification(
    order: Order,
    trackingNumber: string,
    recipient: string
  ): Promise<void>;

  /**
   * Send generic notification
   */
  sendNotification(
    recipient: string,
    subject: string,
    message: string
  ): Promise<void>;
}
```

---

## Domain Errors

```typescript
// src/domain/errors/index.ts
export class DomainError extends Error {
  constructor(message: string, public cause?: Error) {
    super(message);
    this.name = this.constructor.name;
  }
}

// Catalog errors
export class ProductNotFoundError extends DomainError {}
export class CollectionNotFoundError extends DomainError {}

// Cart/Checkout errors
export class CartNotFoundError extends DomainError {}
export class CheckoutFailedError extends DomainError {}
export class InvalidCartItemError extends DomainError {}

// Order errors
export class OrderNotFoundError extends DomainError {}
export class OrderCreationFailedError extends DomainError {}
export class InvalidOrderStatusError extends DomainError {}

// Inventory errors
export class InsufficientStockError extends DomainError {}
export class StockReservationFailedError extends DomainError {}

// Pricing errors
export class InvalidDiscountCodeError extends DomainError {}
export class PriceCalculationFailedError extends DomainError {}

// Messaging errors
export class MessageSendFailedError extends DomainError {}

// Adapter errors
export class AdapterNotFoundError extends DomainError {}
export class AdapterInitializationError extends DomainError {}
```

---

## Relationships

```
Product
  ├── has many ProductVariant
  ├── has many Image
  └── has many ProductOption

Cart
  ├── has many CartItem
  └── CartItem references Product (via CartProduct)

Collection
  └── contains many Product (via CatalogPort.getCollectionProducts)

Order
  ├── has many OrderLineItem
  ├── has one ShippingAddress (optional)
  └── has one BillingAddress (optional)
```

---

## Migration Notes

### Mapping from Current Types

| Current Type (lib/shopify/types.ts) | Domain Entity | Changes |
|--------------------------------------|---------------|---------|
| `ShopifyProduct` | `Product` | Remove `ShopifyProduct`, use `Product` directly |
| `ShopifyCart` | `Cart` | Remove connection wrappers (`edges`, `nodes`) |
| `ShopifyCollection` | `Collection` | Add `path` field (computed) |
| N/A (new) | `Order` | New entity for order management |

### Breaking Changes from Current Implementation

None - domain entities maintain same structure as current types, just moved to domain layer.

---

**Status**: ✅ Data model complete - ready for contract generation
