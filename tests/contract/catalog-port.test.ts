import { describe, it, expect, beforeEach, beforeAll } from 'vitest';
import type { CatalogPort } from '../../src/domain/ports/catalog-port';
import { ShopifyCatalogAdapter } from '../../src/adapters/shopify/shopify-catalog-adapter';

/**
 * Contract tests for CatalogPort
 * These tests validate that any adapter implementing CatalogPort
 * conforms to the expected behavior defined in the contract.
 */

describe('CatalogPort Contract', () => {
  let adapter: CatalogPort;

  beforeAll(() => {
    // Check for required environment variables
    if (!process.env.SHOPIFY_STORE_DOMAIN || !process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN) {
      throw new Error(
        'Missing required environment variables: SHOPIFY_STORE_DOMAIN and SHOPIFY_STOREFRONT_ACCESS_TOKEN'
      );
    }
  });

  beforeEach(() => {
    adapter = new ShopifyCatalogAdapter();
  });

  describe('getProduct', () => {
    it('should return product when product exists', async () => {
      const product = await adapter.getProduct('acme-cup');
      
      expect(product).toBeDefined();
      expect(product?.id).toBeDefined();
      expect(product?.handle).toBe('acme-cup');
      expect(product?.title).toBeDefined();
      expect(product?.priceRange).toBeDefined();
    });

    it('should return undefined when product does not exist', async () => {
      const product = await adapter.getProduct('non-existent-product');
      expect(product).toBeUndefined();
    });
  });

  describe('getProducts', () => {
    it('should return array of products', async () => {
      const products = await adapter.getProducts({});
      
      expect(Array.isArray(products)).toBe(true);
      expect(products.length).toBeGreaterThan(0);
    });

    it('should filter products by query', async () => {
      const products = await adapter.getProducts({ query: 'shirt' });
      
      expect(Array.isArray(products)).toBe(true);
      products.forEach(p => {
        expect(
          p.title.toLowerCase().includes('shirt') || 
          p.description.toLowerCase().includes('shirt')
        ).toBe(true);
      });
    });

    it('should sort products correctly', async () => {
      const products = await adapter.getProducts({
        sortKey: 'CREATED_AT',
        reverse: true
      });
      
      expect(Array.isArray(products)).toBe(true);
    });
  });

  describe('getProductRecommendations', () => {
    it('should return recommended products', async () => {
      const products = await adapter.getProductRecommendations('some-product-id');
      
      expect(Array.isArray(products)).toBe(true);
    });
  });

  describe('getCollection', () => {
    it('should return collection when exists', async () => {
      const collection = await adapter.getCollection('all');
      
      expect(collection).toBeDefined();
      expect(collection?.handle).toBe('all');
      expect(collection?.title).toBeDefined();
    });

    it('should return undefined when collection does not exist', async () => {
      const collection = await adapter.getCollection('non-existent');
      expect(collection).toBeUndefined();
    });
  });

  describe('getCollections', () => {
    it('should return array of collections', async () => {
      const collections = await adapter.getCollections();
      
      expect(Array.isArray(collections)).toBe(true);
    });
  });

  describe('getCollectionProducts', () => {
    it('should return products in collection', async () => {
      const products = await adapter.getCollectionProducts({
        collection: 'all'
      });
      
      expect(Array.isArray(products)).toBe(true);
    });
  });

  describe('getMenu', () => {
    it('should return menu items', async () => {
      const menu = await adapter.getMenu('next-js-frontend-header-menu');
      
      expect(Array.isArray(menu)).toBe(true);
    });
  });

  describe('getPage', () => {
    it('should return page content', async () => {
      const page = await adapter.getPage('about');
      
      expect(page).toBeDefined();
      expect(page.handle).toBe('about');
      expect(page.title).toBeDefined();
      expect(page.body).toBeDefined();
    });
  });

  describe('getPages', () => {
    it('should return array of pages', async () => {
      const pages = await adapter.getPages();
      
      expect(Array.isArray(pages)).toBe(true);
    });
  });
});
