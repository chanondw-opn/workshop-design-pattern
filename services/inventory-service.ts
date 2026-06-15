import { OrderItem, ReservationResult } from "./types";

/**
 * InventoryService — manages in-memory stock and handles reservations.
 *
 * Naive implementation: direct mutation of a private Map, no interfaces,
 * no dependency injection, no abstraction layers.
 *
 * Refactoring target: DI (stock repository injection)
 */
class InventoryService {
  private stock: Map<string, number>;

  constructor() {
    // Predefined product stock — hardcoded initialization
    this.stock = new Map<string, number>([
      ["ITEM-001", 100],
      ["ITEM-002", 50],
      ["ITEM-003", 25],
      ["ITEM-004", 200],
      ["ITEM-005", 75],
    ]);
  }

  /**
   * Checks stock availability and reserves items by directly mutating the stock map.
   *
   * If any item has insufficient stock, returns { reserved: false } without
   * modifying any stock levels. On success, decrements stock for all items
   * and returns the reservation details.
   */
  checkAndReserve(items: OrderItem[]): ReservationResult {
    // First pass: check all items have sufficient stock
    for (const item of items) {
      const available = this.stock.get(item.itemId);
      if (available === undefined || available < item.quantity) {
        return {
          reserved: false,
          items: [],
        };
      }
    }

    // Second pass: decrement stock for all items (direct mutation)
    const reservedItems: { itemId: string; quantityReserved: number }[] = [];
    for (const item of items) {
      const current = this.stock.get(item.itemId)!;
      this.stock.set(item.itemId, current - item.quantity);
      reservedItems.push({
        itemId: item.itemId,
        quantityReserved: item.quantity,
      });
    }

    return {
      reserved: true,
      items: reservedItems,
    };
  }

  /**
   * Returns the current stock level for a given item.
   * Useful for testing and debugging.
   */
  getStock(itemId: string): number | undefined {
    return this.stock.get(itemId);
  }
}

export { InventoryService };
