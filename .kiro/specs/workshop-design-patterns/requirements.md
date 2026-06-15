# Requirements Document

## Introduction

A proof-of-concept microservices-based E-commerce order processing system designed as a workshop codebase. The system is intentionally written in a naive, tightly-coupled style so that workshop participants can refactor it to apply key design patterns (SOLID/DI, Strategy, Adapter, Circuit Breaker, SAGA). The workshop is short, so the codebase must be small and easy to refactor quickly. An instructor cheat sheet maps each design pattern to the specific code area participants will refactor.

## Glossary

- **Order_Service**: The microservice responsible for receiving customer orders, validating them, and orchestrating the order fulfillment process.
- **Payment_Service**: The microservice responsible for processing payments via external payment providers.
- **Inventory_Service**: The microservice responsible for checking and reserving stock for ordered items.
- **Shipping_Service**: The microservice responsible for calculating shipping costs and initiating shipment of orders.
- **Notification_Service**: The microservice responsible for sending order confirmation and status update notifications to customers.
- **Cheat_Sheet**: A markdown document for the instructor that maps each design pattern to the specific files, classes, and methods in the codebase that participants should refactor.
- **Naive_Implementation**: Code that is intentionally tightly coupled, uses hardcoded dependencies, inline conditionals instead of polymorphism, and direct service calls without resilience patterns — designed to be refactored during the workshop.
- **Workshop_Participant**: A developer attending the workshop who will refactor the naive codebase to apply design patterns.

## Requirements

### Requirement 1: Order Processing Service Structure

**User Story:** As a workshop participant, I want a microservices-based order processing system with clearly separated services, so that I can practice applying design patterns to realistic service boundaries.

#### Acceptance Criteria

1. THE Order_Service SHALL expose an HTTP POST endpoint to create a new order that accepts a customer ID (string), a list of at least one item (each item containing an item ID and a quantity), and a payment method (one of "credit_card" or "paypal").
2. WHEN an order creation request is received, THE Order_Service SHALL directly call Payment_Service, Inventory_Service, Shipping_Service, and Notification_Service inline within a single function to process the order sequentially (Naive_Implementation for SAGA refactoring).
3. THE Payment_Service SHALL process payments by using hardcoded conditional logic (if/else or switch) to select between credit card and PayPal processing based on the payment method field (Naive_Implementation for Strategy pattern refactoring).
4. THE Inventory_Service SHALL check stock availability and reserve items, with stock data stored in an in-memory data structure initialized with predefined product entries on service start.
5. THE Shipping_Service SHALL calculate shipping cost using hardcoded conditional logic (if/else or switch) to select between standard, express, and overnight carriers based on a shipping method field (Naive_Implementation for Strategy pattern refactoring).
6. THE Notification_Service SHALL send notifications using hardcoded conditional logic (if/else or switch) to select between email and SMS channels based on a notification preference field (Naive_Implementation for Strategy/Adapter refactoring).
7. WHEN order processing completes successfully, THE Order_Service SHALL return an HTTP response containing the order ID, the calculated shipping cost, and a status of "confirmed".

### Requirement 2: Naive Dependency Management

**User Story:** As a workshop participant, I want services to be tightly coupled with hardcoded dependencies, so that I can practice refactoring toward SOLID principles and Dependency Injection.

#### Acceptance Criteria

1. THE Order_Service SHALL instantiate Payment_Service, Inventory_Service, Shipping_Service, and Notification_Service directly inside its constructor or handler function using concrete class instantiation (Naive_Implementation for DI refactoring).
2. THE Payment_Service SHALL directly instantiate its own HTTP client for communicating with external payment gateways without any interface, abstract class, or wrapper abstraction (Naive_Implementation for DI and Adapter refactoring).
3. THE Shipping_Service SHALL directly instantiate its own HTTP client for communicating with carrier APIs without any interface, abstract class, or wrapper abstraction (Naive_Implementation for Adapter and Circuit Breaker refactoring).
4. WHEN an inter-service dependency is needed, THE Naive_Implementation SHALL use `new ConcreteClass()` directly rather than accepting dependencies through constructor parameters, interfaces, factory functions, or service locators.
5. THE Naive_Implementation SHALL NOT define any TypeScript interfaces or abstract classes for service dependencies, ensuring that tight coupling is observable by the absence of abstraction layers.

### Requirement 3: External Service Communication Without Resilience

**User Story:** As a workshop participant, I want external service calls to have no resilience patterns, so that I can practice adding Circuit Breaker and Adapter patterns.

#### Acceptance Criteria

1. WHEN Payment_Service calls an external payment gateway, THE Payment_Service SHALL make direct HTTP calls without retry logic, timeout handling, or circuit breaking (Naive_Implementation for Circuit Breaker refactoring).
2. WHEN Shipping_Service calls an external carrier API, THE Shipping_Service SHALL make direct HTTP calls without retry logic, timeout handling, or circuit breaking (Naive_Implementation for Circuit Breaker refactoring).
3. IF an external service call fails (network error, non-2xx HTTP status, or timeout), THEN THE calling service SHALL throw an unhandled exception that propagates up to the caller without logging or fallback (Naive_Implementation for Circuit Breaker refactoring).
4. THE Payment_Service SHALL contain inline HTTP request construction with provider-specific URL, headers, and body formatting hardcoded in the payment processing method (Naive_Implementation for Adapter refactoring).
5. THE Shipping_Service SHALL contain inline HTTP request construction with carrier-specific URL, headers, and body formatting hardcoded in the shipping cost calculation method (Naive_Implementation for Adapter refactoring).

### Requirement 4: Order Orchestration Without Compensation

**User Story:** As a workshop participant, I want order processing to have no compensation or rollback logic, so that I can practice implementing the SAGA pattern.

#### Acceptance Criteria

1. WHEN Order_Service processes an order, THE Order_Service SHALL call Payment_Service, Inventory_Service, and Shipping_Service sequentially in that fixed order within a single function without any rollback mechanism.
2. IF Payment_Service succeeds but Inventory_Service fails, THEN THE Order_Service SHALL leave the payment in a charged state without compensation and set the order status to "failed" (Naive_Implementation for SAGA refactoring).
3. IF any step fails after previous steps succeeded, THEN THE Order_Service SHALL return an error response indicating which step failed, without reversing previously completed steps (Naive_Implementation for SAGA refactoring).
4. THE Order_Service SHALL store order state as a single status string with one of the values: "pending", "processing", "completed", or "failed", rather than tracking individual step completion states (Naive_Implementation for SAGA refactoring).
5. IF Shipping_Service fails after Payment_Service and Inventory_Service succeed, THEN THE Order_Service SHALL leave both the payment charged and inventory reserved without compensation, and set the order status to "failed" (Naive_Implementation for SAGA refactoring).

### Requirement 5: Instructor Cheat Sheet

**User Story:** As an instructor, I want a cheat sheet that maps each design pattern to specific code locations, so that I can guide participants efficiently during the short workshop.

#### Acceptance Criteria

1. THE Cheat_Sheet SHALL list each design pattern (SOLID/DI, Strategy, Adapter, Circuit Breaker, SAGA) in its own section, with file paths, class/method names, and the refactoring target clearly separated within each section.
2. THE Cheat_Sheet SHALL include for each pattern a 1-3 sentence description of the current naive behavior and a 1-3 sentence description of the target refactored design.
3. THE Cheat_Sheet SHALL indicate a suggested refactoring order that builds progressively (DI first, then Strategy, then Adapter, then Circuit Breaker, then SAGA).
4. THE Cheat_Sheet SHALL estimate time allocation per pattern appropriate for a short workshop (each refactoring exercise taking no more than 15 minutes).
5. THE Cheat_Sheet SHALL include 1-2 guiding questions or hints per pattern that instructors can use to help participants who get stuck.

### Requirement 6: Workshop-Friendly Codebase Size

**User Story:** As a workshop participant, I want the codebase to be small and focused, so that I can understand it quickly and complete refactoring within the short workshop timeframe.

#### Acceptance Criteria

1. THE Naive_Implementation SHALL use TypeScript (version 5.x) with Node.js (version 20 LTS or later) and Express (version 4.x) as the runtime and framework.
2. THE Naive_Implementation SHALL keep each service implementation to a single file of no more than 150 lines of code (excluding blank lines and comments).
3. THE Naive_Implementation SHALL include a README with setup instructions consisting of no more than 5 numbered steps that allow participants to run the system within 5 minutes.
4. THE Naive_Implementation SHALL include working unit tests using Jest that validate current behavior and continue passing after correct refactoring, with at least one test per service.
5. THE Naive_Implementation SHALL use a monorepo structure with all services in a single repository under a `services/` directory for easy workshop distribution.
