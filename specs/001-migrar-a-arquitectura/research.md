# Research: Migración a Arquitectura Hexagonal

**Feature**: Migración a Arquitectura Hexagonal con Ports & Adapters  
**Date**: 2025-10-05  
**Status**: Complete

## Research Questions

### 1. Testing Strategy for Hexagonal Architecture in TypeScript/Next.js

**Decision**: Use Vitest for unit/contract tests + Playwright for integration tests

**Rationale**:
- **Vitest**: Fast, TypeScript-first testing framework with excellent DX, native ESM support, and compatibility with Next.js 15.3
- **Contract Testing**: Custom contract test utilities using Vitest to validate that adapters implement port interfaces correctly
- **Integration Testing**: Playwright for end-to-end testing of UI → Ports → Adapters flows
- **No external dependencies**: Avoid heavy contract testing frameworks (Pact) to keep dependencies minimal per FR-005

**Alternatives Considered**:
- Jest: More mature but slower, requires additional configuration for ESM/Next.js App Router
- Pact: Over-engineered for our use case (single application, not microservices)
- Cypress: Good but heavier than Playwright for integration tests

**References**:
- Vitest with Next.js: https://nextjs.org/docs/app/building-your-application/testing/vitest
- TypeScript contract testing patterns: https://martinfowler.com/bliki/ContractTest.html

### 2. Dependency Injection Pattern for Next.js Server Components

**Decision**: Factory pattern with environment-based configuration (no DI container)

**Rationale**:
- Next.js Server Components run on the server, so we can use simple factory functions
- Environment variables read at server startup determine which adapters to instantiate
- No runtime overhead or complex DI containers needed
- Aligns with Next.js patterns and React Server Components model
- Satisfies FR-019, FR-020, FR-021 (config via env vars, validation at startup)

**Implementation Pattern**:
```typescript
// src/application/services/adapter-factory.ts
export function getCatalogAdapter(): CatalogPort {
  const adapterType = process.env.CATALOG_ADAPTER || 'shopify';
  
  switch (adapterType) {
    case 'shopify':
      return new ShopifyCatalogAdapter();
    case 'supabase':
      return new SupabaseCatalogAdapter(); // future
    default:
      throw new Error(`Unknown catalog adapter: ${adapterType}`);
  }
}
```

**Alternatives Considered**:
- InversifyJS / TSyringe: Over-engineered for server-side only scenario
- Manual singleton pattern: Less flexible than factory, harder to test
- React Context for DI: Anti-pattern for Server Components, only works on client

**References**:
- Next.js Server Components: https://nextjs.org/docs/app/building-your-application/rendering/server-components
- Factory Pattern in TypeScript: https://refactoring.guru/design-patterns/factory-method/typescript

### 3. Port Interface Design Best Practices

**Decision**: Async interfaces with domain-specific return types (not Shopify types)

**Rationale**:
- All port methods return `Promise<T>` because Next.js Server Components are async by default
- Return types use domain entities (`Product`, `Cart`, `Order`) defined in `src/domain/entities/`, NOT Shopify types
- Adapters responsible for mapping external API types → domain entities (satisfies FR-017, FR-031, FR-032)
- Ports define only operations needed by UI, not 1:1 mapping of external APIs

**Example Port**:
```typescript
// src/domain/ports/catalog-port.ts
export interface CatalogPort {
  getProduct(handle: string): Promise<Product | undefined>;
  getProducts(options: ProductQueryOptions): Promise<Product[]>;
  getCollection(handle: string): Promise<Collection | undefined>;
  getCollections(): Promise<Collection[]>;
}
```

**Alternatives Considered**:
- Synchronous interfaces: Incompatible with Next.js async/await patterns
- Direct use of Shopify types: Violates hexagonal architecture, couples UI to Shopify
- Generic `getData<T>` methods: Less type-safe, harder to understand and test

**References**:
- Hexagonal Architecture: https://alistair.cockburn.us/hexagonal-architecture/
- Domain-Driven Design entities: https://martinfowler.com/bliki/EvansClassification.html

### 4. Migration Strategy: Big Bang vs Incremental

**Decision**: Big Bang migration (complete architecture replacement)

**Rationale**:
- **Pre-Production**: Application is NOT yet in production, eliminating deployment risk
- **Simplicity**: No need for feature flags, gradual rollout, or parallel implementations
- **Clean Slate**: Can implement complete hexagonal architecture from start
- **Faster Development**: No need to maintain two architectures simultaneously
- **No Downtime Concerns**: Since there's no production traffic, zero-downtime is not a constraint
- **Testing**: Can thoroughly test complete system before initial production deployment

**Migration Approach**:
1. **Phase 1**: Setup complete hexagonal structure (ports, entities, adapters)
2. **Phase 2**: Implement all ShopifyAdapter methods at once
3. **Phase 3**: Refactor all UI components to use ports
4. **Phase 4**: Delete legacy `lib/shopify/` code completely
5. **Phase 5**: Comprehensive testing before first production deployment

**Advantages Over Incremental**:
- No feature flags or environment toggles needed
- No maintenance of parallel implementations
- Cleaner git history (single architectural change)
- Faster to implement (no gradual migration overhead)
- Easier to review (complete picture in one PR or series of PRs)

**Alternatives Considered**:
- Incremental/Strangler Fig: Unnecessary complexity for pre-production app
- Parallel Routes: Over-engineered for non-production scenario
- Feature Toggles: Adds unnecessary complexity when no users to protect

**References**:
- Big Bang Migration: https://martinfowler.com/bliki/StranglerFigApplication.html (when NOT to use strangler fig)
- Pre-production best practices: Complete architectural changes before launch

### 5. Error Handling and Resilience

**Decision**: Domain-specific error types + graceful degradation in UI

**Rationale**:
- Adapters throw typed errors (e.g., `ProductNotFoundError`, `CheckoutFailedError`)
- UI catches these errors and displays user-friendly messages (satisfies FR-018)
- No automatic fallback between adapters (MVP scope per FR-018)
- Errors logged with context for debugging
- Next.js error boundaries handle UI-level errors

**Error Hierarchy**:
```typescript
// src/domain/errors/
export class AdapterError extends Error {
  constructor(message: string, public cause?: Error) {
    super(message);
  }
}

export class ProductNotFoundError extends AdapterError {}
export class CheckoutFailedError extends AdapterError {}
export class InventoryUnavailableError extends AdapterError {}
```

**Alternatives Considered**:
- Generic `Error` class: Less type-safe, harder to handle specific scenarios
- Result<T, E> pattern: Over-engineered for TypeScript, better for Rust/functional languages
- Automatic adapter fallback: Out of scope for MVP (FR-018)

**References**:
- Next.js Error Handling: https://nextjs.org/docs/app/building-your-application/routing/error-handling
- TypeScript Custom Errors: https://kentcdodds.com/blog/get-a-catch-block-error-message-with-typescript

### 6. Environment Variables Schema and Validation

**Decision**: Zod schema validation at application startup

**Rationale**:
- Zod provides runtime type safety for environment variables
- Validation happens at server startup (satisfies FR-020)
- Clear error messages if configuration is invalid
- Type inference from schema for free (TypeScript integration)
- Aligns with Next.js patterns (can use in `instrumentation.ts`)

**Schema Example**:
```typescript
// src/application/config/env.ts
import { z } from 'zod';

const envSchema = z.object({
  CATALOG_ADAPTER: z.enum(['shopify', 'supabase']).default('shopify'),
  CHECKOUT_ADAPTER: z.enum(['shopify', 'whatsapp']).default('shopify'),
  SHOPIFY_STORE_DOMAIN: z.string().url().optional(),
  SHOPIFY_STOREFRONT_ACCESS_TOKEN: z.string().optional(),
  // ... more env vars
});

export const env = envSchema.parse(process.env);
```

**Alternatives Considered**:
- Manual validation: Error-prone, no type safety
- dotenv-safe: Less flexible, no TypeScript integration
- envalid: Good but Zod is more modern and integrates better with TypeScript

**References**:
- Zod: https://zod.dev/
- Next.js instrumentation: https://nextjs.org/docs/app/building-your-application/optimizing/instrumentation

**New Dependencies Required**:
```json
{
  "devDependencies": {
    "vitest": "^2.1.8",
    "@vitest/ui": "^2.1.8",
    "@playwright/test": "^1.49.1"
  },
  "dependencies": {
    "zod": "^3.24.1"
  }
}
```

## Research Summary

All research questions have been resolved with clear decisions:

1. ✅ **Testing**: Vitest (unit/contract) + Playwright (integration)
2. ✅ **Dependency Injection**: Factory pattern with env-based config
3. ✅ **Port Design**: Async interfaces with domain entities
4. ✅ **Migration Strategy**: Big Bang (complete replacement - pre-production app)
5. ✅ **Error Handling**: Typed errors + graceful UI degradation
6. ✅ **Environment Config**: Zod schema validation at startup

**Next Dependencies to Add**: vitest, @vitest/ui, @playwright/test, zod

**No NEEDS CLARIFICATION markers remain** - ready for Phase 1: Design & Contracts

---

*Research complete: 2025-10-05*
