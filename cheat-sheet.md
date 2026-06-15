# Instructor Cheat Sheet

> Quick reference for guiding workshop participants through each refactoring exercise.
> **Suggested order:** DI → Strategy → Adapter → Circuit Breaker → SAGA

---

## 1. SOLID / Dependency Injection (DI)

| | |
|---|---|
| **File** | `services/order-service.ts` |
| **Class/Method** | `OrderService.processOrder()` |
| **Refactoring Target** | Replace inline `new PaymentService()`, `new InventoryService()`, `new ShippingService()`, `new NotificationService()` with constructor-injected dependencies |
| **Time Estimate** | ~10 minutes |

**Current (Naive):** `OrderService.processOrder()` instantiates all four service dependencies directly with `new` inside the method body. There are no interfaces, no constructor parameters, and no way to substitute implementations.

**Target (Refactored):** Define interfaces for each dependency (e.g., `IPaymentService`, `IInventoryService`). Accept them via constructor injection. The caller is responsible for creating and passing in concrete implementations — enabling testability and loose coupling.

**Guiding Questions:**
1. "What happens if you want to unit-test `OrderService` without calling the real payment gateway? How would you swap in a mock?"
2. "Which SOLID principle says a class shouldn't create its own dependencies?"

---

## 2. Strategy Pattern

| | |
|---|---|
| **Files** | `services/payment-service.ts`, `services/shipping-service.ts`, `services/notification-service.ts` |
| **Classes/Methods** | `PaymentService.processPayment()`, `ShippingService.calculateShipping()`, `NotificationService.sendNotification()` |
| **Refactoring Target** | Replace if/else conditionals with interchangeable strategy objects |
| **Time Estimate** | ~15 minutes |

**Current (Naive):** Each service uses if/else (or switch-like) branching on a type string (`"credit_card"/"paypal"`, `"standard"/"express"/"overnight"`, `"email"/"sms"`). Adding a new provider means modifying existing code inside the if/else chain.

**Target (Refactored):** Define a strategy interface (e.g., `PaymentStrategy` with a `charge(amount)` method). Create concrete strategy classes per provider (`CreditCardStrategy`, `PayPalStrategy`). Select the strategy at runtime from a map or registry — the service method no longer needs conditionals.

**Guiding Questions:**
1. "If we need to add a 'crypto' payment method or 'same-day' shipping, how many files would you need to change in the current code vs. with a strategy?"
2. "How does the Open/Closed Principle relate to what we're doing here?"

---

## 3. Adapter Pattern

| | |
|---|---|
| **Files** | `services/payment-service.ts`, `services/shipping-service.ts` |
| **Classes/Methods** | `PaymentService.processPayment()` (inline HTTP construction), `ShippingService.calculateShipping()` (inline HTTP construction per carrier) |
| **Refactoring Target** | Extract provider-specific HTTP construction into adapter classes behind a common interface |
| **Time Estimate** | ~15 minutes |

**Current (Naive):** Each branch builds HTTP requests inline with provider-specific URLs, headers, auth tokens, and body formats. The same method mixes business logic (charge a payment) with HTTP plumbing (construct headers, format body, parse response).

**Target (Refactored):** Define a gateway interface (e.g., `PaymentGateway` with `charge(amount): PaymentResult`). Create adapters (`StripeAdapter`, `PayPalAdapter`) that encapsulate the HTTP details. The service calls the adapter through the interface — it doesn't know about URLs or headers.

**Guiding Questions:**
1. "Look at the two branches in `processPayment()` — what's the same and what's different? Can you extract the differences into separate classes?"
2. "If the PayPal API changes its auth header format, where should that change be isolated?"

---

## 4. Circuit Breaker Pattern

| | |
|---|---|
| **Files** | `services/payment-service.ts`, `services/shipping-service.ts` |
| **Classes/Methods** | `PaymentService.simulateHttpCall()`, `ShippingService.calculateShipping()` (HTTP calls in each branch) |
| **Refactoring Target** | Wrap external HTTP calls with a circuit breaker that tracks failures and short-circuits when a threshold is exceeded |
| **Time Estimate** | ~15 minutes |

**Current (Naive):** External HTTP calls have zero resilience. No retry, no timeout, no failure tracking. If the payment gateway or carrier API is down, every request throws an unhandled exception immediately and the system has no way to fail fast or recover gracefully.

**Target (Refactored):** Introduce a `CircuitBreaker` class (or wrapper) with states: CLOSED (normal), OPEN (failing fast), HALF-OPEN (testing recovery). The circuit breaker tracks consecutive failures. When a threshold is hit, it opens and rejects calls immediately. After a cooldown, it tries one request to check if the service recovered.

**Guiding Questions:**
1. "If the payment gateway goes down for 30 seconds, what happens to all orders in the current code? How could we fail faster and reduce load on a struggling service?"
2. "What three states does a circuit breaker have, and what triggers each transition?"

---

## 5. SAGA Pattern

| | |
|---|---|
| **File** | `services/order-service.ts` |
| **Class/Method** | `OrderService.processOrder()` |
| **Refactoring Target** | Add compensation steps (refund payment, release inventory) that execute when a later step fails |
| **Time Estimate** | ~15 minutes |

**Current (Naive):** `processOrder()` calls Payment → Inventory → Shipping sequentially. If inventory fails after payment succeeds, the payment stays charged. If shipping fails after both succeed, the payment stays charged AND stock stays reserved. No step is ever rolled back.

**Target (Refactored):** Implement a SAGA orchestrator that records completed steps. On failure, it executes compensation in reverse order: release reserved inventory, then refund payment. Each service exposes a compensation method (e.g., `PaymentService.refund()`, `InventoryService.release()`).

**Guiding Questions:**
1. "Walk through the scenario: payment succeeds, inventory reservation succeeds, but shipping throws. What's the state of the system? What should we undo?"
2. "Why can't we just use a database transaction here? What makes distributed compensation different?"

---

## Quick Reference Table

| # | Pattern | Primary File(s) | Key Smell | Est. Time |
|---|---------|-----------------|-----------|-----------|
| 1 | DI | `order-service.ts` | `new ConcreteClass()` inside method | ~10 min |
| 2 | Strategy | `payment-service.ts`, `shipping-service.ts`, `notification-service.ts` | if/else on type string | ~15 min |
| 3 | Adapter | `payment-service.ts`, `shipping-service.ts` | Inline HTTP construction per provider | ~15 min |
| 4 | Circuit Breaker | `payment-service.ts`, `shipping-service.ts` | No retry/timeout/failure tracking | ~15 min |
| 5 | SAGA | `order-service.ts` | No compensation on failure | ~15 min |

**Total estimated workshop time:** ~70 minutes (including brief intro/debrief per exercise)
