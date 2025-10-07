# Quickstart: Hexagonal Architecture Migration

**Feature**: Migración a Arquitectura Hexagonal  
**Date**: 2025-10-05  
**Purpose**: End-to-end validation guide for the hexagonal architecture migration

## Prerequisites

- Node.js 18+ installed
- pnpm installed (`npm install -g pnpm`)
- Shopify store with Storefront API access
- Environment variables configured (see below)

## Environment Setup

Create `.env.local` file in repository root:

```bash
# Adapter Configuration
CATALOG_ADAPTER=shopify
CHECKOUT_ADAPTER=shopify
ORDER_ADAPTER=shopify
INVENTORY_ADAPTER=shopify
PRICING_ADAPTER=shopify
MESSAGING_ADAPTER=whatsapp

# Shopify Configuration (required when any adapter = 'shopify')
SHOPIFY_STORE_DOMAIN=your-store.myshopify.com
SHOPIFY_STOREFRONT_ACCESS_TOKEN=your-storefront-access-token
SHOPIFY_REVALIDATION_SECRET=your-revalidation-secret

# Supabase Configuration (optional, for future adapters)
# SUPABASE_URL=https://your-project.supabase.co
# SUPABASE_ANON_KEY=your-anon-key

# WhatsApp Configuration (optional, for future adapters)
# WHATSAPP_PHONE_NUMBER_ID=your-phone-number-id
# WHATSAPP_ACCESS_TOKEN=your-whatsapp-token
```

## Installation

```bash
# Install dependencies
pnpm install

# Run tests to validate setup
pnpm test

# Start development server
pnpm dev
```

## Test Scenarios

### Scenario 1: Browse Product Catalog

**Goal**: Verify catalog port works correctly via UI

1. Navigate to `http://localhost:3000`
2. **Expected**: Homepage displays with product grid
3. **Validation**:
   - Products have images loaded
   - Prices are displayed correctly
   - "All" collection is visible in navigation
   - No console errors

**Behind the scenes**:
- UI calls `adapterFactory.getCatalogAdapter()`
- Factory returns `ShopifyCatalogAdapter` (based on `CATALOG_ADAPTER=shopify`)
- Adapter calls Shopify GraphQL API
- Response mapped to domain `Product` entities
- UI renders products using domain entities (not Shopify types)

### Scenario 2: Search Products

**Goal**: Verify catalog search works through ports

1. Navigate to `http://localhost:3000/search`
2. Enter search query (e.g., "shirt")
3. **Expected**: Filtered products appear
4. **Validation**:
   - Search results match query
   - Results have all product details
   - No Shopify-specific types visible in UI code

**Behind the scenes**:
- UI calls `catalog.getProducts({ query: "shirt" })`
- Adapter translates query to Shopify GraphQL
- Results mapped to domain entities
- UI is decoupled from Shopify implementation

### Scenario 3: Add Product to Cart

**Goal**: Verify checkout port handles cart mutations

1. Navigate to product page (e.g., `/product/acme-cup`)
2. Click "Add to Cart"
3. **Expected**: Cart modal opens with item added
4. **Validation**:
   - Cart displays with correct item
   - Price and quantity are correct
   - Cart total calculated properly
   - No console errors

**Behind the scenes**:
- UI calls `adapterFactory.getCheckoutAdapter()`
- Factory returns `ShopifyCheckoutAdapter`
- If no cart exists, calls `checkout.createCart()`
- Calls `checkout.addToCart([{ merchandiseId, quantity }])`
- Response is domain `Cart` entity
- UI renders cart without knowing it's Shopify

### Scenario 4: Update Cart Quantity

**Goal**: Verify cart update operations work

1. Open cart with items
2. Change quantity of an item (+ or - buttons)
3. **Expected**: Cart updates immediately
4. **Validation**:
   - Quantity changes reflect immediately
   - Total amount recalculates correctly
   - Line item cost updates

**Behind the scenes**:
- UI calls `checkout.updateCart([{ id, merchandiseId, quantity }])`
- Adapter updates cart via Shopify GraphQL
- Updated cart returned as domain entity
- UI re-renders with new cart state

### Scenario 5: Remove Item from Cart

**Goal**: Verify cart item deletion

1. Open cart with items
2. Click delete button on a line item
3. **Expected**: Item removed from cart
4. **Validation**:
   - Item disappears from cart
   - Total quantity and amount updated
   - Cart can be emptied completely

**Behind the scenes**:
- UI calls `checkout.removeFromCart([lineId])`
- Adapter removes item via Shopify GraphQL
- Updated cart returned
- UI updates without Shopify knowledge

### Scenario 6: Checkout Process

**Goal**: Verify checkout flow works end-to-end

1. Have items in cart
2. Click "Checkout" button
3. **Expected**: Redirect to Shopify checkout URL
4. **Validation**:
   - `checkoutUrl` is valid Shopify URL
   - Cart items persist in checkout
   - After checkout, cart is cleared

**Behind the scenes**:
- UI reads `cart.checkoutUrl` from domain entity
- Redirects user to external checkout
- Shopify adapter handles checkout URL generation
- UI doesn't know checkout is external (adapter concern)

### Scenario 7: Browse Collections

**Goal**: Verify collection operations

1. Navigate to `/search/all-products`
2. Click on a collection from menu
3. **Expected**: Filtered products by collection
4. **Validation**:
   - Collection page shows correct products
   - Collection title and description display
   - Products can be sorted

**Behind the scenes**:
- UI calls `catalog.getCollection(handle)`
- UI calls `catalog.getCollectionProducts({ collection: handle })`
- Adapter queries Shopify GraphQL
- Results mapped to domain entities
- UI renders collection view

### Scenario 8: View Product Recommendations

**Goal**: Verify product recommendation engine

1. Navigate to product detail page
2. Scroll to "You Might Also Like" section
3. **Expected**: Related products displayed
4. **Validation**:
   - Recommendations are relevant
   - Source product not in recommendations
   - All products have full details

**Behind the scenes**:
- UI calls `catalog.getProductRecommendations(productId)`
- Adapter queries Shopify recommendations API
- Results mapped to domain entities
- UI renders recommendations

## Adapter Configuration Testing

### Test: Switch to Different Adapter (Future)

**Goal**: Verify adapter swapping works without UI changes

1. Update `.env.local`:
   ```bash
   CATALOG_ADAPTER=supabase  # Change from shopify
   SUPABASE_URL=https://your-project.supabase.co
   SUPABASE_ANON_KEY=your-key
   ```

2. Restart dev server: `pnpm dev`

3. **Expected**: Application uses Supabase adapter

4. **Validation**:
   - No UI code changes required
   - Same product pages work
   - Data comes from Supabase instead of Shopify

**Status**: ⚠️ SupabaseAdapter not yet implemented (future work)

## Contract Testing

### Run Contract Tests

```bash
# Run all contract tests
pnpm test tests/contract

# Run specific port contract tests
pnpm test tests/contract/catalog-port.test.ts
pnpm test tests/contract/checkout-port.test.ts
```

**Expected**: All contract tests pass for ShopifyAdapter

**What contract tests validate**:
- Adapter implements all required port methods
- Return types match contract specifications
- Error handling follows contract rules
- Edge cases handled correctly (e.g., undefined for missing products)

## Integration Testing

### Run Integration Tests

```bash
# Run all integration tests
pnpm test tests/integration

# Run specific flow tests
pnpm test tests/integration/catalog-flow.test.ts
pnpm test tests/integration/cart-flow.test.ts
pnpm test tests/integration/checkout-flow.test.ts
```

**Expected**: All integration tests pass

**What integration tests validate**:
- Complete user flows work end-to-end
- UI → Port → Adapter → External API chain works
- Data transformations are correct
- Error handling propagates correctly to UI

## Performance Validation

### Benchmark Current Performance

```bash
# Run performance tests
pnpm test tests/performance

# Check Next.js build output
pnpm build
```

**Expected Performance** (from Technical Context):
- Product page load: < 200ms p95
- Search results: < 500ms p95
- Cart operations: < 300ms p95

**Validation**:
- No performance regression vs. pre-migration
- Same caching strategies work (Next.js cache tags)
- Server Components remain server-only

## Configuration Validation

### Test: Invalid Configuration

1. Remove required env var:
   ```bash
   # Comment out in .env.local
   # SHOPIFY_STORE_DOMAIN=your-store.myshopify.com
   ```

2. Restart dev server: `pnpm dev`

3. **Expected**: Application fails to start with clear error message

4. **Example error**:
   ```
   Error: Failed to initialize ShopifyCatalogAdapter: SHOPIFY_STORE_DOMAIN is required
   ```

**Validation**:
- Application doesn't start with invalid config
- Error message is descriptive
- Points to exact missing configuration

### Test: Unknown Adapter Type

1. Set invalid adapter value:
   ```bash
   CATALOG_ADAPTER=invalid_adapter
   ```

2. Restart dev server

3. **Expected**: Zod validation error at startup

4. **Example error**:
   ```
   Error: Invalid environment variable CATALOG_ADAPTER: 
   Expected 'shopify' or 'supabase', received 'invalid_adapter'
   ```

## Rollback Procedure

**Note**: Since this is a pre-production application, traditional rollback procedures are not critical. However, for development purposes:

### During Development

If issues arise during implementation:

1. **Git Revert**: Revert commits to last working state
   ```bash
   git revert <commit-hash>
   ```

2. **Feature Branch Reset**: Reset feature branch to main
   ```bash
   git reset --hard origin/main
   ```

3. **Investigate**: Check logs for implementation errors
   - TypeScript compilation errors
   - Contract test failures
   - Integration test failures

### Before First Production Deployment

Ensure comprehensive testing:
- All contract tests pass (100% adapter compliance)
- All integration tests pass (end-to-end flows work)
- Manual QA testing complete
- Performance benchmarks met
- No TypeScript errors

**Advantage of Pre-Production**: Can iterate freely without production impact!

## Success Criteria

✅ **Migration Complete When**:

1. All test scenarios pass
2. All contract tests pass (100% coverage of ports)
3. All integration tests pass
4. Performance meets or exceeds targets (no baseline comparison needed - pre-production)
5. Zero TypeScript errors (`pnpm build` succeeds)
6. Configuration validation works at startup
7. UI code uses only ports (no direct Shopify imports)
8. Legacy `lib/shopify/` directory deleted completely
9. **Ready for first production deployment**

## Next Steps After Quickstart

1. **Add More Adapters**: Implement SupabaseAdapter, WhatsAppAdapter
2. **Add More Tests**: Increase contract and integration test coverage
3. **Performance Optimization**: Add caching layers in adapters
4. **Monitoring**: Add observability for adapter performance
5. **Documentation**: Document how to create new adapters

---

**Quickstart Validation**: ✅ Ready for execution after Phase 1 complete
