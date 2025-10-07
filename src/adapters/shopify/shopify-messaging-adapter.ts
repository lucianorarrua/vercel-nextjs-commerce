import type { MessagingPort } from '../../domain/ports/messaging-port';
import type { Order } from '../../domain/entities';
import { MessageSendFailedError } from '../../domain/errors';

/**
 * Shopify stub implementation of MessagingPort
 * 
 * NOTE: This is a stub implementation. Shopify doesn't provide messaging services.
 * Messaging should be implemented through external services like:
 * - WhatsApp Business API
 * - SendGrid/Mailgun for email
 * - Twilio for SMS
 * 
 * This adapter logs messages but doesn't actually send them.
 */
export class ShopifyMessagingAdapter implements MessagingPort {
  async sendOrderConfirmation(order: Order, recipient: string): Promise<void> {
    console.log(`[ShopifyMessagingAdapter] Order confirmation for ${order.orderNumber} to ${recipient}`);
    // Stub: Would integrate with email service in production
  }

  async sendShippingNotification(
    order: Order,
    trackingNumber: string,
    recipient: string
  ): Promise<void> {
    console.log(
      `[ShopifyMessagingAdapter] Shipping notification for ${order.orderNumber}, ` +
      `tracking: ${trackingNumber} to ${recipient}`
    );
    // Stub: Would integrate with email/SMS service in production
  }

  async sendNotification(
    recipient: string,
    subject: string,
    message: string
  ): Promise<void> {
    console.log(`[ShopifyMessagingAdapter] Notification to ${recipient}: ${subject}`);
    // Stub: Would integrate with notification service in production
  }
}
