import { ShippingService } from "../services/shipping-service";
import { OrderItem } from "../services/types";

describe("ShippingService", () => {
  let service: ShippingService;
  const sampleItems: OrderItem[] = [
    { itemId: "ITEM-001", quantity: 2 },
    { itemId: "ITEM-002", quantity: 1 },
  ];

  beforeEach(() => {
    service = new ShippingService();
  });

  describe("standard shipping", () => {
    it("returns correct carrier name and positive cost", () => {
      const result = service.calculateShipping("standard", sampleItems);

      expect(result.carrier).toBe("StandardCarrier");
      expect(result.cost).toBeGreaterThan(0);
      expect(result.estimatedDays).toBe(7);
    });
  });

  describe("express shipping", () => {
    it("returns correct carrier name and positive cost", () => {
      const result = service.calculateShipping("express", sampleItems);

      expect(result.carrier).toBe("ExpressLogistics");
      expect(result.cost).toBeGreaterThan(0);
      expect(result.estimatedDays).toBe(3);
    });
  });

  describe("overnight shipping", () => {
    it("returns correct carrier name and positive cost", () => {
      const result = service.calculateShipping("overnight", sampleItems);

      expect(result.carrier).toBe("OvernightExpress");
      expect(result.cost).toBeGreaterThan(0);
      expect(result.estimatedDays).toBe(1);
    });
  });

  describe("cost ordering: standard ≤ express ≤ overnight", () => {
    it("costs are ordered by speed for the same items", () => {
      const standardResult = service.calculateShipping("standard", sampleItems);
      const expressResult = service.calculateShipping("express", sampleItems);
      const overnightResult = service.calculateShipping("overnight", sampleItems);

      expect(standardResult.cost).toBeLessThanOrEqual(expressResult.cost);
      expect(expressResult.cost).toBeLessThanOrEqual(overnightResult.cost);
    });
  });
});
