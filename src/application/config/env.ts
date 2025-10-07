import { z } from 'zod';

/**
 * Environment configuration schema with Zod validation
 * Validates all adapter configuration at application startup
 */
const envSchema = z.object({
  // Adapter Configuration
  CATALOG_ADAPTER: z.enum(['shopify', 'supabase']).default('shopify'),
  CHECKOUT_ADAPTER: z.enum(['shopify', 'whatsapp']).default('shopify'),
  ORDER_ADAPTER: z.enum(['shopify', 'supabase']).default('shopify'),
  INVENTORY_ADAPTER: z.enum(['shopify', 'supabase']).default('shopify'),
  PRICING_ADAPTER: z.enum(['shopify', 'supabase']).default('shopify'),
  MESSAGING_ADAPTER: z.enum(['email', 'whatsapp']).optional(),

  // Shopify Configuration
  SHOPIFY_STORE_DOMAIN: z.string().optional(),
  SHOPIFY_STOREFRONT_ACCESS_TOKEN: z.string().optional(),
  SHOPIFY_REVALIDATION_SECRET: z.string().optional(),

  // Supabase Configuration (future)
  SUPABASE_URL: z.string().url().optional(),
  SUPABASE_ANON_KEY: z.string().optional(),

  // WhatsApp Configuration (future)
  WHATSAPP_PHONE_NUMBER_ID: z.string().optional(),
  WHATSAPP_ACCESS_TOKEN: z.string().optional(),
});

export type AdapterConfig = z.infer<typeof envSchema>;

/**
 * Validated environment configuration
 * Throws error at import time if validation fails
 */
export const env = envSchema.parse(process.env);
