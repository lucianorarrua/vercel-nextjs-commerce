import { describe, it, expect, beforeEach } from 'vitest';
import type { MessagingPort } from '../../src/domain/ports/messaging-port';
import type { Order } from '../../src/domain/entities';
import { ShopifyMessagingAdapter } from '../../src/adapters/shopify/shopify-messaging-adapter';

/**
 * Contract tests for MessagingPort
 * 
 * NOTE: ShopifyMessagingAdapter is a stub/logging implementation.
 * Shopify doesn't provide messaging services directly.
 * Tests verify basic contract compliance.
 */

describe('MessagingPort Contract', () => {
  let adapter: MessagingPort;
  const mockOrder: Order = {
    id: 'order-123',
    orderNumber: 'ORD-001',
    createdAt: '2025-01-01T00:00:00Z',
    totalAmount: { amount: '100.00', currencyCode: 'USD' },
    lineItems: [],
    status: 'pending'
  };

  beforeEach(() => {
    adapter = new ShopifyMessagingAdapter();
  });

  it('should send order confirmation', async () => {
    await expect(
      adapter.sendOrderConfirmation(mockOrder, 'customer@example.com')
    ).resolves.not.toThrow();
  });

  it('should send shipping notification', async () => {
    await expect(
      adapter.sendShippingNotification(mockOrder, 'TRACK123', 'customer@example.com')
    ).resolves.not.toThrow();
  });

  it('should send generic notification', async () => {
    await expect(
      adapter.sendNotification('customer@example.com', 'Subject', 'Message')
    ).resolves.not.toThrow();
  });
});
