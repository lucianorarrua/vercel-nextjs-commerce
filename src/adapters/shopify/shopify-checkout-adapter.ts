import type { CheckoutPort, CartLine, CartUpdateLine } from '../../domain/ports/checkout-port';
import type { Cart } from '../../domain/entities';
import { CartNotFoundError } from '../../domain/errors';
import { shopifyFetch } from './shopify-client';
import { mapShopifyCart } from './mappers';
import {
  createCartMutation,
  addToCartMutation,
  removeFromCartMutation,
  editCartItemsMutation
} from './mutations/cart';
import { getCartQuery } from './queries/cart';
import type {
  ShopifyCreateCartOperation,
  ShopifyCartOperation,
  ShopifyAddToCartOperation,
  ShopifyRemoveFromCartOperation,
  ShopifyUpdateCartOperation
} from './types';
import { cookies } from 'next/headers';
import { TAGS } from '../../../lib/constants';
import { revalidateTag } from 'next/cache';

const CART_COOKIE_NAME = 'cartId';

/**
 * Shopify implementation of CheckoutPort
 * Uses Shopify Storefront Cart API
 */
export class ShopifyCheckoutAdapter implements CheckoutPort {
  private async getCartId(): Promise<string | undefined> {
    const cookieStore = await cookies();
    return cookieStore.get(CART_COOKIE_NAME)?.value;
  }

  private async setCartId(cartId: string): Promise<void> {
    const cookieStore = await cookies();
    cookieStore.set(CART_COOKIE_NAME, cartId);
  }

  async createCart(): Promise<Cart> {
    const res = await shopifyFetch<ShopifyCreateCartOperation>({
      query: createCartMutation
    });

    const cart = mapShopifyCart(res.body.data.cartCreate.cart);
    
    if (cart.id) {
      await this.setCartId(cart.id);
    }

    revalidateTag(TAGS.cart);
    return cart;
  }

  async getCart(): Promise<Cart | undefined> {
    const cartId = await this.getCartId();

    if (!cartId) {
      return undefined;
    }

    const res = await shopifyFetch<ShopifyCartOperation>({
      query: getCartQuery,
      variables: { cartId }
    });

    if (!res.body.data.cart) {
      return undefined;
    }

    return mapShopifyCart(res.body.data.cart);
  }

  async addToCart(lines: CartLine[]): Promise<Cart> {
    const cartId = await this.getCartId();

    if (!cartId) {
      throw new CartNotFoundError();
    }

    const res = await shopifyFetch<ShopifyAddToCartOperation>({
      query: addToCartMutation,
      variables: {
        cartId,
        lines
      }
    });

    revalidateTag(TAGS.cart);
    return mapShopifyCart(res.body.data.cartLinesAdd.cart);
  }

  async removeFromCart(lineIds: string[]): Promise<Cart> {
    const cartId = await this.getCartId();

    if (!cartId) {
      throw new CartNotFoundError();
    }

    const res = await shopifyFetch<ShopifyRemoveFromCartOperation>({
      query: removeFromCartMutation,
      variables: {
        cartId,
        lineIds
      }
    });

    revalidateTag(TAGS.cart);
    return mapShopifyCart(res.body.data.cartLinesRemove.cart);
  }

  async updateCart(lines: CartUpdateLine[]): Promise<Cart> {
    const cartId = await this.getCartId();

    if (!cartId) {
      throw new CartNotFoundError();
    }

    const res = await shopifyFetch<ShopifyUpdateCartOperation>({
      query: editCartItemsMutation,
      variables: {
        cartId,
        lines
      }
    });

    revalidateTag(TAGS.cart);
    return mapShopifyCart(res.body.data.cartLinesUpdate.cart);
  }
}
