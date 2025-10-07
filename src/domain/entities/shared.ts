/**
 * Shared domain types used across entities
 * Framework-agnostic, independent of external APIs
 */

/**
 * Money representation
 * @property amount - Decimal string (e.g., "19.99")
 * @property currencyCode - ISO 4217 code (e.g., "USD")
 */
export interface Money {
  amount: string;
  currencyCode: string;
}

/**
 * Image representation
 * @property url - Full URL to image
 * @property altText - Alternative text for accessibility
 * @property width - Image width in pixels
 * @property height - Image height in pixels
 */
export interface Image {
  url: string;
  altText: string;
  width: number;
  height: number;
}

/**
 * SEO metadata
 * @property title - Page title for SEO
 * @property description - Meta description for SEO
 */
export interface SEO {
  title: string;
  description: string;
}

/**
 * Navigation menu item
 * @property title - Display text
 * @property path - URL path
 */
export interface Menu {
  title: string;
  path: string;
}

/**
 * Static page content
 * @property id - Unique identifier
 * @property title - Page title
 * @property handle - URL-safe identifier
 * @property body - Full page content (HTML)
 * @property bodySummary - Short summary of content
 * @property seo - SEO metadata (optional)
 * @property createdAt - ISO 8601 timestamp
 * @property updatedAt - ISO 8601 timestamp
 */
export interface Page {
  id: string;
  title: string;
  handle: string;
  body: string;
  bodySummary: string;
  seo?: SEO;
  createdAt: string;
  updatedAt: string;
}
