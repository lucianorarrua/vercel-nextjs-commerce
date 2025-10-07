import { SEO } from './shared';

/**
 * Collection entity
 * Represents a product collection/category
 * 
 * Validation rules:
 * - handle must be URL-safe string
 * - path must start with '/search/'
 * - title must be non-empty
 * 
 * State transitions: Immutable (read-only entity)
 */
export interface Collection {
  handle: string;
  title: string;
  description: string;
  path: string;
  seo: SEO;
  updatedAt: string;
}
