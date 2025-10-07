/**
 * CatalogPort Contract Specification
 * 
 * This contract defines the interface that ALL catalog adapters must implement.
 * Adapters: ShopifyAdapter (active), SupabaseAdapter (planned)
 * 
 * Contract Tests: tests/contract/catalog-port.test.ts
 */

import type {
    Collection,
    Menu,
    Page,
    Product
} from '../../../src/domain/entities';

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

/**
 * CatalogPort: Read-only product catalog operations
 */
export interface CatalogPort {
  /**
   * Get a single product by handle
   * 
   * @param handle - URL-safe product identifier
   * @returns Product if found, undefined if not found
   * @throws Never throws - returns undefined for missing products
   * 
   * Contract Requirements:
   * - MUST return undefined (not throw) when product doesn't exist
   * - MUST return Product with all required fields populated
   * - MUST include at least 1 variant
   * - MUST include at least 1 image
   */
  getProduct(handle: string): Promise<Product | undefined>;

  /**
   * Get multiple products with optional filtering
   * 
   * @param options - Query, sort, and pagination options
   * @returns Array of products (empty array if none found)
   * 
   * Contract Requirements:
   * - MUST return empty array (not throw) when no products found
   * - MUST respect sortKey and reverse if provided
   * - MUST filter by query string if provided
   * - Products MUST have all required fields
   */
  getProducts(options: ProductQueryOptions): Promise<Product[]>;

  /**
   * Get product recommendations based on a product ID
   * 
   * @param productId - Product ID to get recommendations for
   * @returns Array of recommended products (may be empty)
   * 
   * Contract Requirements:
   * - MUST return empty array if no recommendations available
   * - MUST NOT include the source product in recommendations
   * - Recommended products MUST have all required fields
   */
  getProductRecommendations(productId: string): Promise<Product[]>;

  /**
   * Get a single collection by handle
   * 
   * @param handle - URL-safe collection identifier
   * @returns Collection if found, undefined if not found
   * 
   * Contract Requirements:
   * - MUST return undefined (not throw) when collection doesn't exist
   * - MUST include valid path starting with "/search/"
   * - MUST have non-empty title
   */
  getCollection(handle: string): Promise<Collection | undefined>;

  /**
   * Get all collections
   * 
   * @returns Array of all collections
   * 
   * Contract Requirements:
   * - MUST include synthetic "All" collection at index 0
   * - MUST filter out collections with handle starting with "hidden-"
   * - MUST return at least 1 collection (the "All" collection)
   */
  getCollections(): Promise<Collection[]>;

  /**
   * Get products within a collection
   * 
   * @param options - Collection handle, sort, and pagination options
   * @returns Array of products in collection (empty if none)
   * 
   * Contract Requirements:
   * - MUST return empty array if collection doesn't exist
   * - MUST respect sortKey and reverse if provided
   * - Products MUST have all required fields
   */
  getCollectionProducts(
    options: CollectionProductsOptions
  ): Promise<Product[]>;

  /**
   * Get menu items by handle
   * 
   * @param handle - Menu identifier (e.g., "main-menu")
   * @returns Array of menu items (empty if menu doesn't exist)
   * 
   * Contract Requirements:
   * - MUST return empty array if menu doesn't exist
   * - MUST transform URLs to use /search instead of /collections
   * - MUST remove domain from paths (relative paths only)
   */
  getMenu(handle: string): Promise<Menu[]>;

  /**
   * Get a page by handle
   * 
   * @param handle - Page identifier
   * @returns Page data
   * @throws Error if page doesn't exist (different from products/collections)
   * 
   * Contract Requirements:
   * - MUST throw error if page doesn't exist (pages are required)
   * - MUST include all page fields (body, bodySummary, seo, etc.)
   */
  getPage(handle: string): Promise<Page>;

  /**
   * Get all pages
   * 
   * @returns Array of all pages
   * 
   * Contract Requirements:
   * - MUST return empty array if no pages exist
   * - Pages MUST have all required fields
   */
  getPages(): Promise<Page[]>;
}

/**
 * Contract Test Requirements
 * 
 * All implementations of CatalogPort MUST pass these tests:
 * 
 * 1. getProduct
 *    - Returns undefined for non-existent product
 *    - Returns Product with all required fields for existing product
 *    - Product has at least 1 variant
 *    - Product has at least 1 image
 * 
 * 2. getProducts
 *    - Returns empty array when no products match
 *    - Returns products sorted by sortKey when provided
 *    - Reverses order when reverse=true
 *    - Filters by query string when provided
 * 
 * 3. getProductRecommendations
 *    - Returns empty array if no recommendations
 *    - Does not include source product in results
 *    - All products have required fields
 * 
 * 4. getCollection
 *    - Returns undefined for non-existent collection
 *    - Returns Collection with path starting with "/search/"
 *    - Has non-empty title
 * 
 * 5. getCollections
 *    - Returns at least 1 collection (All collection)
 *    - First collection is "All" with handle=""
 *    - Filters out hidden-* collections
 * 
 * 6. getCollectionProducts
 *    - Returns empty array if collection doesn't exist
 *    - Returns products with all required fields
 *    - Respects sortKey and reverse options
 * 
 * 7. getMenu
 *    - Returns empty array if menu doesn't exist
 *    - Transforms /collections to /search in paths
 *    - Removes domain from paths
 * 
 * 8. getPage
 *    - Throws error if page doesn't exist
 *    - Returns page with all required fields
 * 
 * 9. getPages
 *    - Returns empty array if no pages
 *    - All pages have required fields
 */
