import { InventoryService } from "../services/inventory-service";

describe("InventoryService", () => {
  let service: InventoryService;

  beforeEach(() => {
    service = new InventoryService();
  });

  describe("successful reservation", () => {
    it("decrements stock by the requested quantity", () => {
      const initialStock = service.getStock("ITEM-001")!;

      const result = service.checkAndReserve([
        { itemId: "ITEM-001", quantity: 10 },
      ]);

      expect(result.reserved).toBe(true);
      expect(result.items).toEqual([
        { itemId: "ITEM-001", quantityReserved: 10 },
      ]);
      expect(service.getStock("ITEM-001")).toBe(initialStock - 10);
    });

    it("reserves multiple items at once", () => {
      const result = service.checkAndReserve([
        { itemId: "ITEM-001", quantity: 5 },
        { itemId: "ITEM-002", quantity: 3 },
      ]);

      expect(result.reserved).toBe(true);
      expect(result.items).toHaveLength(2);
      expect(service.getStock("ITEM-001")).toBe(95);
      expect(service.getStock("ITEM-002")).toBe(47);
    });
  });

  describe("insufficient stock", () => {
    it("returns reserved:false when item has insufficient stock", () => {
      const result = service.checkAndReserve([
        { itemId: "ITEM-003", quantity: 30 }, // only 25 available
      ]);

      expect(result.reserved).toBe(false);
      expect(result.items).toEqual([]);
    });

    it("does not modify stock when reservation fails", () => {
      const initialStock = service.getStock("ITEM-003")!;

      service.checkAndReserve([
        { itemId: "ITEM-003", quantity: 30 },
      ]);

      expect(service.getStock("ITEM-003")).toBe(initialStock);
    });

    it("returns reserved:false for unknown item IDs", () => {
      const result = service.checkAndReserve([
        { itemId: "UNKNOWN-ITEM", quantity: 1 },
      ]);

      expect(result.reserved).toBe(false);
      expect(result.items).toEqual([]);
    });

    it("does not modify any stock when one item in the list has insufficient stock", () => {
      const initialItem1 = service.getStock("ITEM-001")!;
      const initialItem3 = service.getStock("ITEM-003")!;

      service.checkAndReserve([
        { itemId: "ITEM-001", quantity: 5 },   // would succeed alone
        { itemId: "ITEM-003", quantity: 30 },  // insufficient
      ]);

      expect(service.getStock("ITEM-001")).toBe(initialItem1);
      expect(service.getStock("ITEM-003")).toBe(initialItem3);
    });
  });
});
