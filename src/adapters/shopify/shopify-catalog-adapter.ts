import type { CatalogPort, ProductQueryOptions, CollectionProductsOptions } from '../../domain/ports/catalog-port';
import type { Product, Collection, Menu, Page } from '../../domain/entities';
import { ProductNotFoundError, CollectionNotFoundError } from '../../domain/errors';
import { shopifyFetch } from './shopify-client';
import {
  mapShopifyProduct,
  mapShopifyCollection,
  mapShopifyMenu,
  mapShopifyPage
} from './mappers';
import {
  getProductQuery,
  getProductsQuery,
  getProductRecommendationsQuery
} from './queries/product';
import {
  getCollectionQuery,
  getCollectionsQuery,
  getCollectionProductsQuery
} from './queries/collection';
import { getMenuQuery } from './queries/menu';
import { getPageQuery, getPagesQuery } from './queries/page';
import type {
  ShopifyProductOperation,
  ShopifyProductsOperation,
  ShopifyProductRecommendationsOperation,
  ShopifyCollectionOperation,
  ShopifyCollectionsOperation,
  ShopifyCollectionProductsOperation,
  ShopifyMenuOperation,
  ShopifyPageOperation,
  ShopifyPagesOperation,
  Connection
} from './types';
import { TAGS, HIDDEN_PRODUCT_TAG } from '../../../lib/constants';
import { revalidateTag, unstable_cacheTag as cacheTag } from 'next/cache';

function removeEdgesAndNodes<T>(connection: Connection<T>): T[] {
  return connection.edges.map((edge) => edge.node);
}

/**
 * Cached data fetching functions
 * Extracted as standalone functions to comply with Next.js 15 caching requirements
 */
async function fetchProduct(handle: string): Promise<Product | undefined> {
  'use cache';
  cacheTag(TAGS.products);

  const res = await shopifyFetch<ShopifyProductOperation>({
    query: getProductQuery,
    variables: { handle }
  });

  return res.body.data.product
    ? mapShopifyProduct(res.body.data.product)
    : undefined;
}

async function fetchProducts(options: ProductQueryOptions): Promise<Product[]> {
  'use cache';
  cacheTag(TAGS.products);

  const res = await shopifyFetch<ShopifyProductsOperation>({
    query: getProductsQuery,
    variables: {
      query: options.query,
      sortKey: options.sortKey,
      reverse: options.reverse
    }
  });

  const shopifyProducts = removeEdgesAndNodes(res.body.data.products);

  return shopifyProducts
    .filter((product) => !product.tags.includes(HIDDEN_PRODUCT_TAG))
    .map(mapShopifyProduct);
}

async function fetchProductRecommendations(productId: string): Promise<Product[]> {
  'use cache';
  cacheTag(TAGS.products);

  const res = await shopifyFetch<ShopifyProductRecommendationsOperation>({
    query: getProductRecommendationsQuery,
    variables: { productId }
  });

  return res.body.data.productRecommendations
    .filter((product) => !product.tags.includes(HIDDEN_PRODUCT_TAG))
    .map(mapShopifyProduct);
}

async function fetchCollection(handle: string): Promise<Collection | undefined> {
  'use cache';
  cacheTag(TAGS.collections);

  const res = await shopifyFetch<ShopifyCollectionOperation>({
    query: getCollectionQuery,
    variables: { handle }
  });

  return res.body.data.collection
    ? mapShopifyCollection(res.body.data.collection)
    : undefined;
}

async function fetchCollections(): Promise<Collection[]> {
  'use cache';
  cacheTag(TAGS.collections);

  const res = await shopifyFetch<ShopifyCollectionsOperation>({
    query: getCollectionsQuery
  });

  const shopifyCollections = removeEdgesAndNodes(res.body.data.collections);
  return shopifyCollections.map(mapShopifyCollection);
}

async function fetchCollectionProducts(options: CollectionProductsOptions): Promise<Product[]> {
  'use cache';
  cacheTag(TAGS.collections);
  cacheTag(TAGS.products);

  const res = await shopifyFetch<ShopifyCollectionProductsOperation>({
    query: getCollectionProductsQuery,
    variables: {
      handle: options.collection,
      sortKey: options.sortKey,
      reverse: options.reverse
    }
  });

  if (!res.body.data.collection) {
    return [];
  }

  const shopifyProducts = removeEdgesAndNodes(res.body.data.collection.products);

  return shopifyProducts
    .filter((product) => !product.tags.includes(HIDDEN_PRODUCT_TAG))
    .map(mapShopifyProduct);
}

async function fetchMenu(handle: string): Promise<Menu[]> {
  'use cache';
  cacheTag(TAGS.collections);

  const res = await shopifyFetch<ShopifyMenuOperation>({
    query: getMenuQuery,
    variables: { handle }
  });

  return res.body.data.menu
    ? mapShopifyMenu(res.body.data.menu.items)
    : [];
}

async function fetchPage(handle: string): Promise<Page> {
  'use cache';
  cacheTag(TAGS.collections);

  const res = await shopifyFetch<ShopifyPageOperation>({
    query: getPageQuery,
    variables: { handle }
  });

  return mapShopifyPage(res.body.data.pageByHandle);
}

async function fetchPages(): Promise<Page[]> {
  'use cache';
  cacheTag(TAGS.collections);

  const res = await shopifyFetch<ShopifyPagesOperation>({
    query: getPagesQuery
  });

  return removeEdgesAndNodes(res.body.data.pages);
}

/**
 * Shopify implementation of CatalogPort
 * Uses Shopify Storefront GraphQL API
 */
export class ShopifyCatalogAdapter implements CatalogPort {
  async getProduct(handle: string): Promise<Product | undefined> {
    return fetchProduct(handle);
  }

  async getProducts(options: ProductQueryOptions): Promise<Product[]> {
    return fetchProducts(options);
  }

  async getProductRecommendations(productId: string): Promise<Product[]> {
    return fetchProductRecommendations(productId);
  }

  async getCollection(handle: string): Promise<Collection | undefined> {
    return fetchCollection(handle);
  }

  async getCollections(): Promise<Collection[]> {
    return fetchCollections();
  }

  async getCollectionProducts(options: CollectionProductsOptions): Promise<Product[]> {
    return fetchCollectionProducts(options);
  }

  async getMenu(handle: string): Promise<Menu[]> {
    return fetchMenu(handle);
  }

  async getPage(handle: string): Promise<Page> {
    return fetchPage(handle);
  }

  async getPages(): Promise<Page[]> {
    return fetchPages();
  }
}
