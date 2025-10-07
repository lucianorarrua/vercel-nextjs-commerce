[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fvercel%2Fcommerce&project-name=commerce&repo-name=commerce&demo-title=Next.js%20Commerce&demo-url=https%3A%2F%2Fdemo.vercel.store&demo-image=https%3A%2F%2Fbigcommerce-demo-asset-ksvtgfvnd.vercel.app%2Fbigcommerce.png&env=COMPANY_NAME,SHOPIFY_REVALIDATION_SECRET,SHOPIFY_STORE_DOMAIN,SHOPIFY_STOREFRONT_ACCESS_TOKEN,SITE_NAME)

# Next.js Commerce

A high-performance, server-rendered Next.js App Router ecommerce application.

This template uses React Server Components, Server Actions, `Suspense`, `useOptimistic`, and more.

<h3 id="v1-note"></h3>

> Note: Looking for Next.js Commerce v1? View the [code](https://github.com/vercel/commerce/tree/v1), [demo](https://commerce-v1.vercel.store), and [release notes](https://github.com/vercel/commerce/releases/tag/v1).

## Architecture

This project uses **Hexagonal Architecture (Ports & Adapters)** to decouple the UI layer from external service providers. This architecture enables:

- **Multiple Provider Support**: Easy integration with different ecommerce platforms (Shopify, Supabase, etc.)
- **Testability**: Contract tests ensure adapters comply with defined interfaces
- **Maintainability**: Changes to one provider don't affect others or the UI
- **Flexibility**: Switch providers via environment variables without code changes

### Structure

```
src/
├── domain/              # Core business logic (framework-agnostic)
│   ├── entities/       # Business entities (Product, Cart, Order, etc.)
│   ├── ports/          # Interface definitions (contracts)
│   └── errors/         # Domain-specific errors
├── application/        # Use cases and configuration
│   ├── services/       # AdapterFactory for dependency injection
│   └── config/         # Environment configuration with Zod validation
├── adapters/           # External provider implementations
│   └── shopify/        # Shopify adapter (implements all ports)
└── infrastructure/     # Framework-specific code
    └── next/           # Next.js utilities
```

### Ports (Interfaces)

The application defines the following ports that adapters must implement:

- **CatalogPort**: Product catalog operations (search, filters, recommendations)
- **CheckoutPort**: Cart and checkout operations
- **OrderPort**: Order management
- **InventoryPort**: Stock management (future)
- **PricingPort**: Pricing and discounts (future)
- **MessagingPort**: Notifications (future)

### Adding a New Adapter

To add support for a new ecommerce provider:

1. **Create adapter directory**: `src/adapters/[provider-name]/`
2. **Implement port interfaces**: Create adapter classes that implement the required ports
3. **Add to AdapterFactory**: Update `src/application/services/adapter-factory.ts` to include your adapter
4. **Write contract tests**: Ensure your adapter complies with port contracts
5. **Configure environment**: Add provider-specific environment variables

Example:

```typescript
// src/adapters/supabase/supabase-catalog-adapter.ts
import type { CatalogPort } from '../../domain/ports/catalog-port';

export class SupabaseCatalogAdapter implements CatalogPort {
  async getProduct(handle: string) {
    // Your implementation
  }
  // ... implement all other methods
}
```

### Environment Configuration

Configure adapters via environment variables:

```bash
# Adapter Selection
CATALOG_ADAPTER=shopify    # Which catalog provider to use
CHECKOUT_ADAPTER=shopify   # Which checkout provider to use
ORDER_ADAPTER=shopify      # Which order provider to use

# Shopify Configuration (when using Shopify adapters)
SHOPIFY_STORE_DOMAIN=your-store.myshopify.com
SHOPIFY_STOREFRONT_ACCESS_TOKEN=your-token
SHOPIFY_REVALIDATION_SECRET=your-secret

# Site Configuration
SITE_NAME=Your Store Name
COMPANY_NAME=Your Company
```

All environment variables are validated at runtime using Zod schemas in `src/application/config/env.ts`.

### Testing

This project includes comprehensive testing:

```bash
# Run all tests
pnpm test:all

# Unit tests (AdapterFactory, utilities)
pnpm test:unit

# Contract tests (verify adapters implement ports correctly)
pnpm test:contract

# Integration tests (end-to-end flows with Playwright)
pnpm test:integration

# Interactive test UI
pnpm test:ui
```

**Contract tests** ensure that any adapter implementing a port conforms to the expected behavior. This allows you to confidently swap providers knowing the interface contract is maintained.

## Providers

Vercel will only be actively maintaining a Shopify version [as outlined in our vision and strategy for Next.js Commerce](https://github.com/vercel/commerce/pull/966).

Vercel is happy to partner and work with any commerce provider to help them get a similar template up and running and listed below. Alternative providers should be able to fork this repository and swap out the `lib/shopify` file with their own implementation while leaving the rest of the template mostly unchanged.

- Shopify (this repository)
- [BigCommerce](https://github.com/bigcommerce/nextjs-commerce) ([Demo](https://next-commerce-v2.vercel.app/))
- [Ecwid by Lightspeed](https://github.com/Ecwid/ecwid-nextjs-commerce/) ([Demo](https://ecwid-nextjs-commerce.vercel.app/))
- [Geins](https://github.com/geins-io/vercel-nextjs-commerce) ([Demo](https://geins-nextjs-commerce-starter.vercel.app/))
- [Medusa](https://github.com/medusajs/vercel-commerce) ([Demo](https://medusa-nextjs-commerce.vercel.app/))
- [Prodigy Commerce](https://github.com/prodigycommerce/nextjs-commerce) ([Demo](https://prodigy-nextjs-commerce.vercel.app/))
- [Saleor](https://github.com/saleor/nextjs-commerce) ([Demo](https://saleor-commerce.vercel.app/))
- [Shopware](https://github.com/shopwareLabs/vercel-commerce) ([Demo](https://shopware-vercel-commerce-react.vercel.app/))
- [Swell](https://github.com/swellstores/verswell-commerce) ([Demo](https://verswell-commerce.vercel.app/))
- [Umbraco](https://github.com/umbraco/Umbraco.VercelCommerce.Demo) ([Demo](https://vercel-commerce-demo.umbraco.com/))
- [Wix](https://github.com/wix/headless-templates/tree/main/nextjs/commerce) ([Demo](https://wix-nextjs-commerce.vercel.app/))
- [Fourthwall](https://github.com/FourthwallHQ/vercel-commerce) ([Demo](https://vercel-storefront.fourthwall.app/))

> Note: Providers, if you are looking to use similar products for your demo, you can [download these assets](https://drive.google.com/file/d/1q_bKerjrwZgHwCw0ovfUMW6He9VtepO_/view?usp=sharing).

## Integrations

Integrations enable upgraded or additional functionality for Next.js Commerce

- [Orama](https://github.com/oramasearch/nextjs-commerce) ([Demo](https://vercel-commerce.oramasearch.com/))

  - Upgrades search to include typeahead with dynamic re-rendering, vector-based similarity search, and JS-based configuration.
  - Search runs entirely in the browser for smaller catalogs or on a CDN for larger.

- [React Bricks](https://github.com/ReactBricks/nextjs-commerce-rb) ([Demo](https://nextjs-commerce.reactbricks.com/))
  - Edit pages, product details, and footer content visually using [React Bricks](https://www.reactbricks.com) visual headless CMS.

## Running locally

You will need to use the environment variables [defined in `.env.example`](.env.example) to run Next.js Commerce. It's recommended you use [Vercel Environment Variables](https://vercel.com/docs/concepts/projects/environment-variables) for this, but a `.env` file is all that is necessary.

> Note: You should not commit your `.env` file or it will expose secrets that will allow others to control your Shopify store.

1. Install Vercel CLI: `npm i -g vercel`
2. Link local instance with Vercel and GitHub accounts (creates `.vercel` directory): `vercel link`
3. Download your environment variables: `vercel env pull`

```bash
pnpm install
pnpm dev
```

Your app should now be running on [localhost:3000](http://localhost:3000/).

<details>
  <summary>Expand if you work at Vercel and want to run locally and / or contribute</summary>

1. Run `vc link`.
1. Select the `Vercel Solutions` scope.
1. Connect to the existing `commerce-shopify` project.
1. Run `vc env pull` to get environment variables.
1. Run `pnpm dev` to ensure everything is working correctly.
</details>

## Vercel, Next.js Commerce, and Shopify Integration Guide

You can use this comprehensive [integration guide](https://vercel.com/docs/integrations/ecommerce/shopify) with step-by-step instructions on how to configure Shopify as a headless CMS using Next.js Commerce as your headless Shopify storefront on Vercel.
