import { OrderItem, ShippingResult } from "./types";

/**
 * ShippingService — calculates shipping costs via carrier APIs.
 *
 * Naive implementation: hardcoded if/else for carrier selection, inline HTTP
 * client instantiation, no interfaces, no DI, no resilience patterns.
 *
 * Refactoring targets: Strategy (carrier selection), Adapter (carrier API
 * abstraction), Circuit Breaker (resilience), DI (HTTP client injection)
 */
class ShippingService {
  /**
   * Calculates shipping cost by calling the appropriate carrier API based on method.
   *
   * Uses hardcoded URLs, headers, and body construction per carrier.
   * No try/catch, no retry, no timeout, no circuit breaker.
   * Throws unhandled exceptions on HTTP failures.
   */
  calculateShipping(
    method: "standard" | "express" | "overnight",
    items: OrderItem[]
  ): ShippingResult {
    const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);

    if (method === "standard") {
      // Inline HTTP client — no interface, no wrapper
      const httpClient = { post: (url: string, options: any) => options };

      const url = "https://api.standardcarrier.com/v1/rates";
      const headers = {
        "Content-Type": "application/json",
        "X-API-Key": "std-carrier-key-12345",
        Authorization: "Bearer std-token-abc",
      };
      const body = JSON.stringify({
        service: "ground",
        parcels: items.map((i) => ({
          itemId: i.itemId,
          quantity: i.quantity,
        })),
        totalQuantity,
      });

      // Simulated HTTP call — in production this would be a real request
      const _response = httpClient.post(url, { headers, body });

      // Standard carrier: base $4.99 per unit
      const cost = Math.round(4.99 * totalQuantity * 100) / 100;

      return {
        carrier: "StandardCarrier",
        cost,
        estimatedDays: 7,
      };
    } else if (method === "express") {
      // Inline HTTP client — no interface, no wrapper
      const httpClient = { post: (url: string, options: any) => options };

      const url = "https://api.expresslogistics.com/shipping/calculate";
      const headers = {
        "Content-Type": "application/json",
        "X-Client-Id": "express-client-99",
        "X-Client-Secret": "expr-secret-xyz",
      };
      const body = JSON.stringify({
        priority: "high",
        items: items.map((i) => ({
          sku: i.itemId,
          qty: i.quantity,
        })),
        totalItems: totalQuantity,
      });

      // Simulated HTTP call — in production this would be a real request
      const _response = httpClient.post(url, { headers, body });

      // Express carrier: base $9.99 per unit
      const cost = Math.round(9.99 * totalQuantity * 100) / 100;

      return {
        carrier: "ExpressLogistics",
        cost,
        estimatedDays: 3,
      };
    } else if (method === "overnight") {
      // Inline HTTP client — no interface, no wrapper
      const httpClient = { post: (url: string, options: any) => options };

      const url = "https://overnight-express.io/api/v2/quote";
      const headers = {
        "Content-Type": "application/json",
        Authorization: "ApiKey overnight-key-777",
        "X-Priority": "critical",
      };
      const body = JSON.stringify({
        urgency: "next-day",
        shipment: items.map((i) => ({
          productId: i.itemId,
          count: i.quantity,
        })),
        totalUnits: totalQuantity,
      });

      // Simulated HTTP call — in production this would be a real request
      const _response = httpClient.post(url, { headers, body });

      // Overnight carrier: base $19.99 per unit
      const cost = Math.round(19.99 * totalQuantity * 100) / 100;

      return {
        carrier: "OvernightExpress",
        cost,
        estimatedDays: 1,
      };
    }

    // Should never reach here due to TypeScript exhaustive check
    throw new Error(`Unknown shipping method: ${method}`);
  }
}

export { ShippingService };
