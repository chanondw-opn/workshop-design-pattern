import {
  OrderRequest,
  OrderResponse,
  OrderErrorResponse,
  OrderStatus,
} from "./types";
import { PaymentService } from "./payment-service";
import { InventoryService } from "./inventory-service";
import { ShippingService } from "./shipping-service";
import { NotificationService } from "./notification-service";
import { v4 as uuidv4 } from "uuid";

/**
 * OrderService — central orchestrator for the order processing workflow.
 *
 * Naive implementation: all dependencies instantiated inline with `new`,
 * sequential calls with no compensation/rollback logic, single status string.
 *
 * Refactoring targets: DI (constructor injection), SAGA (compensation logic)
 */
class OrderService {
  /**
   * Processes an order by calling services sequentially:
   * Payment → Inventory → Shipping → Notification
   *
   * No compensation on failure — payment is NOT reversed if inventory fails,
   * stock is NOT released if shipping fails. This is intentional (SAGA target).
   */
  processOrder(request: OrderRequest): OrderResponse | OrderErrorResponse {
    const orderId = uuidv4();
    let status: OrderStatus = "pending";

    // Calculate total amount from items (simple: $10 per unit)
    const totalAmount = request.items.reduce(
      (sum, item) => sum + item.quantity * 10,
      0
    );

    status = "processing";

    // Step 1: Process Payment
    const paymentService = new PaymentService();
    try {
      paymentService.processPayment(totalAmount, request.paymentMethod);
    } catch (error: unknown) {
      status = "failed";
      return {
        orderId,
        status: "failed",
        failedStep: "payment",
        error: error instanceof Error ? error.message : "Payment failed",
      };
    }

    // Step 2: Check & Reserve Inventory
    const inventoryService = new InventoryService();
    const reservation = inventoryService.checkAndReserve(request.items);
    if (!reservation.reserved) {
      status = "failed";
      return {
        orderId,
        status: "failed",
        failedStep: "inventory",
        error: "Insufficient stock for one or more items",
      };
    }

    // Step 3: Calculate Shipping
    const shippingService = new ShippingService();
    let shippingCost: number;
    try {
      const shippingResult = shippingService.calculateShipping(
        request.shippingMethod,
        request.items
      );
      shippingCost = shippingResult.cost;
    } catch (error: unknown) {
      status = "failed";
      return {
        orderId,
        status: "failed",
        failedStep: "shipping",
        error: error instanceof Error ? error.message : "Shipping calculation failed",
      };
    }

    // Step 4: Send Notification (fire-and-forget)
    const notificationService = new NotificationService();
    notificationService.sendNotification(
      request.customerId,
      orderId,
      request.notificationPreference
    );

    status = "completed";

    return {
      orderId,
      shippingCost,
      status: "confirmed",
    };
  }
}

export { OrderService };
