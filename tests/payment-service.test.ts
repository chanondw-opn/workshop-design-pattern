import { PaymentService } from "../services/payment-service";

describe("PaymentService", () => {
  let service: PaymentService;

  beforeEach(() => {
    service = new PaymentService();
  });

  describe("processPayment with credit_card", () => {
    it("returns a PaymentResult with status 'charged' and correct amount", () => {
      const result = service.processPayment(100, "credit_card");

      expect(result.status).toBe("charged");
      expect(result.amount).toBe(100);
      expect(result.transactionId).toBeDefined();
      expect(result.transactionId.length).toBeGreaterThan(0);
    });

    it("returns a unique transactionId starting with 'txn_'", () => {
      const result = service.processPayment(50, "credit_card");

      expect(result.transactionId).toMatch(/^txn_/);
    });
  });

  describe("processPayment with paypal", () => {
    it("returns a PaymentResult with status 'charged' and correct amount", () => {
      const result = service.processPayment(200, "paypal");

      expect(result.status).toBe("charged");
      expect(result.amount).toBe(200);
      expect(result.transactionId).toBeDefined();
      expect(result.transactionId.length).toBeGreaterThan(0);
    });

    it("returns a unique transactionId starting with 'txn_'", () => {
      const result = service.processPayment(75, "paypal");

      expect(result.transactionId).toMatch(/^txn_/);
    });
  });

  describe("different payment methods produce independent results", () => {
    it("both methods return valid results for the same amount", () => {
      const creditResult = service.processPayment(150, "credit_card");
      const paypalResult = service.processPayment(150, "paypal");

      expect(creditResult.transactionId).not.toBe(paypalResult.transactionId);
      expect(creditResult.amount).toBe(paypalResult.amount);
      expect(creditResult.status).toBe("charged");
      expect(paypalResult.status).toBe("charged");
    });
  });
});
