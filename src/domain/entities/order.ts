import { Money } from './shared';

/**
 * Order entity
 * Represents a completed order
 * 
 * Validation rules:
 * - orderNumber must be unique
 * - totalAmount.amount must be > 0
 * - lineItems array must not be empty
 * - Valid OrderStatus values only
 * 
 * State transitions:
 * - pending → processing → shipped → delivered
 * - Any status → cancelled (if allowed by business rules)
 */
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

/**
 * Order line item
 * Represents a single item in an order
 */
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

/**
 * Order status enumeration
 */
export type OrderStatus = 
  | 'pending'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

/**
 * Address entity
 * Represents a shipping or billing address
 */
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
