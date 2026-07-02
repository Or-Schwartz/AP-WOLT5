# System Architecture

The AP-WOLT application is built using a **3-Layer Architecture** pattern. This design ensures a clean separation of concerns, making the code maintainable, testable, and scalable.

## 🏗 The 3-Layer Pattern

1. **Controllers (API Layer):**
   * Acts as the entry point for HTTP requests.
   * Responsible for input validation and mapping HTTP status codes (200, 201, 400, 404, 500).
   * Does not contain any business logic.

2. **Services (Business Logic Layer):**
   * The "brain" of the application. 
   * Orchestrates business rules (e.g., verifying user roles, calculating totals, managing order status transitions).
   * Decouples the logic from the transport protocol (HTTP) and the data storage mechanism.

3. **Repositories (Data Access Layer):**
   * Abstract away the database implementation (MongoDB/Mongoose).
   * Allows the system to perform CRUD operations without the rest of the application needing to know *how* the data is persisted.

---

## 🔗 Data Flow Example
When a customer places an order:
1. **Controller** receives the POST request.
2. **Service** validates the stock availability and user permissions.
3. **Repository** performs the database transaction to save the order.
4. **Service** returns the result to the Controller, which sends the JSON response back to the client.

## 🐳 Infrastructure
The entire system is containerized via **Docker**.
* **Backend:** Node.js container.
* **Database:** MongoDB container.
* **Networking:** All services communicate within a private Docker network, ensuring that the database port is only exposed internally (for security) or mapped as needed.