# Design Patterns Workshop

A naive microservices-based E-commerce order processing system built as a workshop codebase. The services are intentionally tightly coupled with hardcoded dependencies and no resilience patterns — your job is to refactor them by applying SOLID/DI, Strategy, Adapter, Circuit Breaker, and SAGA patterns.

## Prerequisites

- Node.js 20+ (LTS)
- npm

## Setup

1. Clone or download this repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Build the project:
   ```bash
   npm run build
   ```
4. Run the tests to verify everything works:
   ```bash
   npm test
   ```
5. Start the development server:
   ```bash
   npm run dev
   ```

The server starts on `http://localhost:3000` with a `POST /orders` endpoint.

## Project Structure

```
services/
├── order-service.ts        # Orchestrates the full order flow
├── payment-service.ts      # Processes payments (credit card / PayPal)
├── inventory-service.ts    # Checks and reserves stock
├── shipping-service.ts     # Calculates shipping costs
├── notification-service.ts # Sends order confirmations (email / SMS)
└── types.ts                # Shared data model types
app.ts                      # Express entry point (POST /orders)
tests/                      # Jest + fast-check tests
```

## Instructor Guide

See `cheat-sheet.md` for a pattern-by-pattern breakdown of refactoring targets, suggested order, and time estimates.
