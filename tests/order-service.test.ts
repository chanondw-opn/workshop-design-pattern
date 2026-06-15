import { OrderService } from "../services/order-service";
import { PaymentService } from "../services/payment-service";
import { InventoryService } from "../services/inventory-service";
import { ShippingService } from "../services/shipping-service";
import { NotificationService } from "../services/notification-service";
import { OrderRequest } from "../services/types";

describe("OrderService", () => {
  let service: OrderService;

  const validRequest: OrderRequest = {
    customerId: "cust-001",
    items: [{ itemId: "ITEM-001", quantity: 2 }],
    paymentMethod: "credit_card",
    shippingMethod: "standard",
    notificationPreference: "email",
  };

  beforeEach(() => {
    service = new OrderService();
    // Suppress console output from NotificationService
    jest.spyOn(console, "log").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe("happy path", () => {
    it("returns confirmed status with orderId and shippingCost", () => {
      const result = service.processOrder(validRequest);

      expect(result.status).toBe("confirmed");
      expect(result.orderId).toBeDefined();
      expect(result.orderId.length).toBeGreaterThan(0);
      expect("shippingCost" in result && result.shippingCost).toBeGreaterThan(0);
    });
  });

  describe("sequential call order (Payment → Inventory → Shipping → Notification)", () => {
    it("calls services in correct order", () => {
      const callOrder: string[] = [];

      jest
        .spyOn(PaymentService.prototype, "processPayment")
        .mockImplementation(() => {
          callOrder.push("payment");
          return { transactionId: "txn_mock", status: "charged", amount: 20 };
        });

      jest
        .spyOn(InventoryService.prototype, "checkAndReserve")
        .mockImplementation(() => {
          callOrder.push("inventory");
          return { reserved: true, items: [{ itemId: "ITEM-001", quantityReserved: 2 }] };
        });

      jest
        .spyOn(ShippingService.prototype, "calculateShipping")
        .mockImplementation(() => {
          callOrder.push("shipping");
          return { carrier: "StandardCarrier", cost: 9.98, estimatedDays: 7 };
        });

      jest
        .spyOn(NotificationService.prototype, "sendNotification")
        .mockImplementation(() => {
          callOrder.push("notification");
        });

      service.processOrder(validRequest);

      expect(callOrder).toEqual(["payment", "inventory", "shipping", "notification"]);
    });
  });

  describe("payment failure", () => {
    it("returns failed status with failedStep 'payment'", () => {
      jest
        .spyOn(PaymentService.prototype, "processPayment")
        .mockImplementation(() => {
          throw new Error("Payment gateway timeout");
        });

      const result = service.processOrder(validRequest);

      expect(result.status).toBe("failed");
      expect("failedStep" in result && result.failedStep).toBe("payment");
    });
  });

  describe("inventory failure (requirement 4.2)", () => {
    it("returns failed status with failedStep 'inventory' when stock is insufficient", () => {
      const requestWithHighQuantity: OrderRequest = {
        ...validRequest,
        items: [{ itemId: "ITEM-003", quantity: 999 }], // exceeds stock of 25
      };

      const result = service.processOrder(requestWithHighQuantity);

      expect(result.status).toBe("failed");
      expect("failedStep" in result && result.failedStep).toBe("inventory");
    });

    it("does NOT reverse payment when inventory fails", () => {
      // Payment succeeds, then inventory fails
      const paymentSpy = jest.spyOn(PaymentService.prototype, "processPayment");

      const requestWithHighQuantity: OrderRequest = {
        ...validRequest,
        items: [{ itemId: "ITEM-003", quantity: 999 }],
      };

      service.processOrder(requestWithHighQuantity);

      // Payment was called (succeeds), but there's no reversal mechanism
      expect(paymentSpy).toHaveBeenCalledTimes(1);
      // No refund or reversal method exists on PaymentService
      expect((PaymentService.prototype as any).refund).toBeUndefined();
      expect((PaymentService.prototype as any).reversePayment).toBeUndefined();
    });
  });

  describe("shipping failure (requirement 4.5)", () => {
    it("returns failed status with failedStep 'shipping'", () => {
      jest
        .spyOn(ShippingService.prototype, "calculateShipping")
        .mockImplementation(() => {
          throw new Error("Carrier API unavailable");
        });

      const result = service.processOrder(validRequest);

      expect(result.status).toBe("failed");
      expect("failedStep" in result && result.failedStep).toBe("shipping");
    });

    it("does NOT compensate payment or inventory when shipping fails", () => {
      const paymentSpy = jest.spyOn(PaymentService.prototype, "processPayment");
      const inventorySpy = jest.spyOn(InventoryService.prototype, "checkAndReserve");

      jest
        .spyOn(ShippingService.prototype, "calculateShipping")
        .mockImplementation(() => {
          throw new Error("Carrier API unavailable");
        });

      service.processOrder(validRequest);

      // Both payment and inventory were called (succeeded)
      expect(paymentSpy).toHaveBeenCalledTimes(1);
      expect(inventorySpy).toHaveBeenCalledTimes(1);
      // No compensation methods exist
      expect((PaymentService.prototype as any).refund).toBeUndefined();
      expect((InventoryService.prototype as any).releaseReservation).toBeUndefined();
    });
  });
});
