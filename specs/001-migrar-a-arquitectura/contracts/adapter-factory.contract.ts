/**
 * Adapter Factory Contract Specification
 * 
 * This contract defines how adapters are configured and instantiated.
 * Used by: application layer to get adapter instances
 * 
 * Contract Tests: tests/contract/adapter-factory.test.ts
 */

import type { CatalogPort } from './catalog-port.contract';
import type { CheckoutPort } from './checkout-port.contract';
import type { OrderPort } from './order-port.contract';

/**
 * Environment Configuration Schema
 * 
 * All required environment variables for adapter configuration
 */
export interface AdapterConfig {
  // Adapter selection (per domain)
  CATALOG_ADAPTER: 'shopify' | 'supabase';
  CHECKOUT_ADAPTER: 'shopify' | 'whatsapp';
  ORDER_ADAPTER: 'shopify' | 'supabase';
  INVENTORY_ADAPTER: 'shopify' | 'supabase';
  PRICING_ADAPTER: 'shopify' | 'supabase';
  MESSAGING_ADAPTER: 'whatsapp' | 'email';

  // Shopify configuration (required if any adapter = 'shopify')
  SHOPIFY_STORE_DOMAIN?: string;
  SHOPIFY_STOREFRONT_ACCESS_TOKEN?: string;
  SHOPIFY_REVALIDATION_SECRET?: string;

  // Supabase configuration (required if any adapter = 'supabase')
  SUPABASE_URL?: string;
  SUPABASE_ANON_KEY?: string;

  // WhatsApp configuration (required if any adapter = 'whatsapp')
  WHATSAPP_PHONE_NUMBER_ID?: string;
  WHATSAPP_ACCESS_TOKEN?: string;
}

/**
 * AdapterFactory: Dependency injection for ports
 * 
 * Responsible for:
 * - Reading environment configuration
 * - Validating configuration at startup
 * - Instantiating correct adapters based on config
 * - Caching adapter instances (singleton pattern)
 */
export interface AdapterFactory {
  /**
   * Get catalog adapter instance
   * 
   * @returns CatalogPort implementation based on CATALOG_ADAPTER env var
   * @throws AdapterInitializationError if adapter can't be created
   * 
   * Contract Requirements:
   * - MUST validate required env vars for selected adapter
   * - MUST return singleton instance (same instance on multiple calls)
   * - MUST throw descriptive error if configuration invalid
   */
  getCatalogAdapter(): CatalogPort;

  /**
   * Get checkout adapter instance
   * 
   * @returns CheckoutPort implementation based on CHECKOUT_ADAPTER env var
   * @throws AdapterInitializationError if adapter can't be created
   * 
   * Contract Requirements:
   * - MUST validate required env vars for selected adapter
   * - MUST return singleton instance
   * - MUST throw descriptive error if configuration invalid
   */
  getCheckoutAdapter(): CheckoutPort;

  /**
   * Get order adapter instance
   * 
   * @returns OrderPort implementation based on ORDER_ADAPTER env var
   * @throws AdapterInitializationError if adapter can't be created
   * 
   * Contract Requirements:
   * - MUST validate required env vars for selected adapter
   * - MUST return singleton instance
   * - MUST throw descriptive error if configuration invalid
   */
  getOrderAdapter(): OrderPort;

  /**
   * Validate all adapter configuration at startup
   * 
   * @throws AdapterInitializationError if any adapter config invalid
   * 
   * Contract Requirements:
   * - MUST be called during application initialization
   * - MUST validate ALL configured adapters (even if not used yet)
   * - MUST fail fast with descriptive errors
   * - MUST check that required env vars are present for each adapter
   * 
   * Example validation rules:
   * - If CATALOG_ADAPTER=shopify, SHOPIFY_STORE_DOMAIN must be set
   * - If CHECKOUT_ADAPTER=whatsapp, WHATSAPP_ACCESS_TOKEN must be set
   * - All adapter types must have valid values (from enum)
   */
  validateConfiguration(): void;
}

/**
 * Contract Test Requirements
 * 
 * All implementations of AdapterFactory MUST pass these tests:
 * 
 * 1. getCatalogAdapter
 *    - Returns ShopifyCatalogAdapter when CATALOG_ADAPTER=shopify
 *    - Returns SupabaseCatalogAdapter when CATALOG_ADAPTER=supabase
 *    - Returns same instance on multiple calls (singleton)
 *    - Throws AdapterInitializationError if SHOPIFY_STORE_DOMAIN missing (when adapter=shopify)
 *    - Throws AdapterInitializationError if SUPABASE_URL missing (when adapter=supabase)
 * 
 * 2. getCheckoutAdapter
 *    - Returns ShopifyCheckoutAdapter when CHECKOUT_ADAPTER=shopify
 *    - Returns WhatsAppCheckoutAdapter when CHECKOUT_ADAPTER=whatsapp
 *    - Returns same instance on multiple calls (singleton)
 *    - Throws AdapterInitializationError if required env vars missing
 * 
 * 3. getOrderAdapter
 *    - Returns ShopifyOrderAdapter when ORDER_ADAPTER=shopify
 *    - Returns SupabaseOrderAdapter when ORDER_ADAPTER=supabase
 *    - Returns same instance on multiple calls (singleton)
 *    - Throws AdapterInitializationError if required env vars missing
 * 
 * 4. validateConfiguration
 *    - Throws error if CATALOG_ADAPTER has invalid value
 *    - Throws error if required Shopify env vars missing (when any adapter=shopify)
 *    - Throws error if required Supabase env vars missing (when any adapter=supabase)
 *    - Throws error if required WhatsApp env vars missing (when any adapter=whatsapp)
 *    - Passes when all configurations are valid
 *    - Error messages are descriptive (mention which env var missing)
 * 
 * 5. Environment Variable Defaults
 *    - CATALOG_ADAPTER defaults to 'shopify' if not set
 *    - CHECKOUT_ADAPTER defaults to 'shopify' if not set
 *    - ORDER_ADAPTER defaults to 'shopify' if not set
 *    - INVENTORY_ADAPTER defaults to 'shopify' if not set
 *    - PRICING_ADAPTER defaults to 'shopify' if not set
 *    - MESSAGING_ADAPTER defaults to 'whatsapp' if not set
 * 
 * 6. Error Handling
 *    - AdapterInitializationError extends DomainError
 *    - Error message includes adapter type and missing configuration
 *    - Example: "Failed to initialize ShopifyCatalogAdapter: SHOPIFY_STORE_DOMAIN is required"
 * 
 * 7. Zod Schema Validation (Implementation Detail)
 *    - Environment config uses Zod schema for validation
 *    - Schema validates at application startup (before serving requests)
 *    - Invalid config prevents application from starting
 *    - Validation errors are logged clearly
 */

/**
 * Example Usage
 * 
 * ```typescript
 * // In Next.js Server Component
 * import { adapterFactory } from '@/application/services/adapter-factory';
 * 
 * export default async function ProductPage({ params }) {
 *   const catalog = adapterFactory.getCatalogAdapter();
 *   const product = await catalog.getProduct(params.handle);
 *   
 *   return <ProductDisplay product={product} />;
 * }
 * ```
 * 
 * ```typescript
 * // In Next.js instrumentation.ts (application startup)
 * export function register() {
 *   adapterFactory.validateConfiguration();
 *   console.log('All adapters configured successfully');
 * }
 * ```
 */
