import { Money, Image, SEO } from './shared';

/**
 * Product entity
 * Represents a product in the catalog
 * 
 * Validation rules:
 * - id must be non-empty string
 * - handle must be URL-safe string
 * - priceRange.minVariantPrice.amount must be >= 0
 * - images array must contain at least 1 image
 * - variants array must contain at least 1 variant
 */
export interface Product {
  id: string;
  handle: string;
  title: string;
  description: string;
  descriptionHtml: string;
  availableForSale: boolean;
  priceRange: {
    minVariantPrice: Money;
    maxVariantPrice: Money;
  };
  featuredImage: Image;
  images: Image[];
  variants: ProductVariant[];
  options: ProductOption[];
  seo: SEO;
  tags: string[];
  updatedAt: string;
}

/**
 * Product variant
 * Represents a specific variation of a product (e.g., size, color)
 */
export interface ProductVariant {
  id: string;
  title: string;
  availableForSale: boolean;
  selectedOptions: SelectedOption[];
  price: Money;
}

/**
 * Product option
 * Represents a product attribute that has multiple values (e.g., "Size": ["S", "M", "L"])
 */
export interface ProductOption {
  id: string;
  name: string;
  values: string[];
}

/**
 * Selected option
 * Represents a single selected value for a product option
 */
export interface SelectedOption {
  name: string;
  value: string;
}
