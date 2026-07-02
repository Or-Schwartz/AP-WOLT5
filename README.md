# AP-WOLT Mobile Full-Stack Application

## About the Project

This project is a complete Full-Stack Mobile Application built as a clone of the "Wolt" food delivery service. It features a robust **React Native/Expo Frontend** and a scalable **Node.js/Express Web API Backend**. 

The system provides a comprehensive mobile experience for both customers and restaurant owners, including JWT-based authentication, role-based access control, restaurant management, menu manipulation (CRUD), and real-time order tracking. The backend persists data using MongoDB and is fully containerized for seamless deployment.

The project follows strict architectural design principles, utilizing the 3-Layer Architecture (Controllers, Services, Repositories) to ensure maintainability and scalability.

---

## Key Features

* **React Native / Expo Frontend:** Built using modern functional components, hooks (`useState`, `useEffect`), and `expo-router` for file-based navigation.

* **JWT Authentication:** Secure user authentication. Users receive a JWT token upon login/registration, which is automatically handled by the app's `authFetch` middleware to access protected routes.

* **Role-Based Workflows:** * **Customers:** Can browse restaurants, view menus, and place orders.
    * **Restaurant Owners:** Have exclusive access to manage their restaurants, add menu items, and update order statuses (Preparing/Delivered).

* **Order Management System:** A full lifecycle management for orders, allowing owners to update statuses in real-time, reflecting changes immediately in the database.

* **Image Uploading:** Integrated support for image uploads for restaurants and products using `multer` on the backend.

* **Containerized Environment:** Fully supported by `docker-compose` for local development and simplified environment setup.

---

## Backend Architecture (SOLID Principles)

The Node.js backend is designed for high maintainability:

* **Controllers:** Handle HTTP requests, input validation, and HTTP responses.
* **Services:** Centralize all business logic (e.g., filtering orders by owner ID, updating product inventory).
* **Repositories:** Generic MongoDB repository pattern, allowing easy database interaction using Mongoose models.
* **Middleware:** Centralized authentication and error handling.

---

## API Endpoints Summary

### Authentication
* **POST /api/tokens** - User login, returns a JWT.
* **POST /api/users** - User registration.

### Restaurants & Menu
* **GET /api/restaurants** - List all restaurants.
* **GET /api/restaurants/:id/menu** - Get full menu for a specific restaurant.
* **POST /api/restaurants** - *(Owner Only)* Create a new restaurant.
* **POST /api/restaurants/:id/products** - *(Owner Only)* Add a product to the menu.
* **DELETE /api/restaurants/:id/products/:pId** - *(Owner Only)* Remove a product.

### Orders
* **POST /api/orders** - Place a new order.
* **GET /api/orders** - Get user's order history.
* **PATCH /api/orders/:id** - Update order status (e.g., Preparing -> Delivered).
* **GET /api/restaurants/:id/orders** - *(Owner Only)* Get all orders for a specific restaurant.

---

## Build and Run

### Prerequisites
* **Docker Desktop** installed and running.

### Execution Steps
*Note: If you are on Windows, it is highly recommended to run these commands inside **WSL**.*
1. Open your terminal in the root directory of the project (where the `docker-compose.yml` file is located).

2. Build and start the containers:
```bash
docker-compose up --build -d
```
Expected output:
![Docker run](wiki/assets/docker-run.png)
To restart the environment (if containers are already running):
```bash
docker-compose down
docker-compose up --build -d
```
Open a new terminal session (keep the backend terminal running) and navigate to the mobile folder:
```bash
cd mobile
npx expo start
```
Expected output:
![Expo run](wiki/assets/npx-run.png)
To run on an emulator: Press a (Android) or i (iOS) in the terminal where Expo is running.

To run on a physical device: Download the Expo Go app from the App Store/Google Play and scan the QR code displayed in your terminal (Make sure you are on the same wifi as your computer).

### 📖 Documentation & Wiki
For detailed instructions, architecture deep-dives, and user guides, please visit our **[Project Wiki](https://github.com/Or-Schwartz/AP-WOLT5/wiki)**.

The Wiki includes:
* **System Architecture:** Detailed breakdown of service layers and data flow.
* **User Guides:** Step-by-step documentation on how to perform key operations (Registration, Order Management, CRUD).
* **Troubleshooting:** Solutions to common setup issues and Docker logs.