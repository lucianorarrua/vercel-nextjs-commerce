/**
 * Shopify to Domain Entity Mappers
 * Converts Shopify API responses to framework-agnostic domain entities
 */

import type {
  Product,
  Cart,
  Collection,
  Menu,
  Page
} from '../../domain/entities';
import type {
  ShopifyProduct,
  ShopifyCart,
  ShopifyCollection,
  Connection,
  Image
} from './types';

/**
 * Remove edges/nodes wrappers from Shopify connections
 */
function removeEdgesAndNodes<T>(connection: Connection<T>): T[] {
  return connection.edges.map((edge) => edge.node);
}

/**
 * Map Shopify product to domain Product entity
 */
export function mapShopifyProduct(shopifyProduct: ShopifyProduct): Product {
  return {
    id: shopifyProduct.id,
    handle: shopifyProduct.handle,
    title: shopifyProduct.title,
    description: shopifyProduct.description,
    descriptionHtml: shopifyProduct.descriptionHtml,
    availableForSale: shopifyProduct.availableForSale,
    priceRange: shopifyProduct.priceRange,
    featuredImage: shopifyProduct.featuredImage,
    images: removeEdgesAndNodes(shopifyProduct.images),
    variants: removeEdgesAndNodes(shopifyProduct.variants),
    options: shopifyProduct.options,
    seo: shopifyProduct.seo,
    tags: shopifyProduct.tags,
    updatedAt: shopifyProduct.updatedAt
  };
}

/**
 * Map Shopify cart to domain Cart entity
 */
export function mapShopifyCart(shopifyCart: ShopifyCart): Cart {
  return {
    id: shopifyCart.id,
    checkoutUrl: shopifyCart.checkoutUrl,
    cost: shopifyCart.cost,
    lines: removeEdgesAndNodes(shopifyCart.lines),
    totalQuantity: shopifyCart.totalQuantity
  };
}

/**
 * Map Shopify collection to domain Collection entity
 */
export function mapShopifyCollection(shopifyCollection: ShopifyCollection): Collection {
  return {
    handle: shopifyCollection.handle,
    title: shopifyCollection.title,
    description: shopifyCollection.description,
    path: `/search/${shopifyCollection.handle}`,
    seo: shopifyCollection.seo,
    updatedAt: shopifyCollection.updatedAt
  };
}

/**
 * Map Shopify menu items to domain Menu entities
 */
export function mapShopifyMenu(shopifyMenuItems: Array<{ title: string; url: string }>): Menu[] {
  return shopifyMenuItems.map(item => ({
    title: item.title,
    path: item.url
  }));
}

/**
 * Map Shopify page to domain Page entity (already matches)
 */
export function mapShopifyPage(shopifyPage: Page): Page {
  return shopifyPage;
}
