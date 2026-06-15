import { PaymentResult } from "./types";
import { v4 as uuidv4 } from "uuid";

/**
 * PaymentService — Naive implementation with hardcoded provider logic.
 *
 * Refactoring targets:
 * - Strategy pattern (payment method selection)
 * - Adapter pattern (gateway abstraction)
 * - Circuit Breaker (resilience)
 * - DI (HTTP client injection)
 */
class PaymentService {
  processPayment(
    amount: number,
    method: "credit_card" | "paypal"
  ): PaymentResult {
    if (method === "credit_card") {
      // --- Inline HTTP request to credit card gateway ---
      const url = "https://api.creditcard-gateway.com/v1/charges";
      const headers = {
        "Content-Type": "application/json",
        Authorization: "Bearer sk_live_hardcoded_credit_card_key_123",
        "X-Idempotency-Key": uuidv4(),
      };
      const body = JSON.stringify({
        amount: amount * 100, // convert to cents
        currency: "USD",
        source: "tok_visa_default",
        description: "Order payment via credit card",
      });

      // Simulated HTTP call — in production this would be:
      // const response = httpClient.post(url, { headers, body });
      const response = this.simulateHttpCall(url, headers, body);

      if (response.statusCode !== 200) {
        throw new Error(
          `Credit card payment failed: HTTP ${response.statusCode} - ${response.body}`
        );
      }

      return {
        transactionId: response.data.transactionId,
        status: "charged",
        amount: amount,
      };
    } else if (method === "paypal") {
      // --- Inline HTTP request to PayPal gateway ---
      const url = "https://api.paypal.com/v2/checkout/orders";
      const headers = {
        "Content-Type": "application/json",
        Authorization: "Bearer A21AAHardcodedPayPalAccessToken_xyz789",
        "PayPal-Request-Id": uuidv4(),
      };
      const body = JSON.stringify({
        intent: "CAPTURE",
        purchase_units: [
          {
            amount: {
              currency_code: "USD",
              value: amount.toFixed(2),
            },
          },
        ],
      });

      // Simulated HTTP call — in production this would be:
      // const response = httpClient.post(url, { headers, body });
      const response = this.simulateHttpCall(url, headers, body);

      if (response.statusCode !== 200) {
        throw new Error(
          `PayPal payment failed: HTTP ${response.statusCode} - ${response.body}`
        );
      }

      return {
        transactionId: response.data.transactionId,
        status: "charged",
        amount: amount,
      };
    }

    throw new Error(`Unsupported payment method: ${method}`);
  }

  /**
   * Simulates an HTTP POST call. In a real implementation, this would be
   * an actual HTTP client (e.g., axios, node-fetch) making a network request.
   * Directly instantiated inline — no interface, no wrapper, no DI.
   */
  private simulateHttpCall(
    _url: string,
    _headers: Record<string, string>,
    _body: string
  ): { statusCode: number; body: string; data: { transactionId: string } } {
    // Simulate a successful HTTP response
    return {
      statusCode: 200,
      body: "OK",
      data: {
        transactionId: `txn_${uuidv4()}`,
      },
    };
  }
}

export { PaymentService };
