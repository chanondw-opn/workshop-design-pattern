/**
 * Shared data model types for the E-commerce order processing system.
 * Used by all services in the workshop codebase.
 */

export type OrderRequest = {
  customerId: string;
  items: OrderItem[];
  paymentMethod: "credit_card" | "paypal";
  shippingMethod: "standard" | "express" | "overnight";
  notificationPreference: "email" | "sms";
};

export type OrderItem = {
  itemId: string;
  quantity: number;
};

export type OrderResponse = {
  orderId: string;
  shippingCost: number;
  status: "confirmed";
};

export type OrderErrorResponse = {
  orderId: string;
  status: "failed";
  failedStep: "payment" | "inventory" | "shipping";
  error: string;
};

export type OrderStatus = "pending" | "processing" | "completed" | "failed";

export type PaymentResult = {
  transactionId: string;
  status: "charged";
  amount: number;
};

export type ReservationResult = {
  reserved: boolean;
  items: { itemId: string; quantityReserved: number }[];
};

export type ShippingResult = {
  carrier: string;
  cost: number;
  estimatedDays: number;
};
