
# Implementation Plan: Migración a Arquitectura Hexagonal con Ports & Adapters

**Branch**: `001-migrar-a-arquitectura` | **Date**: 2025-10-05 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-migrar-a-arquitectura/spec.md`

## Execution Flow (/plan command scope)
```
1. Load feature spec from Input path
   → If not found: ERROR "No feature spec at {path}"
2. Fill Technical Context (scan for NEEDS CLARIFICATION)
   → Detect Project Type from file system structure or context (web=frontend+backend, mobile=app+api)
   → Set Structure Decision based on project type
3. Fill the Constitution Check section based on the content of the constitution document.
4. Evaluate Constitution Check section below
   → If violations exist: Document in Complexity Tracking
   → If no justification possible: ERROR "Simplify approach first"
   → Update Progress Tracking: Initial Constitution Check
5. Execute Phase 0 → research.md
   → If NEEDS CLARIFICATION remain: ERROR "Resolve unknowns"
6. Execute Phase 1 → contracts, data-model.md, quickstart.md, agent-specific template file (e.g., `CLAUDE.md` for Claude Code, `.github/copilot-instructions.md` for GitHub Copilot, `GEMINI.md` for Gemini CLI, `QWEN.md` for Qwen Code or `AGENTS.md` for opencode).
7. Re-evaluate Constitution Check section
   → If new violations: Refactor design, return to Phase 1
   → Update Progress Tracking: Post-Design Constitution Check
8. Plan Phase 2 → Describe task generation approach (DO NOT create tasks.md)
9. STOP - Ready for /tasks command
```

**IMPORTANT**: The /plan command STOPS at step 7. Phases 2-4 are executed by other commands:
- Phase 2: /tasks command creates tasks.md
- Phase 3-4: Implementation execution (manual or via tools)

## Summary
Este proyecto migra el e-commerce de Next.js de una arquitectura monolítica con integración directa a Shopify hacia una arquitectura hexagonal (Ports & Adapters) que permite múltiples proveedores. La migración preserva toda la funcionalidad actual mientras desacopla la UI de servicios externos mediante puertos (interfaces) e implementa un adaptador de Shopify como primera implementación. El objetivo es permitir agregar futuros adaptadores (Supabase, WhatsApp, Mercado Pago, Stripe) sin modificar la UI ni la lógica de negocio central.

**Enfoque técnico**: Definir puertos para 6 dominios funcionales (catálogo, inventario, precios, órdenes, checkout, mensajería), implementar un ShopifyAdapter que migre la funcionalidad actual manteniendo las mismas consultas GraphQL, y establecer un sistema de inyección de dependencias configurado mediante variables de entorno. La arquitectura usa Next.js 15.3 con App Router, TypeScript strict mode, y mantiene todas las dependencias actuales del proyecto.

## Technical Context
**Language/Version**: TypeScript 5.8 (strict mode enabled)  
**Framework**: Next.js 15.3 (App Router with React Server Components)  
**Primary Dependencies**: React 19, Tailwind CSS 4.0, @headlessui/react 2.2, clsx, geist, sonner  
**Storage**: Shopify (current), Supabase (planned for future migration)  
**Testing**: To be defined - require Jest/Vitest for unit tests, contract testing library (e.g., Pact or custom), integration testing  
**Target Platform**: Web (Next.js SSR + Client Components)  
**Project Type**: Web (monolithic Next.js app migrating to hexagonal architecture)  
**Architecture**: Hexagonal (Ports & Adapters) - **MIGRATING FROM**: Direct Shopify GraphQL integration in `lib/shopify/`  
**Adapters/Providers**: 
  - Shopify Storefront API (current - GraphQL, to be wrapped in adapter)
  - Supabase (planned - catalog, inventory, orders)
  - WhatsApp Business API (planned - checkout, messaging)
  - Mercado Pago & Stripe (planned - payments)  
**Performance Goals**: Maintain current performance (<200ms p95 for product pages, <500ms for search)  
**Constraints**: 
  - Pre-production application (NO production traffic or users yet)
  - Preserve all existing URLs and routes for SEO (future requirement)
  - Maintain current user experience (future requirement)
  - No breaking changes to existing dependencies
  - First production deployment will be with hexagonal architecture  
**Scale/Scope**: 
  - Current: ~20 API functions in `lib/shopify/index.ts` to migrate
  - 6 domain ports to define (catalog, inventory, pricing, orders, checkout, messaging)
  - 1 adapter implementation (Shopify) + infrastructure for 4 future adapters
  - ~15 UI components to refactor for port consumption

**User Input Context**: Este es un proyecto funcional pero AÚN NO está en producción, lo que permite una estrategia de migración Big Bang sin riesgos de downtime. El objetivo es implementar la arquitectura hexagonal completa ANTES del primer despliegue a producción, desacoplando la UI de Shopify desde el inicio.

## Constitution Check
*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

**Hexagonal Architecture (Ports & Adapters)**:
- [x] UI communicates ONLY through defined port interfaces (FR-034, FR-035 - UI layer will be refactored to consume ports)
- [x] Business logic is framework-agnostic (ports defined in domain layer, independent of Next.js)
- [x] Each adapter is self-contained with own config/env vars (FR-011, FR-021 - each adapter has dedicated env vars)
- [x] BFF layer properly decoupled (BFF is optional implementation detail of adapters, not coupled to UI - FR-031)

**TypeScript Strict Mode**:
- [x] All functions have explicit parameter and return types (existing codebase already follows this)
- [x] No implicit `any` types present (current code is clean)
- [x] Strict null checks enabled and satisfied (tsconfig.json has `strict: true`)
- [x] tsconfig.json has strict: true (verified in tsconfig.json)

**Adapter Independence**:
- [x] Adapters implement common port interfaces (FR-016 - ShopifyAdapter will implement CatalogPort, OrderPort, etc.)
- [x] No shared implementation code between adapters (each adapter self-contained per FR-004)
- [x] Each adapter has independent environment variables (FR-011, FR-021 - CATALOG_ADAPTER, CHECKOUT_ADAPTER, etc.)
- [x] Adapters testable in isolation (FR-027, FR-028 - contract tests per adapter)

**Test-First Development**:
- [x] Tests written and approved BEFORE implementation (FR-027, FR-028, FR-029 - TDD enforced)
- [x] Contract tests for all adapter implementations (FR-027 - validates adapters implement port interfaces)
- [x] Integration tests for UI-to-BFF-to-adapter flows (FR-029 - end-to-end validation)
- [x] Tests fail initially (red phase documented) (TDD cycle: red → green → refactor per constitution)

**Dependency Preservation**:
- [x] No existing dependencies replaced (FR-005 - all current deps preserved)
- [x] New dependencies justified (testing libraries needed for contract/integration tests)
- [x] Changes compatible with Next.js App Router (FR-024, FR-025 - preserves routes and UX)
- [x] pnpm as package manager maintained (verified in package.json scripts)

**Status**: ✅ PASS - All constitutional requirements align with feature requirements. No violations detected.

## Project Structure

### Documentation (this feature)
```
specs/[###-feature]/
├── plan.md              # This file (/plan command output)
├── research.md          # Phase 0 output (/plan command)
├── data-model.md        # Phase 1 output (/plan command)
├── quickstart.md        # Phase 1 output (/plan command)
├── contracts/           # Phase 1 output (/plan command)
└── tasks.md             # Phase 2 output (/tasks command - NOT created by /plan)
```

### Source Code (repository root)
```
# Target Hexagonal Architecture (Big Bang Migration)
src/
├── domain/                      # Core business logic (framework-agnostic)
│   ├── ports/                  # Interface definitions (contracts)
│   │   ├── catalog-port.ts    # Product catalog operations
│   │   ├── inventory-port.ts  # Stock management operations
│   │   ├── pricing-port.ts    # Pricing and discounts operations
│   │   ├── order-port.ts      # Order management operations
│   │   ├── checkout-port.ts   # Checkout and payment operations
│   │   └── messaging-port.ts  # Notification and messaging operations
│   └── entities/               # Business entities (shared types)
│       ├── product.ts
│       ├── cart.ts
│       ├── order.ts
│       └── collection.ts
├── application/                 # Use cases and configuration
│   ├── services/               # Application services (use case orchestration)
│   │   └── adapter-factory.ts # Dependency injection / adapter selection
│   └── config/                 # Configuration management
│       └── adapter-config.ts  # Environment-based adapter configuration
├── adapters/                    # External provider implementations
│   └── shopify/                # Shopify adapter (first implementation)
│       ├── shopify-catalog-adapter.ts
│       ├── shopify-inventory-adapter.ts
│       ├── shopify-pricing-adapter.ts
│       ├── shopify-order-adapter.ts
│       ├── shopify-checkout-adapter.ts
│       ├── queries/            # GraphQL queries (migrated from lib/shopify/queries)
│       ├── mutations/          # GraphQL mutations (migrated from lib/shopify/mutations)
│       ├── fragments/          # GraphQL fragments (migrated from lib/shopify/fragments)
│       └── types.ts           # Shopify-specific types
├── infrastructure/              # Framework-specific code
│   └── next/                   # Next.js specific utilities
│       └── cache.ts           # Next.js cache utilities

# UI Layer (Next.js App Router - refactored to use ports)
app/                            # Next.js App Router pages (uses ports only)
components/                     # React components (uses ports only)
lib/                           # Utilities (preserved)
    ├── constants.ts           # Keep - shared constants
    ├── type-guards.ts         # Keep - utility functions
    └── utils.ts              # Keep - utility functions
    # NOTE: lib/shopify/ will be DELETED after migration

# Testing Structure (NEW)
tests/
├── contract/                   # Adapter contract tests
│   └── shopify/
│       ├── catalog-contract.test.ts
│       ├── inventory-contract.test.ts
│       ├── pricing-contract.test.ts
│       ├── order-contract.test.ts
│       └── checkout-contract.test.ts
├── integration/                # UI-to-adapter integration tests
│   ├── catalog-flow.test.ts
│   ├── cart-flow.test.ts
│   └── checkout-flow.test.ts
└── unit/                      # Unit tests for business logic
    └── services/
        └── adapter-factory.test.ts
```

**Structure Decision**: 
This project uses **Big Bang migration to Hexagonal Architecture** since the application is pre-production.

1. **Current State**: Monolithic Next.js app with direct Shopify integration in `lib/shopify/`
2. **Target State**: Complete hexagonal architecture with `src/` containing all layers
3. **Migration Strategy**: 
   - Create complete `src/` structure from scratch
   - Implement all adapters and ports in one development cycle
   - Refactor all UI components to use ports
   - Delete `lib/shopify/` completely once migration is validated
   - No coexistence period needed (pre-production advantage)
4. **Deployment**: First production deployment will be with complete hexagonal architecture

## Phase 0: Outline & Research
1. **Extract unknowns from Technical Context** above:
   - ✅ Testing framework selection (unit, contract, integration)
   - ✅ Dependency injection pattern for Next.js Server Components
   - ✅ Port interface design best practices
   - ✅ Migration strategy (big bang vs incremental)
   - ✅ Error handling and resilience patterns
   - ✅ Environment variable schema and validation

2. **Generated research tasks**:
   - Research testing strategy for hexagonal architecture in TypeScript/Next.js → Vitest + Playwright
   - Research DI patterns for Next.js Server Components → Factory pattern with env config
   - Research port interface design for async operations → Async interfaces with domain entities
   - Research migration strategies for zero-downtime deployment → Strangler fig with feature flags
   - Research error handling patterns → Typed domain errors + graceful degradation
   - Research environment configuration best practices → Zod schema validation

3. **Consolidated findings** in `research.md`:
   - ✅ 6 decisions documented with rationale and alternatives
   - ✅ New dependencies identified: vitest, @vitest/ui, @playwright/test, zod
   - ✅ All NEEDS CLARIFICATION resolved

**Output**: ✅ research.md complete - [view file](./research.md)

## Phase 1: Design & Contracts
*Prerequisites: research.md complete*

1. **Extract entities from feature spec** → `data-model.md`:
   - ✅ Product, Cart, Collection, Order entities defined
   - ✅ Validation rules from requirements documented
   - ✅ State transitions mapped (e.g., Cart lifecycle, Order status flow)
   - ✅ Shared types extracted (Money, Image, SEO, etc.)

2. **Generate API contracts** from functional requirements:
   - ✅ CatalogPort: 9 methods for product catalog operations
   - ✅ CheckoutPort: 5 methods for cart/checkout mutations
   - ✅ OrderPort: 4 methods for order management
   - ✅ InventoryPort: 4 methods for stock operations (in data-model.md)
   - ✅ PricingPort: 3 methods for pricing operations (in data-model.md)
   - ✅ MessagingPort: 3 methods for notifications (in data-model.md)
   - ✅ AdapterFactory contract for dependency injection
   - ✅ All contracts output to `/contracts/` with full documentation

3. **Generate contract tests** from contracts:
   - ✅ Contract test requirements documented in each contract file
   - ✅ Test scenarios defined (pending implementation in /tasks phase)
   - ✅ Tests will fail initially (no implementation yet) - TDD red phase

4. **Extract test scenarios** from user stories:
   - ✅ 8 end-to-end scenarios in quickstart.md
   - ✅ Scenario 1: Browse product catalog
   - ✅ Scenario 2: Search products
   - ✅ Scenario 3: Add to cart
   - ✅ Scenario 4: Update cart quantity
   - ✅ Scenario 5: Remove from cart
   - ✅ Scenario 6: Checkout process
   - ✅ Scenario 7: Browse collections
   - ✅ Scenario 8: Product recommendations
   - ✅ Each scenario maps to integration test

5. **Update agent file incrementally**:
   - ✅ Executed `update-agent-context.ps1 -AgentType copilot`
   - ✅ GitHub Copilot instructions updated with TypeScript 5.8, React 19, Shopify/Supabase
   - ✅ Under 150 lines for token efficiency

**Output**: ✅ All Phase 1 artifacts complete:
- [data-model.md](./data-model.md) - Domain entities and port interfaces
- [contracts/catalog-port.contract.ts](./contracts/catalog-port.contract.ts)
- [contracts/checkout-port.contract.ts](./contracts/checkout-port.contract.ts)
- [contracts/order-port.contract.ts](./contracts/order-port.contract.ts)
- [contracts/adapter-factory.contract.ts](./contracts/adapter-factory.contract.ts)
- [quickstart.md](./quickstart.md) - End-to-end validation guide
- `.github/copilot-instructions.md` - Updated agent context

## Phase 2: Task Planning Approach
*This section describes what the /tasks command will do - DO NOT execute during /plan*

**Task Generation Strategy**:

1. **Load Base Template**: Use `.specify/templates/tasks-template.md` as foundation

2. **Generate from Phase 1 Artifacts**:
   - **From contracts/**: Generate contract test tasks for each port
     - CatalogPort → catalog-contract.test.ts [P]
     - CheckoutPort → checkout-contract.test.ts [P]
     - OrderPort → order-contract.test.ts [P]
     - AdapterFactory → adapter-factory.test.ts [P]
   
   - **From data-model.md**: Generate domain entity creation tasks
     - Product, Cart, Collection, Order entities [P]
     - Shared types (Money, Image, SEO) [P]
     - Domain errors (ProductNotFoundError, etc.) [P]
   
   - **From quickstart.md**: Generate integration test tasks
     - Catalog flow integration test
     - Cart flow integration test
     - Checkout flow integration test
   
   - **Implementation Tasks** (make tests pass):
     - Create port interfaces (src/domain/ports/)
     - Create ShopifyAdapter implementations
     - Create AdapterFactory with Zod validation
     - Refactor UI components to use ports
     - Migration: Move Shopify GraphQL code to adapter

3. **Task Ordering Strategy**:
   - **TDD Order**: All tests before implementation
   - **Dependency Order**: 
     1. Domain entities (no dependencies)
     2. Port interfaces (depend on entities)
     3. Contract tests (depend on ports)
     4. Adapter implementations (make contract tests pass)
     5. Integration tests (depend on adapters)
     6. UI refactoring (last, depends on working adapters)
   
   - **Parallel Markers [P]**: Independent tasks can run in parallel
     - All entity files are independent [P]
     - All contract test files are independent [P]
     - Adapter implementations can be parallel after ports exist

4. **Estimated Task Breakdown**:
   - **Setup**: 3 tasks (install deps, create folder structure, config files)
   - **Domain Layer**: 8 tasks (6 entity files + 2 error files) [P]
   - **Port Interfaces**: 6 tasks (one per port) [P]
   - **Contract Tests**: 6 tasks (one per port/factory) [P]
   - **Adapter Implementation**: 8 tasks (ShopifyAdapter for each port)
   - **Integration Tests**: 3 tasks (catalog, cart, checkout flows)
   - **UI Refactoring**: 15 tasks (components to use ports)
   - **Cleanup**: 2 tasks (remove legacy code, documentation)
   - **Total**: ~50 tasks

5. **Task Template Structure**:
   ```markdown
   ## Task N: [Task Name]
   **Type**: [Setup|Test|Implementation|Refactor|Cleanup]
   **Dependencies**: [List of task numbers this depends on]
   **Parallel**: [P] or [S] (Parallel or Sequential)
   **Estimated Effort**: [S|M|L]
   
   ### Description
   [What needs to be done]
   
   ### Acceptance Criteria
   - [ ] Criterion 1
   - [ ] Criterion 2
   
   ### Files Changed
   - `path/to/file.ts` (create/modify/delete)
   
   ### Testing
   [How to verify this task is complete]
   ```

**Ordering Strategy Details**:
- **Phase 1 (Tasks 1-10)**: Setup + Domain entities + Port interfaces
- **Phase 2 (Tasks 11-25)**: Contract tests (must fail) + Adapter implementation (make tests pass)
- **Phase 3 (Tasks 26-40)**: Integration tests + UI refactoring
- **Phase 4 (Tasks 41-50)**: Cleanup + Documentation + Final validation

**IMPORTANT**: This phase is executed by the /tasks command, NOT by /plan

**Estimated Output**: ~50 numbered, ordered tasks in tasks.md with clear dependencies and parallel execution markers

## Phase 3+: Future Implementation
*These phases are beyond the scope of the /plan command*

**Phase 3**: Task execution (/tasks command creates tasks.md)  
**Phase 4**: Implementation (execute tasks.md following constitutional principles)  
**Phase 5**: Validation (run tests, execute quickstart.md, performance validation)

## Complexity Tracking
*Fill ONLY if Constitution Check has violations that must be justified*

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| [e.g., 4th project] | [current need] | [why 3 projects insufficient] |
| [e.g., Repository pattern] | [specific problem] | [why direct DB access insufficient] |


## Progress Tracking
*This checklist is updated during execution flow*

**Phase Status**:
- [x] Phase 0: Research complete (/plan command) ✅ 2025-10-05
- [x] Phase 1: Design complete (/plan command) ✅ 2025-10-05
- [x] Phase 2: Task planning complete (/plan command - describe approach only) ✅ 2025-10-05
- [ ] Phase 3: Tasks generated (/tasks command) - NEXT STEP
- [ ] Phase 4: Implementation complete
- [ ] Phase 5: Validation passed

**Gate Status**:
- [x] Initial Constitution Check: PASS (all principles align with feature requirements)
- [x] Post-Design Constitution Check: PASS (design maintains constitutional compliance)
- [x] All NEEDS CLARIFICATION resolved (research.md complete)
- [x] Complexity deviations documented (none - no violations)

**Artifacts Generated**:
- [x] plan.md (this file)
- [x] research.md (6 research decisions)
- [x] data-model.md (6 entities + 6 ports + errors)
- [x] contracts/ (4 contract specifications)
- [x] quickstart.md (8 test scenarios)
- [x] .github/copilot-instructions.md (updated)

**Next Command**: Run `/tasks` to generate tasks.md from Phase 2 strategy

---
*Based on Constitution v1.0.0 - See `.specify/memory/constitution.md`*
