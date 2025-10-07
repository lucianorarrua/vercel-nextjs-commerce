import { Money, Image } from './shared';
import { SelectedOption } from './product';

/**
 * Cart entity
 * Represents a shopping cart with line items
 * 
 * Validation rules:
 * - totalQuantity must be >= 0
 * - cost.totalAmount.amount must be >= 0
 * - Each CartItem.quantity must be > 0
 * - lines array can be empty (empty cart)
 * 
 * State transitions:
 * - undefined → Cart (create cart)
 * - Cart → Cart (add/remove/update items)
 * - Cart → undefined (checkout complete, cart deleted)
 */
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

/**
 * Cart item
 * Represents a single line item in the cart
 */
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

/**
 * Cart product
 * Simplified product representation for cart items
 */
export interface CartProduct {
  id: string;
  handle: string;
  title: string;
  featuredImage: Image;
}
