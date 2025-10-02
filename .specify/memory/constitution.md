<!--
SYNC IMPACT REPORT
==================
Version Change: Initial → 1.0.0
Constitution Type: MAJOR (New constitution establishment)

Modified Principles:
- NEW: Hexagonal Architecture (Ports & Adapters)
- NEW: TypeScript Strict Mode
- NEW: Adapter Independence
- NEW: Test-First Development (NON-NEGOTIABLE)
- NEW: Dependency Preservation

Added Sections:
- Core Principles (5 principles)
- Technology Stack
- Architecture Patterns
- Governance

Removed Sections:
- None (initial creation)

Templates Status:
✅ plan-template.md - Verified (TDD principles align)
✅ spec-template.md - Verified (functional requirements align)
✅ tasks-template.md - Verified (test-first approach aligns)
✅ agent-file-template.md - Verified (technology tracking aligns)

Follow-up TODOs:
- None (all critical information provided)

Last Updated: 2025-09-29
-->

# Next.js Commerce E-commerce Constitution

## Core Principles

### I. Hexagonal Architecture (Ports & Adapters)
The application MUST follow a Ports & Adapters (Hexagonal) architecture pattern:
- **UI Layer** communicates ONLY through defined ports (interfaces)
- **Business Logic** remains framework-agnostic and testable in isolation
- **Adapters** implement ports to connect to external providers (Shopify, WhatsApp, Mercado Pago, Stripe, etc.)
- Each adapter MUST be self-contained with its own business logic, API communication, and environment variables
- The BFF (Backend for Frontend) layer MUST be decoupled from both UI and adapters

**Rationale**: This architecture enables multi-provider support without coupling the core application to any specific vendor. UI changes don't impact adapters, and adding/replacing providers doesn't require core application changes.

### II. TypeScript Strict Mode (NON-NEGOTIABLE)
All TypeScript code MUST be written with strict mode enabled:
- Explicit typing required for all function parameters and return values
- No implicit `any` types permitted
- Null and undefined checks enforced
- Strict property initialization required for classes
- Compiler errors MUST be resolved before commit

**Rationale**: Strict TypeScript catches bugs at compile-time, provides superior IDE support, and serves as living documentation. This is particularly critical in e-commerce where data integrity directly impacts business operations.

### III. Adapter Independence
Each adapter (Shopify, WhatsApp, Mercado Pago, Stripe) MUST:
- Implement the same port interfaces defined by the core application
- Maintain independent configuration through dedicated environment variables
- Handle its own error handling, retry logic, and logging
- Be testable in isolation without requiring other adapters
- Not share implementation code with other adapters (composition over coupling)

**Rationale**: Provider APIs evolve independently; tight coupling creates maintenance nightmares. Independent adapters allow parallel development, easier testing, and risk-free provider replacement.

### IV. Test-First Development (NON-NEGOTIABLE)
TDD cycle strictly enforced for all features:
- Tests MUST be written and approved BEFORE implementation
- Tests MUST fail initially (red phase)
- Implementation follows to make tests pass (green phase)
- Refactoring occurs only after tests pass
- Contract tests required for all adapter implementations
- Integration tests required for UI-to-BFF-to-adapter flows

**Rationale**: E-commerce applications handle critical business transactions. TDD ensures specifications are testable, prevents regression, and provides confidence during refactoring. Contract tests ensure adapters correctly implement port interfaces.

### V. Dependency Preservation
Current project dependencies MUST be preserved:
- Existing packages (Next.js 15.3, React 19, TypeScript 5.8, Tailwind 4.0, etc.) cannot be replaced
- New dependencies MAY be added when justified
- Version upgrades require explicit approval and migration plan
- Dependencies MUST align with Next.js App Router patterns

**Rationale**: The project already has a stable, modern stack. Unnecessary dependency changes introduce risk, migration overhead, and potential breaking changes without clear benefit.

## Technology Stack

**Framework**: Next.js 15.3 (App Router) + React 19  
**Language**: TypeScript 5.8 (strict mode)  
**Styling**: Tailwind CSS 4.0 + PostCSS  
**Database**: Supabase (to be integrated)  
**UI Components**: Headless UI 2.2, Heroicons 2.2  
**State Management**: React Context + Server Components  
**Testing**: (To be defined - must support contract and integration testing)  
**Build Tool**: Turbopack (Next.js dev mode)  
**Package Manager**: pnpm

**Initial Adapters**:
- Shopify (storefront API)
- WhatsApp (messaging integration)

**Planned Adapters**:
- Mercado Pago (payment processing)
- Stripe (payment processing)

## Architecture Patterns

### Port-Adapter Structure (Target Architecture)
```
src/
├── domain/              # Core business logic (framework-agnostic)
│   ├── ports/          # Interface definitions (contracts)
│   └── entities/       # Business entities and rules
├── application/         # Use cases and BFF layer
│   ├── services/       # Application services
│   └── api/            # BFF API routes (Next.js App Router)
├── adapters/           # External provider implementations
│   ├── shopify/        # Shopify adapter + env vars
│   ├── whatsapp/       # WhatsApp adapter + env vars
│   ├── mercadopago/    # Mercado Pago adapter (planned)
│   └── stripe/         # Stripe adapter (planned)
├── infrastructure/      # Framework-specific code
│   ├── supabase/       # Database client
│   └── config/         # Configuration management
└── ui/                 # React components (App Router)
    ├── components/     # Reusable UI components
    ├── app/            # Next.js App Router pages
    └── hooks/          # Custom React hooks
```

### Current to Target Migration
The current architecture is monolithic with direct Shopify integration. Migration MUST be:
- **Incremental**: Maintain working application at each step
- **Port-first**: Define interfaces before implementing adapters
- **Test-driven**: Each migration step validated by tests
- **Backward compatible**: Existing features continue working during migration

## Governance

This constitution supersedes all other development practices and decisions. All feature specifications, implementation plans, and code reviews MUST verify compliance with these principles.

**Amendment Process**:
- Proposed changes require written justification documenting why current principles are insufficient
- Amendments require approval from technical leadership
- Version increments follow semantic versioning (MAJOR.MINOR.PATCH)
- All dependent templates and documentation MUST be updated before amendment is ratified

**Compliance Verification**:
- All pull requests MUST pass constitution compliance check
- Deviations require explicit justification in implementation plans (Complexity Tracking section)
- Any "simpler" alternative MUST be documented when introducing complexity

**Version Control**:
- MAJOR: Backward-incompatible principle changes or removals
- MINOR: New principles added or material expansions
- PATCH: Clarifications, wording improvements, non-semantic refinements

**Version**: 1.0.0 | **Ratified**: 2025-09-29 | **Last Amended**: 2025-09-29