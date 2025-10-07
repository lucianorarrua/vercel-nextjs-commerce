# Tasks: Migración a Arquitectura Hexagonal

**Input**: Design documents from `/specs/001-migrar-a-arquitectura/`
**Prerequisites**: plan.md ✅, research.md ✅, data-model.md ✅, contracts/ ✅

## Execution Flow
```
1. Load plan.md from feature directory ✅
   → Tech stack: TypeScript 5.8 + Next.js 15.3 + React 19
   → Libraries: Tailwind CSS 4.0, Vitest, Playwright, Zod
2. Load design documents ✅
   → data-model.md: 4 entities + 6 ports + errors
   → contracts/: 4 contract specifications
   → quickstart.md: 8 test scenarios
3. Generate tasks by category:
   → Setup: 5 tasks
   → Tests (TDD): 10 tasks (contract + integration)
   → Core: 18 tasks (entities, ports, adapters)
   → UI Refactor: 15 tasks
   → Cleanup: 3 tasks
4. Total: 51 tasks
```

## Format: `[ID] [P?] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- Include exact file paths in descriptions

## Path Conventions
Target architecture in repository root:
```
src/
  domain/
    entities/
    ports/
    errors/
  application/
    services/
    config/
  adapters/
    shopify/
  infrastructure/
    next/
tests/
  contract/
  integration/
  unit/
```

---

## Phase 3.1: Setup & Infrastructure (5 tasks)

**Goal**: Install dependencies, create folder structure, configure environment

- [ ] **T001** Install new dependencies via pnpm
  - Run: `pnpm add zod`
  - Run: `pnpm add -D vitest @vitest/ui @playwright/test`
  - Verify: `pnpm list` shows all packages installed
  - Files: `package.json`, `pnpm-lock.yaml`

- [ ] **T002** Create complete hexagonal folder structure
  - Create directories:
    - `src/domain/entities/`
    - `src/domain/ports/`
    - `src/domain/errors/`
    - `src/application/services/`
    - `src/application/config/`
    - `src/adapters/shopify/queries/`
    - `src/adapters/shopify/mutations/`
    - `src/adapters/shopify/fragments/`
    - `src/infrastructure/next/`
    - `tests/contract/`
    - `tests/integration/`
    - `tests/unit/services/`
  - Verify: All folders exist with correct structure

- [ ] **T003** [P] Configure Vitest for unit and contract tests
  - Create: `vitest.config.ts` at repository root
  - Configure: TypeScript paths, test environment (node)
  - Configure: Coverage settings, test patterns
  - Files: `vitest.config.ts`

- [ ] **T004** [P] Configure Playwright for integration tests
  - Create: `playwright.config.ts` at repository root
  - Configure: Base URL (localhost:3000), browsers (chromium)
  - Configure: Test patterns (`tests/integration/**/*.test.ts`)
  - Files: `playwright.config.ts`

- [ ] **T005** [P] Create environment configuration with Zod validation
  - Create: `src/application/config/env.ts`
  - Define: `AdapterConfig` schema with all env vars
  - Export: `env` object validated at import time
  - Include: Defaults (CATALOG_ADAPTER='shopify', etc.)
  - Files: `src/application/config/env.ts`

---

## Phase 3.2: Domain Layer - Entities (8 tasks) ⚠️ TDD START

**Goal**: Create framework-agnostic domain entities

**CRITICAL**: These entities are the foundation for all other layers

- [ ] **T006** [P] Create shared types entity
  - Create: `src/domain/entities/shared.ts`
  - Define: `Money`, `Image`, `SEO`, `Menu`, `Page` interfaces
  - Add: JSDoc comments for each type
  - Validation: All types have required fields documented
  - Files: `src/domain/entities/shared.ts`

- [ ] **T007** [P] Create Product entity
  - Create: `src/domain/entities/product.ts`
  - Import: `Money`, `Image`, `SEO` from `./shared`
  - Define: `Product`, `ProductVariant`, `ProductOption`, `SelectedOption` interfaces
  - Add: JSDoc with validation rules from data-model.md
  - Files: `src/domain/entities/product.ts`

- [ ] **T008** [P] Create Cart entity
  - Create: `src/domain/entities/cart.ts`
  - Import: `Money`, `Image`, `SelectedOption` from `./shared` and `./product`
  - Define: `Cart`, `CartItem`, `CartProduct` interfaces
  - Add: JSDoc with validation rules and state transitions
  - Files: `src/domain/entities/cart.ts`

- [ ] **T009** [P] Create Collection entity
  - Create: `src/domain/entities/collection.ts`
  - Import: `SEO` from `./shared`
  - Define: `Collection` interface
  - Add: JSDoc with validation rules
  - Files: `src/domain/entities/collection.ts`

- [ ] **T010** [P] Create Order entity
  - Create: `src/domain/entities/order.ts`
  - Import: `Money` from `./shared`
  - Define: `Order`, `OrderLineItem`, `OrderStatus`, `Address` interfaces
  - Add: JSDoc with validation rules and state transitions
  - Files: `src/domain/entities/order.ts`

- [ ] **T011** [P] Create domain entities barrel export
  - Create: `src/domain/entities/index.ts`
  - Export: All entities from all entity files
  - Verify: Single import point for all entities
  - Files: `src/domain/entities/index.ts`

- [ ] **T012** [P] Create domain error types
  - Create: `src/domain/errors/index.ts`
  - Define: `DomainError` base class
  - Define: All error types from data-model.md (ProductNotFoundError, CartNotFoundError, etc.)
  - Add: JSDoc for each error type
  - Files: `src/domain/errors/index.ts`

- [ ] **T013** Verify domain layer has no external dependencies
  - Check: No imports from `lib/shopify`, `next`, `react` in domain layer
  - Check: All entity files compile without errors
  - Run: `pnpm tsc --noEmit` to verify TypeScript compilation
  - Verify: Domain layer is framework-agnostic

---

## Phase 3.3: Domain Layer - Port Interfaces (6 tasks)

**Goal**: Define contracts that adapters must implement

**Dependencies**: Phase 3.2 complete (entities exist)

- [ ] **T014** [P] Create CatalogPort interface
  - Create: `src/domain/ports/catalog-port.ts`
  - Import: Entities from `../entities`
  - Define: `CatalogPort` interface with 9 methods
  - Define: `ProductQueryOptions`, `CollectionProductsOptions` types
  - Add: JSDoc from contracts/catalog-port.contract.ts
  - Files: `src/domain/ports/catalog-port.ts`

- [ ] **T015** [P] Create CheckoutPort interface
  - Create: `src/domain/ports/checkout-port.ts`
  - Import: `Cart` from `../entities`
  - Define: `CheckoutPort` interface with 5 methods
  - Define: `CartLine`, `CartUpdateLine` types
  - Add: JSDoc from contracts/checkout-port.contract.ts
  - Files: `src/domain/ports/checkout-port.ts`

- [ ] **T016** [P] Create OrderPort interface
  - Create: `src/domain/ports/order-port.ts`
  - Import: `Order`, `OrderStatus`, `Address`, `OrderLineItem` from `../entities`
  - Define: `OrderPort` interface with 4 methods
  - Define: `CreateOrderInput` type
  - Add: JSDoc from contracts/order-port.contract.ts
  - Files: `src/domain/ports/order-port.ts`

- [ ] **T017** [P] Create InventoryPort interface
  - Create: `src/domain/ports/inventory-port.ts`
  - Define: `InventoryPort` interface with 4 methods
  - Add: JSDoc from data-model.md
  - Files: `src/domain/ports/inventory-port.ts`

- [ ] **T018** [P] Create PricingPort interface
  - Create: `src/domain/ports/pricing-port.ts`
  - Import: `Money` from `../entities`
  - Define: `PricingPort` interface with 3 methods
  - Define: `PriceCalculation`, `DiscountValidation` types
  - Add: JSDoc from data-model.md
  - Files: `src/domain/ports/pricing-port.ts`

- [ ] **T019** [P] Create MessagingPort interface
  - Create: `src/domain/ports/messaging-port.ts`
  - Import: `Order` from `../entities`
  - Define: `MessagingPort` interface with 3 methods
  - Add: JSDoc from data-model.md
  - Files: `src/domain/ports/messaging-port.ts`

---

## Phase 3.4: Contract Tests (10 tasks) ⚠️ MUST FAIL INITIALLY

**Goal**: Write tests BEFORE implementation (TDD red phase)

**Dependencies**: Phase 3.3 complete (ports defined)

**CRITICAL**: All these tests MUST be written and MUST FAIL before ANY adapter implementation

- [ ] **T020** [P] Contract test for CatalogPort
  - Create: `tests/contract/catalog-port.test.ts`
  - Import: `CatalogPort` from `@/domain/ports/catalog-port`
  - Test: All 9 methods from contract specification
  - Scenarios: getProduct (exists/not exists), getProducts (filtering, sorting), etc.
  - Verify: Tests FAIL (no adapter implementation yet)
  - Files: `tests/contract/catalog-port.test.ts`

- [ ] **T021** [P] Contract test for CheckoutPort
  - Create: `tests/contract/checkout-port.test.ts`
  - Import: `CheckoutPort` from `@/domain/ports/checkout-port`
  - Test: All 5 methods from contract specification
  - Scenarios: createCart, getCart, addToCart, removeFromCart, updateCart
  - Test: Error handling (CartNotFoundError)
  - Verify: Tests FAIL (no adapter implementation yet)
  - Files: `tests/contract/checkout-port.test.ts`

- [ ] **T022** [P] Contract test for OrderPort
  - Create: `tests/contract/order-port.test.ts`
  - Import: `OrderPort` from `@/domain/ports/order-port`
  - Test: All 4 methods from contract specification
  - Scenarios: getOrder, getCustomerOrders, createOrder, updateOrderStatus
  - Test: Status transitions (valid/invalid)
  - Verify: Tests FAIL (no adapter implementation yet)
  - Files: `tests/contract/order-port.test.ts`

- [ ] **T023** [P] Contract test for InventoryPort
  - Create: `tests/contract/inventory-port.test.ts`
  - Import: `InventoryPort` from `@/domain/ports/inventory-port`
  - Test: All 4 methods
  - Scenarios: getStock, isAvailable, reserveStock, releaseStock
  - Verify: Tests FAIL (no adapter implementation yet)
  - Files: `tests/contract/inventory-port.test.ts`

- [ ] **T024** [P] Contract test for PricingPort
  - Create: `tests/contract/pricing-port.test.ts`
  - Import: `PricingPort` from `@/domain/ports/pricing-port`
  - Test: All 3 methods
  - Scenarios: getPrice, calculateDiscountedPrice, validateDiscountCode
  - Verify: Tests FAIL (no adapter implementation yet)
  - Files: `tests/contract/pricing-port.test.ts`

- [ ] **T025** [P] Contract test for MessagingPort
  - Create: `tests/contract/messaging-port.test.ts`
  - Import: `MessagingPort` from `@/domain/ports/messaging-port`
  - Test: All 3 methods
  - Scenarios: sendOrderConfirmation, sendShippingNotification, sendNotification
  - Verify: Tests FAIL (no adapter implementation yet)
  - Files: `tests/contract/messaging-port.test.ts`

- [ ] **T026** Run all contract tests and verify RED phase
  - Run: `pnpm vitest tests/contract`
  - Verify: All tests FAIL with "adapter not implemented" errors
  - Document: Test failures in commit message
  - This confirms: TDD red phase complete

- [ ] **T027** [P] Integration test for catalog flow (Scenario 1 & 2)
  - Create: `tests/integration/catalog-flow.test.ts`
  - Use: Playwright to test UI → Port → Adapter flow
  - Test: Browse product catalog (quickstart Scenario 1)
  - Test: Search products (quickstart Scenario 2)
  - Verify: Tests FAIL (no UI integration yet)
  - Files: `tests/integration/catalog-flow.test.ts`

- [ ] **T028** [P] Integration test for cart flow (Scenarios 3-5)
  - Create: `tests/integration/cart-flow.test.ts`
  - Use: Playwright
  - Test: Add to cart (Scenario 3)
  - Test: Update quantity (Scenario 4)
  - Test: Remove item (Scenario 5)
  - Verify: Tests FAIL (no UI integration yet)
  - Files: `tests/integration/cart-flow.test.ts`

- [ ] **T029** [P] Integration test for checkout flow (Scenario 6)
  - Create: `tests/integration/checkout-flow.test.ts`
  - Use: Playwright
  - Test: Complete checkout process (Scenario 6)
  - Test: Collections browsing (Scenario 7)
  - Test: Product recommendations (Scenario 8)
  - Verify: Tests FAIL (no UI integration yet)
  - Files: `tests/integration/checkout-flow.test.ts`

---

## Phase 3.5: Adapter Implementation - Shopify (8 tasks)

**Goal**: Implement ShopifyAdapter to make contract tests pass (TDD green phase)

**Dependencies**: Phase 3.4 complete (tests failing)

- [ ] **T030** Migrate Shopify GraphQL fragments to adapter
  - Copy: `lib/shopify/fragments/*.ts` → `src/adapters/shopify/fragments/`
  - Update: Import paths to be relative
  - Files: `src/adapters/shopify/fragments/cart.ts`, `image.ts`, `product.ts`, `seo.ts`

- [ ] **T031** Migrate Shopify GraphQL queries to adapter
  - Copy: `lib/shopify/queries/*.ts` → `src/adapters/shopify/queries/`
  - Update: Import paths to use adapter fragments
  - Files: `src/adapters/shopify/queries/cart.ts`, `collection.ts`, `menu.ts`, `page.ts`, `product.ts`

- [ ] **T032** Migrate Shopify GraphQL mutations to adapter
  - Copy: `lib/shopify/mutations/*.ts` → `src/adapters/shopify/mutations/`
  - Update: Import paths to use adapter fragments
  - Files: `src/adapters/shopify/mutations/cart.ts`

- [ ] **T033** Create Shopify types and mappers
  - Create: `src/adapters/shopify/types.ts`
  - Copy: Shopify API types from `lib/shopify/types.ts`
  - Create: `src/adapters/shopify/mappers.ts`
  - Implement: Mapper functions (Shopify types → Domain entities)
  - Example: `mapShopifyProduct(shopifyProduct): Product`
  - Files: `src/adapters/shopify/types.ts`, `src/adapters/shopify/mappers.ts`

- [ ] **T034** Implement ShopifyCatalogAdapter
  - Create: `src/adapters/shopify/shopify-catalog-adapter.ts`
  - Implement: `CatalogPort` interface
  - Use: Existing Shopify queries from `./queries/`
  - Use: Mappers from `./mappers.ts` to convert to domain entities
  - Implement: All 9 CatalogPort methods
  - Files: `src/adapters/shopify/shopify-catalog-adapter.ts`

- [ ] **T035** Implement ShopifyCheckoutAdapter
  - Create: `src/adapters/shopify/shopify-checkout-adapter.ts`
  - Implement: `CheckoutPort` interface
  - Use: Existing Shopify mutations from `./mutations/cart.ts`
  - Use: Mappers from `./mappers.ts`
  - Handle: Cookie-based cart ID storage
  - Implement: All 5 CheckoutPort methods
  - Files: `src/adapters/shopify/shopify-checkout-adapter.ts`

- [ ] **T036** Implement ShopifyOrderAdapter
  - Create: `src/adapters/shopify/shopify-order-adapter.ts`
  - Implement: `OrderPort` interface
  - Note: Shopify has limited order management via Storefront API
  - Implement: All 4 OrderPort methods (may return empty/mock data)
  - Files: `src/adapters/shopify/shopify-order-adapter.ts`

- [ ] **T037** Run contract tests and verify GREEN phase
  - Run: `pnpm vitest tests/contract`
  - Verify: All contract tests for Shopify adapters PASS
  - Fix: Any failing tests (iterate until all green)
  - Document: Test success in commit message
  - This confirms: TDD green phase complete

---

## Phase 3.6: Application Layer - Adapter Factory (3 tasks)

**Goal**: Dependency injection for adapter selection

**Dependencies**: Phase 3.5 complete (adapters implemented)

- [ ] **T038** Implement AdapterFactory service
  - Create: `src/application/services/adapter-factory.ts`
  - Import: All port interfaces and Shopify adapters
  - Import: `env` from `../config/env`
  - Implement: Singleton pattern for adapter instances
  - Implement: `getCatalogAdapter()`, `getCheckoutAdapter()`, `getOrderAdapter()`
  - Implement: `validateConfiguration()` method
  - Files: `src/application/services/adapter-factory.ts`

- [ ] **T039** Create AdapterFactory singleton instance
  - Update: `src/application/services/adapter-factory.ts`
  - Export: Single instance `adapterFactory`
  - Ensure: Factory validates config on first use
  - Files: `src/application/services/adapter-factory.ts`

- [ ] **T040** [P] Contract test for AdapterFactory
  - Create: `tests/unit/services/adapter-factory.test.ts`
  - Test: Singleton pattern (same instance returned)
  - Test: Adapter selection based on env vars
  - Test: Configuration validation
  - Test: Error handling for missing env vars
  - Run: `pnpm vitest tests/unit/services`
  - Verify: All tests PASS
  - Files: `tests/unit/services/adapter-factory.test.ts`

---

## Phase 3.7: UI Refactoring - Component Layer (15 tasks)

**Goal**: Refactor UI to use ports instead of direct Shopify imports

**Dependencies**: Phase 3.6 complete (factory implemented)

**Strategy**: Refactor components one by one, ensuring no `lib/shopify` imports remain

- [ ] **T041** Refactor homepage to use CatalogPort
  - Update: `app/page.tsx`
  - Replace: `import { getProducts } from 'lib/shopify'` with `adapterFactory.getCatalogAdapter()`
  - Call: `catalog.getProducts({ sortKey: 'CREATED_AT', reverse: true })`
  - Verify: Homepage displays products from port
  - Files: `app/page.tsx`

- [ ] **T042** Refactor product page to use CatalogPort
  - Update: `app/product/[handle]/page.tsx`
  - Replace: `getProduct()` with `catalog.getProduct(handle)`
  - Replace: `getProductRecommendations()` with port method
  - Verify: Product detail page works with port
  - Files: `app/product/[handle]/page.tsx`

- [ ] **T043** Refactor search page to use CatalogPort
  - Update: `app/search/page.tsx`
  - Replace: Shopify search with `catalog.getProducts({ query })`
  - Verify: Search results work with port
  - Files: `app/search/page.tsx`

- [ ] **T044** Refactor collection page to use CatalogPort
  - Update: `app/search/[collection]/page.tsx`
  - Replace: `getCollection()` and `getCollectionProducts()` with port methods
  - Verify: Collection filtering works with port
  - Files: `app/search/[collection]/page.tsx`

- [ ] **T045** Refactor page route to use CatalogPort
  - Update: `app/[page]/page.tsx`
  - Replace: `getPage()` with `catalog.getPage(handle)`
  - Verify: Static pages work with port
  - Files: `app/[page]/page.tsx`

- [ ] **T046** Refactor navbar to use CatalogPort
  - Update: `components/layout/navbar/index.tsx`
  - Replace: `getMenu()` with `catalog.getMenu('next-js-frontend-header-menu')`
  - Verify: Navigation menu works with port
  - Files: `components/layout/navbar/index.tsx`

- [ ] **T047** Refactor footer to use CatalogPort
  - Update: `components/layout/footer.tsx`
  - Replace: `getMenu()` with `catalog.getMenu('next-js-frontend-footer-menu')`
  - Verify: Footer menu works with port
  - Files: `components/layout/footer.tsx`

- [ ] **T048** Refactor product grid to use CatalogPort
  - Update: `components/layout/product-grid-items.tsx`
  - Verify: Uses props (no direct Shopify calls)
  - Ensure: Component is presentation-only
  - Files: `components/layout/product-grid-items.tsx`

- [ ] **T049** Refactor three items grid to use CatalogPort
  - Update: `components/grid/three-items.tsx`
  - Replace: `getCollectionProducts()` with port method
  - Verify: Homepage grid works with port
  - Files: `components/grid/three-items.tsx`

- [ ] **T050** Refactor cart modal to use CheckoutPort
  - Update: `components/cart/modal.tsx`
  - Replace: `getCart()` with `checkout.getCart()`
  - Verify: Cart modal displays items from port
  - Files: `components/cart/modal.tsx`

- [ ] **T051** Refactor add to cart action to use CheckoutPort
  - Update: `components/cart/actions.ts`
  - Replace: `addToCart()` with `checkout.addToCart(lines)`
  - Verify: Adding items works with port
  - Files: `components/cart/actions.ts`

- [ ] **T052** Refactor cart item deletion to use CheckoutPort
  - Update: `components/cart/delete-item-button.tsx`
  - Replace: `removeFromCart()` with `checkout.removeFromCart([lineId])`
  - Verify: Deleting items works with port
  - Files: `components/cart/delete-item-button.tsx`

- [ ] **T053** Refactor cart quantity update to use CheckoutPort
  - Update: `components/cart/edit-item-quantity-button.tsx`
  - Replace: `updateCart()` with `checkout.updateCart(lines)`
  - Verify: Quantity updates work with port
  - Files: `components/cart/edit-item-quantity-button.tsx`

- [ ] **T054** Refactor search collections filter to use CatalogPort
  - Update: `components/layout/search/collections.tsx`
  - Replace: `getCollections()` with `catalog.getCollections()`
  - Verify: Collection filters work with port
  - Files: `components/layout/search/collections.tsx`

- [ ] **T055** Verify NO Shopify imports remain in UI layer
  - Search: `grep -r "from 'lib/shopify'" app/ components/`
  - Verify: No matches found
  - Search: `grep -r "from \"lib/shopify\"" app/ components/`
  - Verify: No matches found
  - Confirm: UI layer completely decoupled from Shopify

---

## Phase 3.8: Testing & Validation (3 tasks)

**Goal**: Run all tests and validate complete migration

**Dependencies**: Phase 3.7 complete (UI refactored)

- [ ] **T056** Run all contract tests (TDD validation)
  - Run: `pnpm vitest tests/contract`
  - Verify: All contract tests PASS
  - Verify: 100% adapter compliance with port contracts
  - Files: All contract test files

- [ ] **T057** Run all integration tests (end-to-end validation)
  - Run: `pnpm playwright test`
  - Verify: All integration tests PASS
  - Verify: All 8 quickstart scenarios work
  - Files: All integration test files

- [ ] **T058** Run manual testing from quickstart.md
  - Start: `pnpm dev`
  - Execute: All 8 scenarios from quickstart.md manually
  - Verify: All scenarios work as expected
  - Verify: No console errors
  - Document: Test results in commit message

---

## Phase 3.9: Cleanup & Finalization (3 tasks)

**Goal**: Remove legacy code, update documentation

**Dependencies**: Phase 3.8 complete (all tests passing)

- [ ] **T059** Delete legacy Shopify integration code
  - Delete: `lib/shopify/` directory entirely
  - Verify: Application still compiles and runs
  - Run: `pnpm build` to verify production build
  - Files: `lib/shopify/` (DELETED)

- [ ] **T060** Update package.json scripts for testing
  - Update: `package.json` scripts section
  - Add: `"test": "vitest"`
  - Add: `"test:ui": "vitest --ui"`
  - Add: `"test:contract": "vitest tests/contract"`
  - Add: `"test:integration": "playwright test"`
  - Add: `"test:all": "vitest && playwright test"`
  - Files: `package.json`

- [ ] **T061** Update README.md with new architecture
  - Update: `README.md` (if exists)
  - Add: Section on hexagonal architecture
  - Add: Environment variable configuration
  - Add: Testing instructions
  - Add: How to add new adapters (future)
  - Files: `README.md`

---

## Dependencies Graph

```
Phase 3.1 (Setup)
  ↓
Phase 3.2 (Entities) - All tasks [P]
  ↓
Phase 3.3 (Ports) - All tasks [P]
  ↓
Phase 3.4 (Contract Tests) - All tasks [P] except T026
  ↓
Phase 3.5 (Adapters) - T030→T031→T032→T033 [sequential], then T034,T035,T036 [P], then T037
  ↓
Phase 3.6 (Factory) - T038→T039→T040
  ↓
Phase 3.7 (UI Refactor) - T041-T054 can be [P] per file, T055 sequential
  ↓
Phase 3.8 (Testing) - T056,T057,T058 sequential
  ↓
Phase 3.9 (Cleanup) - T059→T060,T061
```

---

## Parallel Execution Examples

### Example 1: Setup Phase (all parallel)
```bash
# Can run T003, T004, T005 together (different files):
Task T003: "Configure Vitest for unit and contract tests"
Task T004: "Configure Playwright for integration tests"
Task T005: "Create environment configuration with Zod validation"
```

### Example 2: Domain Entities (all parallel)
```bash
# Can run T006-T012 together (different files):
Task T006: "Create shared types entity"
Task T007: "Create Product entity"
Task T008: "Create Cart entity"
Task T009: "Create Collection entity"
Task T010: "Create Order entity"
Task T011: "Create domain entities barrel export"
Task T012: "Create domain error types"
```

### Example 3: Port Interfaces (all parallel)
```bash
# Can run T014-T019 together (different files):
Task T014: "Create CatalogPort interface"
Task T015: "Create CheckoutPort interface"
Task T016: "Create OrderPort interface"
Task T017: "Create InventoryPort interface"
Task T018: "Create PricingPort interface"
Task T019: "Create MessagingPort interface"
```

### Example 4: Contract Tests (all parallel except verification)
```bash
# Can run T020-T025 together (different files):
Task T020: "Contract test for CatalogPort"
Task T021: "Contract test for CheckoutPort"
Task T022: "Contract test for OrderPort"
Task T023: "Contract test for InventoryPort"
Task T024: "Contract test for PricingPort"
Task T025: "Contract test for MessagingPort"
# Then run T026 sequentially
```

### Example 5: Adapter Implementation (partial parallel)
```bash
# T030-T033 must be sequential (dependencies)
# T034, T035, T036 can be parallel (different files):
Task T034: "Implement ShopifyCatalogAdapter"
Task T035: "Implement ShopifyCheckoutAdapter"
Task T036: "Implement ShopifyOrderAdapter"
```

### Example 6: UI Refactoring (mostly parallel)
```bash
# Can run T041-T054 together (different files):
Task T041: "Refactor homepage to use CatalogPort"
Task T042: "Refactor product page to use CatalogPort"
Task T043: "Refactor search page to use CatalogPort"
# ... (all component refactors)
# Then T055 sequentially for verification
```

---

## Validation Checklist

**GATE: Must pass before marking feature complete**

- [ ] All 4 contracts have corresponding contract tests (T020-T025)
- [ ] All 4 domain entities have creation tasks (T006-T010)
- [ ] All contract tests written BEFORE adapter implementation
- [ ] All parallel tasks [P] truly modify different files
- [ ] Each task specifies exact file path(s)
- [ ] No task modifies same file as another [P] task
- [ ] All tests pass (contract + integration)
- [ ] No `lib/shopify` imports in UI layer
- [ ] TypeScript compilation succeeds (`pnpm tsc --noEmit`)
- [ ] Production build succeeds (`pnpm build`)
- [ ] All quickstart.md scenarios validated

---

## Notes

### Task Execution Guidelines
- **[P] tasks**: Different files, no dependencies → can run in parallel
- **Sequential tasks**: Same file or dependencies → run one at a time
- **TDD discipline**: Write tests FIRST (Phase 3.4), implement AFTER (Phase 3.5)
- **Commit strategy**: Commit after each task for rollback safety

### Architecture Principles (from Constitution)
- Domain layer: Framework-agnostic, no external dependencies
- UI layer: Uses ONLY ports (no direct adapter access)
- Adapters: Self-contained, implement port contracts
- Tests: Contract tests validate adapters, integration tests validate flows

### Common Pitfalls to Avoid
- ❌ Implementing adapters before writing contract tests (violates TDD)
- ❌ Importing Shopify types in domain entities (violates hexagonal architecture)
- ❌ Skipping contract tests (adapters may not comply with contracts)
- ❌ Deleting `lib/shopify/` before UI refactoring complete
- ❌ Not running tests between phases

### Success Criteria
✅ All 51 tasks complete  
✅ All tests passing (contract + integration)  
✅ UI decoupled from Shopify (uses only ports)  
✅ Legacy code removed (`lib/shopify/` deleted)  
✅ Ready for first production deployment with hexagonal architecture

---

**Generated**: 2025-10-06  
**Total Tasks**: 51  
**Estimated Effort**: 3-5 days (single developer, full-time)  
**Next Step**: Begin Phase 3.1 (Setup & Infrastructure)
