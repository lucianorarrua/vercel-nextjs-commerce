import { Product, Collection, Menu, Page } from '../entities';

/**
 * CatalogPort
 * Port interface for product catalog operations (read-only)
 * 
 * Implementations:
 * - ShopifyAdapter: Uses Shopify Storefront GraphQL API
 * - SupabaseAdapter: Uses Supabase database (future)
 */
export interface CatalogPort {
  /**
   * Get a single product by handle
   * @param handle - URL-safe product identifier
   * @returns Product or undefined if not found
   * @throws ProductNotFoundError if product doesn't exist in some implementations
   */
  getProduct(handle: string): Promise<Product | undefined>;

  /**
   * Get multiple products with optional filtering
   * @param options - Query options (search, sort, pagination)
   * @returns Array of products matching criteria
   */
  getProducts(options: ProductQueryOptions): Promise<Product[]>;

  /**
   * Get product recommendations based on a product ID
   * @param productId - Product identifier
   * @returns Array of recommended products
   */
  getProductRecommendations(productId: string): Promise<Product[]>;

  /**
   * Get a single collection by handle
   * @param handle - URL-safe collection identifier
   * @returns Collection or undefined if not found
   */
  getCollection(handle: string): Promise<Collection | undefined>;

  /**
   * Get all collections
   * @returns Array of all collections
   */
  getCollections(): Promise<Collection[]>;

  /**
   * Get products within a collection
   * @param options - Collection and filter options
   * @returns Array of products in the collection
   */
  getCollectionProducts(options: CollectionProductsOptions): Promise<Product[]>;

  /**
   * Get menu items by handle
   * @param handle - Menu identifier
   * @returns Array of menu items
   */
  getMenu(handle: string): Promise<Menu[]>;

  /**
   * Get a page by handle
   * @param handle - URL-safe page identifier
   * @returns Page content
   */
  getPage(handle: string): Promise<Page>;

  /**
   * Get all pages
   * @returns Array of all pages
   */
  getPages(): Promise<Page[]>;
}

/**
 * Product query options
 */
export interface ProductQueryOptions {
  query?: string;
  sortKey?: string;
  reverse?: boolean;
}

/**
 * Collection products query options
 */
export interface CollectionProductsOptions {
  collection: string;
  sortKey?: string;
  reverse?: boolean;
}
