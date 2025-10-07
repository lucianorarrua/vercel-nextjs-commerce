/**
 * Adapter Factory
 * Dependency injection for adapter selection based on environment configuration
 * Implements singleton pattern to reuse adapter instances
 */

import type { CatalogPort } from '../../domain/ports/catalog-port';
import type { CheckoutPort } from '../../domain/ports/checkout-port';
import type { OrderPort } from '../../domain/ports/order-port';
import { AdapterInitializationError, AdapterNotFoundError } from '../../domain/errors';
import { env } from '../config/env';
import { ShopifyCatalogAdapter } from '../../adapters/shopify/shopify-catalog-adapter';
import { ShopifyCheckoutAdapter } from '../../adapters/shopify/shopify-checkout-adapter';
import { ShopifyOrderAdapter } from '../../adapters/shopify/shopify-order-adapter';

/**
 * Adapter Factory class
 * Manages adapter instantiation and configuration validation
 */
class AdapterFactory {
  private catalogAdapter: CatalogPort | null = null;
  private checkoutAdapter: CheckoutPort | null = null;
  private orderAdapter: OrderPort | null = null;
  private configValidated: boolean = false;

  /**
   * Validate configuration before creating adapters
   * Ensures required environment variables are present
   */
  private validateConfiguration(): void {
    if (this.configValidated) {
      return;
    }

    // Validate Shopify configuration if any adapter uses Shopify
    const usesShopify =
      env.CATALOG_ADAPTER === 'shopify' ||
      env.CHECKOUT_ADAPTER === 'shopify' ||
      env.ORDER_ADAPTER === 'shopify';

    if (usesShopify) {
      if (!process.env.SHOPIFY_STORE_DOMAIN) {
        throw new AdapterInitializationError(
          'shopify',
          'SHOPIFY_STORE_DOMAIN environment variable is required'
        );
      }
      if (!process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN) {
        throw new AdapterInitializationError(
          'shopify',
          'SHOPIFY_STOREFRONT_ACCESS_TOKEN environment variable is required'
        );
      }
    }

    this.configValidated = true;
  }

  /**
   * Get CatalogPort adapter instance
   * Returns singleton instance based on env.CATALOG_ADAPTER
   */
  getCatalogAdapter(): CatalogPort {
    this.validateConfiguration();

    if (this.catalogAdapter) {
      return this.catalogAdapter;
    }

    switch (env.CATALOG_ADAPTER) {
      case 'shopify':
        this.catalogAdapter = new ShopifyCatalogAdapter();
        break;
      case 'supabase':
        // Future implementation
        throw new AdapterNotFoundError('supabase catalog adapter not yet implemented');
      default:
        throw new AdapterNotFoundError(`Unknown catalog adapter: ${env.CATALOG_ADAPTER}`);
    }

    return this.catalogAdapter;
  }

  /**
   * Get CheckoutPort adapter instance
   * Returns singleton instance based on env.CHECKOUT_ADAPTER
   */
  getCheckoutAdapter(): CheckoutPort {
    this.validateConfiguration();

    if (this.checkoutAdapter) {
      return this.checkoutAdapter;
    }

    switch (env.CHECKOUT_ADAPTER) {
      case 'shopify':
        this.checkoutAdapter = new ShopifyCheckoutAdapter();
        break;
      case 'whatsapp':
        // Future implementation
        throw new AdapterNotFoundError('whatsapp checkout adapter not yet implemented');
      default:
        throw new AdapterNotFoundError(`Unknown checkout adapter: ${env.CHECKOUT_ADAPTER}`);
    }

    return this.checkoutAdapter;
  }

  /**
   * Get OrderPort adapter instance
   * Returns singleton instance based on env.ORDER_ADAPTER
   */
  getOrderAdapter(): OrderPort {
    this.validateConfiguration();

    if (this.orderAdapter) {
      return this.orderAdapter;
    }

    switch (env.ORDER_ADAPTER) {
      case 'shopify':
        this.orderAdapter = new ShopifyOrderAdapter();
        break;
      case 'supabase':
        // Future implementation
        throw new AdapterNotFoundError('supabase order adapter not yet implemented');
      default:
        throw new AdapterNotFoundError(`Unknown order adapter: ${env.ORDER_ADAPTER}`);
    }

    return this.orderAdapter;
  }

  /**
   * Reset all adapter instances (useful for testing)
   */
  reset(): void {
    this.catalogAdapter = null;
    this.checkoutAdapter = null;
    this.orderAdapter = null;
    this.configValidated = false;
  }
}

/**
 * Singleton instance of AdapterFactory
 * Import this instance to get adapters throughout the application
 * 
 * @example
 * import { adapterFactory } from '@/application/services/adapter-factory';
 * 
 * const catalog = adapterFactory.getCatalogAdapter();
 * const products = await catalog.getProducts({});
 */
export const adapterFactory = new AdapterFactory();
