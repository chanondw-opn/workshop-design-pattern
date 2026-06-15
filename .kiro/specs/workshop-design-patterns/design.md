# Design Document: Workshop Design Patterns

## Overview

This design describes a proof-of-concept microservices-based E-commerce order processing system intended as a workshop codebase. The system is intentionally written in a naive, tightly-coupled style. Workshop participants will refactor it to apply design patterns: SOLID/DI, Strategy, Adapter, Circuit Breaker, and SAGA.

The system consists of five services (Order, Payment, Inventory, Shipping, Notification) that communicate synchronously. All services live in a monorepo, each in a single file under a `services/` directory. The codebase prioritizes readability, small size, and clear refactoring targets over production quality.

**Key Design Decisions:**

- **Monorepo with Express**: All services in one repo using Express 4.x on Node.js 20 LTS with TypeScript 5.x. This minimizes setup friction for workshop participants.
- **In-process communication**: For simplicity, services are co-located in the same process. Inter-service calls are direct function invocations (not actual HTTP between separate processes), making the workshop focused on code patterns rather than infrastructure.
- **Intentionally naive patterns**: Every pattern violation is deliberate and documented in the instructor cheat sheet.

## Architecture

The system follows a sequential orchestration architecture where `OrderService` is the central coordinator. It processes orders by calling downstream services in a fixed sequence.

```mermaid
graph TD
    Client[HTTP Client] -->|POST /orders| OS[OrderService]
    OS -->|1. Process Payment| PS[PaymentService]
    OS -->|2. Check & Reserve Stock| IS[InventoryService]
    OS -->|3. Calculate Shipping| SS[ShippingService]
    OS -->|4. Send Notification| NS[NotificationService]
    PS -->|Direct HTTP| PG[Payment Gateway - Mocked]
    SS -->|Direct HTTP| CA[Carrier API - Mocked]
```

**Orchestration Flow:**
1. Client sends POST to `/orders` with order payload
2. OrderService instantiates all dependencies inline (no DI)
3. PaymentService processes payment via hardcoded conditional logic
4. InventoryService checks and reserves stock from in-memory store
5. ShippingService calculates cost via hardcoded conditional logic
6. NotificationService sends notification via hardcoded conditional logic
7. OrderService returns confirmation (or error with no compensation)

**Monorepo Structure:**
```
workshop-design-pattern/
├── services/
│   ├── order-service.ts        # Orchestrator - SAGA refactoring target
│   ├── payment-service.ts      # Strategy + Adapter + Circuit Breaker target
│   ├── inventory-service.ts    # DI refactoring target
│   ├── shipping-service.ts     # Strategy + Adapter + Circuit Breaker target
│   └── notification-service.ts # Strategy + Adapter refactoring target
├── tests/
│   ├── order-service.test.ts
│   ├── payment-service.test.ts
│   ├── inventory-service.test.ts
│   ├── shipping-service.test.ts
│   └── notification-service.test.ts
├── app.ts                      # Express app entry point
├── cheat-sheet.md              # Instructor guide
├── package.json
├── tsconfig.json
└── README.md
```

## Components and Interfaces

### OrderService (order-service.ts)

The central orchestrator. Exposes the HTTP endpoint and calls all other services sequentially.

```typescript
class OrderService {
  // Naive: All dependencies instantiated inline
  processOrder(request: OrderRequest): OrderResponse {
    // 1. const payment = new PaymentService()
    // 2. const inventory = new InventoryService()
    // 3. const shipping = new ShippingService()
    // 4. const notification = new NotificationService()
    // Sequential calls with no rollback on failure
  }
}
```

**Refactoring targets:** DI (constructor injection), SAGA (compensation logic)

### PaymentService (payment-service.ts)

Processes payments using hardcoded if/else for payment method selection.

```typescript
class PaymentService {
  // Naive: hardcoded HTTP client, no interface
  processPayment(amount: number, method: "credit_card" | "paypal"): PaymentResult {
    if (method === "credit_card") {
      // inline HTTP to credit card gateway
    } else if (method === "paypal") {
      // inline HTTP to PayPal gateway
    }
    // No retry, no timeout, no circuit breaker
  }
}
```

**Refactoring targets:** Strategy (payment method selection), Adapter (gateway abstraction), Circuit Breaker (resilience), DI (HTTP client injection)

### InventoryService (inventory-service.ts)

Checks and reserves stock from an in-memory map.

```typescript
class InventoryService {
  private stock: Map<string, number>; // initialized with predefined products

  checkAndReserve(items: OrderItem[]): ReservationResult {
    // Direct mutation of in-memory stock
  }
}
```

**Refactoring targets:** DI (stock repository injection)

### ShippingService (shipping-service.ts)

Calculates shipping costs using hardcoded if/else for carrier selection.

```typescript
class ShippingService {
  // Naive: hardcoded HTTP client, no interface
  calculateShipping(method: "standard" | "express" | "overnight", items: OrderItem[]): ShippingResult {
    if (method === "standard") {
      // inline HTTP to standard carrier
    } else if (method === "express") {
      // inline HTTP to express carrier
    } else if (method === "overnight") {
      // inline HTTP to overnight carrier
    }
    // No retry, no timeout, no circuit breaker
  }
}
```

**Refactoring targets:** Strategy (carrier selection), Adapter (carrier API abstraction), Circuit Breaker (resilience), DI (HTTP client injection)

### NotificationService (notification-service.ts)

Sends notifications using hardcoded if/else for channel selection.

```typescript
class NotificationService {
  sendNotification(customerId: string, orderId: string, preference: "email" | "sms"): void {
    if (preference === "email") {
      // inline email sending logic
    } else if (preference === "sms") {
      // inline SMS sending logic
    }
  }
}
```

**Refactoring targets:** Strategy (channel selection), Adapter (notification channel abstraction)

### Cheat Sheet (cheat-sheet.md)

A markdown document structured with sections for each pattern, including:
- Current naive behavior description
- Target refactored design description
- File paths and class/method names
- Suggested order (DI → Strategy → Adapter → Circuit Breaker → SAGA)
- Time estimates (≤15 min per exercise)
- 1-2 guiding questions/hints per pattern

## Data Models

### OrderRequest

```typescript
type OrderRequest = {
  customerId: string;
  items: OrderItem[];           // at least one item
  paymentMethod: "credit_card" | "paypal";
  shippingMethod: "standard" | "express" | "overnight";
  notificationPreference: "email" | "sms";
};
```

### OrderItem

```typescript
type OrderItem = {
  itemId: string;
  quantity: number;  // positive integer
};
```

### OrderResponse

```typescript
type OrderResponse = {
  orderId: string;
  shippingCost: number;
  status: "confirmed";
};
```

### OrderErrorResponse

```typescript
type OrderErrorResponse = {
  orderId: string;
  status: "failed";
  failedStep: "payment" | "inventory" | "shipping";
  error: string;
};
```

### Internal Order State

```typescript
type OrderStatus = "pending" | "processing" | "completed" | "failed";
```

### PaymentResult

```typescript
type PaymentResult = {
  transactionId: string;
  status: "charged";
  amount: number;
};
```

### ReservationResult

```typescript
type ReservationResult = {
  reserved: boolean;
  items: { itemId: string; quantityReserved: number }[];
};
```

### ShippingResult

```typescript
type ShippingResult = {
  carrier: string;
  cost: number;
  estimatedDays: number;
};
```

### Stock Data (In-Memory)

```typescript
// Initialized on service start with predefined entries
const stockMap: Map<string, number> = new Map([
  ["ITEM-001", 100],
  ["ITEM-002", 50],
  ["ITEM-003", 25],
  // ... more predefined items
]);
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Inventory reservation preserves stock invariant

*For any* set of order items with valid item IDs and positive quantities, after a successful reservation the total stock for each reserved item should decrease by exactly the requested quantity, and for any item where requested quantity exceeds available stock, the reservation should fail without modifying any stock levels.

**Validates: Requirements 1.4**

### Property 2: Shipping cost is positive and ordered by speed

*For any* valid list of order items and any shipping method, the calculated shipping cost should be a positive number. Furthermore, *for any* identical set of items, the cost for "standard" should be less than or equal to "express", and "express" should be less than or equal to "overnight".

**Validates: Requirements 1.5**

### Property 3: Successful order response contains required fields

*For any* valid order request that results in successful processing (all services succeed), the response should contain an orderId (non-empty string), a shippingCost (positive number), and a status of exactly "confirmed".

**Validates: Requirements 1.7**

### Property 4: External service failures propagate as unhandled exceptions

*For any* external service call failure (network error, non-2xx HTTP status, or timeout), the calling service (PaymentService or ShippingService) should throw an exception that propagates to the caller without being caught, retried, or transformed into a fallback response.

**Validates: Requirements 3.3**

### Property 5: Failed order identifies the correct failed step

*For any* order processing sequence where one step fails after zero or more steps succeed, the error response should identify the exact step that failed ("payment", "inventory", or "shipping"), and no previously completed steps should be compensated or reversed.

**Validates: Requirements 4.3**

### Property 6: Order status is always a valid enum value

*For any* order processing outcome (success or failure at any step), the stored order status should be exactly one of: "pending", "processing", "completed", or "failed".

**Validates: Requirements 4.4**

## Error Handling

The naive implementation intentionally has minimal error handling to serve as a refactoring target:

### Current (Naive) Error Handling Strategy

| Service | Error Behavior | Pattern Target |
|---------|---------------|----------------|
| OrderService | Catches exceptions from downstream services, sets status to "failed", returns error response with failed step name | SAGA (add compensation) |
| PaymentService | No try/catch — exceptions from HTTP calls propagate directly | Circuit Breaker |
| InventoryService | Returns `{ reserved: false }` when stock is insufficient | N/A (already handles gracefully) |
| ShippingService | No try/catch — exceptions from HTTP calls propagate directly | Circuit Breaker |
| NotificationService | Fire-and-forget — errors are silently ignored (notification is non-critical) | Adapter |

### Error Flow

```mermaid
sequenceDiagram
    participant C as Client
    participant O as OrderService
    participant P as PaymentService
    participant I as InventoryService
    participant S as ShippingService

    C->>O: POST /orders
    O->>P: processPayment()
    alt Payment fails
        P-->>O: throws Error
        O-->>C: { status: "failed", failedStep: "payment" }
    else Payment succeeds
        O->>I: checkAndReserve()
        alt Inventory insufficient
            I-->>O: { reserved: false }
            O-->>C: { status: "failed", failedStep: "inventory" }
            Note over O: Payment NOT reversed (naive)
        else Inventory reserved
            O->>S: calculateShipping()
            alt Shipping fails
                S-->>O: throws Error
                O-->>C: { status: "failed", failedStep: "shipping" }
                Note over O: Payment NOT reversed, Stock NOT released (naive)
            else Shipping succeeds
                O-->>C: { status: "confirmed", shippingCost, orderId }
            end
        end
    end
```

### Design Rationale

The lack of compensation logic is intentional. This creates a clear "code smell" that workshop participants can identify and fix by implementing the SAGA pattern with compensation steps (refund payment, release inventory).

## Testing Strategy

### Approach

The testing strategy uses a dual approach:

1. **Property-based tests** (using [fast-check](https://github.com/dubzzz/fast-check)) — verify universal properties across many generated inputs
2. **Unit tests** (using Jest) — verify specific examples, edge cases, and structural requirements

### Property-Based Testing Configuration

- **Library**: `fast-check` (TypeScript-native, integrates with Jest)
- **Minimum iterations**: 100 per property test
- **Tag format**: `Feature: workshop-design-patterns, Property {N}: {description}`

### Test Plan

| Property | Test File | What's Generated | What's Verified |
|----------|-----------|------------------|-----------------|
| Property 1 | `inventory-service.test.ts` | Random item lists (IDs from predefined set, quantities 1-200) | Stock decrements correctly on success, unchanged on failure |
| Property 2 | `shipping-service.test.ts` | Random item lists + random shipping methods | Cost > 0, standard ≤ express ≤ overnight |
| Property 3 | `order-service.test.ts` | Random valid order requests (all services mocked to succeed) | Response has orderId, shippingCost > 0, status = "confirmed" |
| Property 4 | `payment-service.test.ts`, `shipping-service.test.ts` | Random error types (network, 4xx, 5xx, timeout) | Exception propagates without catch |
| Property 5 | `order-service.test.ts` | Random failure points (payment/inventory/shipping) | Error response identifies correct step, no compensation |
| Property 6 | `order-service.test.ts` | Random order outcomes (all success permutations, all failure permutations) | Status ∈ {"pending", "processing", "completed", "failed"} |

### Unit Tests (Example-Based)

These focus on specific scenarios and structural validation:

- **OrderService**: Verify sequential call order (Payment → Inventory → Shipping → Notification)
- **PaymentService**: Verify credit_card and paypal each route to correct provider logic
- **NotificationService**: Verify email and sms each route to correct channel
- **Integration**: Verify full happy-path returns expected response shape
- **Failure scenarios**: Specific cases for 4.2 (payment success + inventory fail) and 4.5 (payment + inventory success + shipping fail)

### Test Organization

```
tests/
├── order-service.test.ts         # Unit + property tests for orchestration
├── payment-service.test.ts       # Unit + property tests for payment
├── inventory-service.test.ts     # Property tests for stock invariants
├── shipping-service.test.ts      # Property tests for cost calculation
└── notification-service.test.ts  # Unit tests for channel routing
```

### Mocking Strategy

- External HTTP calls (payment gateways, carrier APIs) are mocked at the HTTP client level
- InventoryService uses its real in-memory store (no external dependencies)
- For property tests on OrderService, downstream services are mocked to simulate success/failure patterns

