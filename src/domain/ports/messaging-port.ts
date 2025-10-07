import { Order } from '../entities';

/**
 * MessagingPort
 * Port interface for notifications and messaging operations
 * 
 * Implementations:
 * - WhatsAppAdapter: Send messages via WhatsApp Business API (future)
 * - EmailAdapter: Send emails via SMTP/SendGrid (future)
 */
export interface MessagingPort {
  /**
   * Send order confirmation message
   * @param order - Order details
   * @param recipient - Recipient identifier (email or phone)
   */
  sendOrderConfirmation(order: Order, recipient: string): Promise<void>;

  /**
   * Send shipping notification
   * @param order - Order details
   * @param trackingNumber - Shipping tracking number
   * @param recipient - Recipient identifier (email or phone)
   */
  sendShippingNotification(
    order: Order,
    trackingNumber: string,
    recipient: string
  ): Promise<void>;

  /**
   * Send generic notification
   * @param recipient - Recipient identifier (email or phone)
   * @param subject - Message subject/title
   * @param message - Message content
   */
  sendNotification(
    recipient: string,
    subject: string,
    message: string
  ): Promise<void>;
}
