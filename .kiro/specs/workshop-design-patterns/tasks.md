# Implementation Plan: Workshop Design Patterns

## Overview

Implement a naive microservices-based E-commerce order processing system as a workshop codebase. The system consists of five TypeScript services (Order, Payment, Inventory, Shipping, Notification) intentionally written with tight coupling, hardcoded dependencies, and no resilience patterns. Participants will later refactor to apply SOLID/DI, Strategy, Adapter, Circuit Breaker, and SAGA patterns. Includes property-based tests with fast-check and unit tests with Jest, plus an instructor cheat sheet.

## Tasks

- [x] 1. Set up project structure and configuration
  - [x] 1.1 Initialize monorepo with package.json, tsconfig.json, and Jest + fast-check configuration
    - Create `package.json` with TypeScript 5.x, Node.js 20 LTS, Express 4.x, Jest, ts-jest, and fast-check dependencies
    - Create `tsconfig.json` with strict mode, ES2022 target, and CommonJS module resolution
    - Create Jest configuration supporting TypeScript via ts-jest
    - Create `services/` and `tests/` directory structure
    - _Requirements: 6.1, 6.5_

  - [x] 1.2 Create shared data model types in a types file
    - Define `OrderRequest`, `OrderItem`, `OrderResponse`, `OrderErrorResponse`, `PaymentResult`, `ReservationResult`, `ShippingResult`, and `OrderStatus` types
    - Place in a shared types file accessible by all services
    - Use literal union types for enums (payment method, shipping method, notification preference, order status)
    - _Requirements: 1.1, 1.5, 1.6, 4.4_

- [x] 2. Implement core services
  - [x] 2.1 Implement InventoryService (inventory-service.ts)
    - Create `services/inventory-service.ts` (≤150 lines)
    - Initialize in-memory stock Map with predefined product entries (ITEM-001: 100, ITEM-002: 50, ITEM-003: 25, plus additional items)
    - Implement `checkAndReserve(items: OrderItem[]): ReservationResult` that directly mutates the stock map
    - Return `{ reserved: false }` when any item has insufficient stock, without modifying any stock
    - Return `{ reserved: true, items: [...] }` with decremented stock on success
    - No interfaces, no DI, no abstraction layers (naive implementation)
    - _Requirements: 1.4, 2.4, 2.5_

  - [ ]* 2.2 Write property test for InventoryService — stock invariant
    - **Property 1: Inventory reservation preserves stock invariant**
    - Generate random item lists with IDs from predefined set and quantities 1-200
    - Verify stock decrements exactly by requested quantity on success
    - Verify stock is unchanged when reservation fails (insufficient stock)
    - **Validates: Requirements 1.4**

  - [x] 2.3 Implement PaymentService (payment-service.ts)
    - Create `services/payment-service.ts` (≤150 lines)
    - Implement `processPayment(amount: number, method: "credit_card" | "paypal"): PaymentResult`
    - Use hardcoded if/else to select between credit card and PayPal processing
    - Include inline HTTP request construction with provider-specific URL, headers, and body (mocked)
    - Directly instantiate HTTP client inline — no interface, no wrapper, no DI
    - No try/catch, no retry, no timeout, no circuit breaker
    - Throw unhandled exceptions on HTTP failures
    - _Requirements: 1.3, 2.2, 2.4, 2.5, 3.1, 3.3, 3.4_

  - [ ]* 2.4 Write property test for PaymentService — exception propagation
    - **Property 4: External service failures propagate as unhandled exceptions**
    - Generate random error types (network error, 4xx, 5xx, timeout)
    - Verify exception propagates without being caught, retried, or transformed
    - **Validates: Requirements 3.3**

  - [x] 2.5 Implement ShippingService (shipping-service.ts)
    - Create `services/shipping-service.ts` (≤150 lines)
    - Implement `calculateShipping(method: "standard" | "express" | "overnight", items: OrderItem[]): ShippingResult`
    - Use hardcoded if/else to select between standard, express, and overnight carriers
    - Include inline HTTP request construction with carrier-specific URL, headers, and body (mocked)
    - Directly instantiate HTTP client inline — no interface, no wrapper, no DI
    - No try/catch, no retry, no timeout, no circuit breaker
    - Throw unhandled exceptions on HTTP failures
    - _Requirements: 1.5, 2.3, 2.4, 2.5, 3.2, 3.3, 3.5_

  - [ ]* 2.6 Write property test for ShippingService — cost ordering
    - **Property 2: Shipping cost is positive and ordered by speed**
    - Generate random item lists and shipping methods
    - Verify cost > 0 for all methods
    - Verify standard ≤ express ≤ overnight for identical item sets
    - **Validates: Requirements 1.5**

  - [ ]* 2.7 Write property test for ShippingService — exception propagation
    - **Property 4: External service failures propagate as unhandled exceptions**
    - Generate random error types (network error, 4xx, 5xx, timeout)
    - Verify exception propagates without being caught, retried, or transformed
    - **Validates: Requirements 3.3**

  - [x] 2.8 Implement NotificationService (notification-service.ts)
    - Create `services/notification-service.ts` (≤150 lines)
    - Implement `sendNotification(customerId: string, orderId: string, preference: "email" | "sms"): void`
    - Use hardcoded if/else to select between email and SMS channels
    - Fire-and-forget — silently ignore errors
    - No interfaces, no DI, no abstraction layers
    - _Requirements: 1.6, 2.4, 2.5_

- [x] 3. Implement OrderService and Express app
  - [x] 3.1 Implement OrderService (order-service.ts)
    - Create `services/order-service.ts` (≤150 lines)
    - Implement `processOrder(request: OrderRequest): OrderResponse | OrderErrorResponse`
    - Instantiate PaymentService, InventoryService, ShippingService, NotificationService inline using `new`
    - Call services sequentially: Payment → Inventory → Shipping → Notification
    - On payment failure: catch exception, return error with `failedStep: "payment"`
    - On inventory failure: check `reserved: false`, return error with `failedStep: "inventory"` (no payment reversal)
    - On shipping failure: catch exception, return error with `failedStep: "shipping"` (no compensation)
    - On success: return `{ orderId, shippingCost, status: "confirmed" }`
    - Track order status as a single string ("pending" → "processing" → "completed" | "failed")
    - _Requirements: 1.2, 1.7, 2.1, 2.4, 4.1, 4.2, 4.3, 4.4, 4.5_

  - [ ]* 3.2 Write property test for OrderService — successful response fields
    - **Property 3: Successful order response contains required fields**
    - Generate random valid order requests with all services mocked to succeed
    - Verify response has non-empty orderId, positive shippingCost, status = "confirmed"
    - **Validates: Requirements 1.7**

  - [ ]* 3.3 Write property test for OrderService — failed step identification
    - **Property 5: Failed order identifies the correct failed step**
    - Generate random failure points (payment/inventory/shipping)
    - Verify error response identifies the exact step that failed
    - Verify no previously completed steps are compensated or reversed
    - **Validates: Requirements 4.3**

  - [ ]* 3.4 Write property test for OrderService — valid status enum
    - **Property 6: Order status is always a valid enum value**
    - Generate random order outcomes (all success/failure permutations)
    - Verify status ∈ {"pending", "processing", "completed", "failed"}
    - **Validates: Requirements 4.4**

  - [x] 3.5 Create Express app entry point (app.ts)
    - Create `app.ts` with Express 4.x server setup
    - Expose `POST /orders` endpoint that delegates to OrderService.processOrder
    - Parse JSON body, validate required fields (customerId, items, paymentMethod)
    - Return appropriate HTTP status codes (201 on success, 400 on validation error, 500 on processing failure)
    - _Requirements: 1.1, 1.7_

- [x] 4. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 5. Write unit tests and integration tests
  - [x] 5.1 Write unit tests for all services
    - Create `tests/payment-service.test.ts`: verify credit_card and paypal route to correct provider logic
    - Create `tests/inventory-service.test.ts`: verify stock reservation and insufficient stock scenarios
    - Create `tests/shipping-service.test.ts`: verify standard, express, overnight route to correct carrier logic
    - Create `tests/notification-service.test.ts`: verify email and sms route to correct channel
    - Create `tests/order-service.test.ts`: verify sequential call order (Payment → Inventory → Shipping → Notification)
    - Test failure scenarios: payment success + inventory fail (4.2), payment + inventory success + shipping fail (4.5)
    - _Requirements: 6.4, 4.2, 4.5_

- [x] 6. Create documentation and cheat sheet
  - [x] 6.1 Create instructor cheat sheet (cheat-sheet.md)
    - Create `cheat-sheet.md` at project root
    - Structure with sections for each pattern: SOLID/DI, Strategy, Adapter, Circuit Breaker, SAGA
    - Include file paths, class/method names, and refactoring targets per section
    - Include 1-3 sentence description of current naive behavior per pattern
    - Include 1-3 sentence description of target refactored design per pattern
    - Indicate suggested order: DI → Strategy → Adapter → Circuit Breaker → SAGA
    - Estimate ≤15 minutes per exercise
    - Include 1-2 guiding questions/hints per pattern
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_

  - [x] 6.2 Create README with setup instructions
    - Create `README.md` at project root
    - Include no more than 5 numbered setup steps
    - Ensure participants can run the system within 5 minutes
    - Include brief project overview explaining the workshop purpose
    - _Requirements: 6.3_

- [x] 7. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties using fast-check
- Unit tests validate specific examples and edge cases using Jest
- All services must be ≤150 lines each (excluding blank lines and comments)
- The codebase is intentionally naive — do not add interfaces, DI, or resilience patterns

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["1.2"] },
    { "id": 2, "tasks": ["2.1", "2.3", "2.5", "2.8"] },
    { "id": 3, "tasks": ["2.2", "2.4", "2.6", "2.7", "3.1"] },
    { "id": 4, "tasks": ["3.2", "3.3", "3.4", "3.5"] },
    { "id": 5, "tasks": ["5.1"] },
    { "id": 6, "tasks": ["6.1", "6.2"] }
  ]
}
```
