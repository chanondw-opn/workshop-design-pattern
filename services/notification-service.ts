/**
 * NotificationService — sends order notifications via email or SMS.
 *
 * Naive implementation: hardcoded if/else for channel selection,
 * inline provider-specific logic, fire-and-forget error handling.
 * No interfaces, no DI, no abstraction layers.
 *
 * Refactoring target: Strategy (channel selection), Adapter (notification channel abstraction)
 */
class NotificationService {
  /**
   * Sends a notification to the customer about their order.
   * Uses hardcoded conditional logic to select between email and SMS channels.
   * Fire-and-forget: errors are silently ignored (notification is non-critical).
   */
  sendNotification(
    customerId: string,
    orderId: string,
    preference: "email" | "sms"
  ): void {
    try {
      if (preference === "email") {
        // Inline email sending logic — hardcoded provider details
        const emailEndpoint = "https://api.email-provider.com/v1/send";
        const emailPayload = {
          to: `${customerId}@customer.example.com`,
          subject: `Order Confirmation - ${orderId}`,
          body: `Your order ${orderId} has been confirmed. Thank you for your purchase!`,
          from: "noreply@ecommerce-workshop.com",
          replyTo: "support@ecommerce-workshop.com",
        };

        // Simulate HTTP POST to email provider (inline, no abstraction)
        console.log(
          `[NotificationService] Sending email to ${emailPayload.to}`
        );
        console.log(
          `[NotificationService] POST ${emailEndpoint} — Subject: "${emailPayload.subject}"`
        );
        console.log(
          `[NotificationService] Email body: "${emailPayload.body}"`
        );
      } else if (preference === "sms") {
        // Inline SMS sending logic — hardcoded provider details
        const smsEndpoint = "https://api.sms-gateway.com/v2/messages";
        const smsPayload = {
          phoneNumber: `+1-555-${customerId.slice(-4).padStart(4, "0")}`,
          message: `Order ${orderId} confirmed. Track your order at https://ecommerce-workshop.com/orders/${orderId}`,
          senderId: "ECOM-SHOP",
          priority: "normal",
        };

        // Simulate HTTP POST to SMS gateway (inline, no abstraction)
        console.log(
          `[NotificationService] Sending SMS to ${smsPayload.phoneNumber}`
        );
        console.log(
          `[NotificationService] POST ${smsEndpoint} — Sender: "${smsPayload.senderId}"`
        );
        console.log(
          `[NotificationService] SMS message: "${smsPayload.message}"`
        );
      }
    } catch {
      // Fire-and-forget: silently ignore all errors
      // Notification failure should never break the order flow
    }
  }
}

export { NotificationService };
