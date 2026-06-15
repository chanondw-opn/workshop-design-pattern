import express, { Request, Response } from "express";
import { OrderService } from "./services/order-service";
import { OrderRequest } from "./services/types";

const app = express();
const PORT = 3000;

app.use(express.json());

/**
 * POST /orders — Create a new order.
 *
 * Validates required fields, delegates to OrderService.processOrder,
 * and returns appropriate HTTP status codes.
 */
app.post("/orders", (req: Request, res: Response) => {
  const body = req.body;

  // Validate required fields
  const validationErrors: string[] = [];

  if (!body.customerId || typeof body.customerId !== "string") {
    validationErrors.push("customerId is required and must be a string");
  }

  if (!Array.isArray(body.items) || body.items.length === 0) {
    validationErrors.push("items is required and must be a non-empty array");
  } else {
    for (let i = 0; i < body.items.length; i++) {
      const item = body.items[i];
      if (!item.itemId || typeof item.itemId !== "string") {
        validationErrors.push(`items[${i}].itemId is required and must be a string`);
      }
      if (!item.quantity || typeof item.quantity !== "number" || item.quantity < 1) {
        validationErrors.push(`items[${i}].quantity is required and must be a positive number`);
      }
    }
  }

  const validPaymentMethods = ["credit_card", "paypal"];
  if (!body.paymentMethod || !validPaymentMethods.includes(body.paymentMethod)) {
    validationErrors.push('paymentMethod is required and must be "credit_card" or "paypal"');
  }

  const validShippingMethods = ["standard", "express", "overnight"];
  if (!body.shippingMethod || !validShippingMethods.includes(body.shippingMethod)) {
    validationErrors.push('shippingMethod is required and must be "standard", "express", or "overnight"');
  }

  const validNotificationPreferences = ["email", "sms"];
  if (!body.notificationPreference || !validNotificationPreferences.includes(body.notificationPreference)) {
    validationErrors.push('notificationPreference is required and must be "email" or "sms"');
  }

  if (validationErrors.length > 0) {
    return res.status(400).json({ errors: validationErrors });
  }

  const orderRequest: OrderRequest = {
    customerId: body.customerId,
    items: body.items,
    paymentMethod: body.paymentMethod,
    shippingMethod: body.shippingMethod,
    notificationPreference: body.notificationPreference,
  };

  const orderService = new OrderService();
  const result = orderService.processOrder(orderRequest);

  if (result.status === "confirmed") {
    return res.status(201).json(result);
  } else {
    return res.status(422).json(result);
  }
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Order service listening on port ${PORT}`);
  });
}

export { app };
