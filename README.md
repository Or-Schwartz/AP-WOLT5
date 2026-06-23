# AP-WOLT Full Stack Application

## About the Project

This project is a complete Full-Stack Web Application built as a clone of the "Wolt" food delivery service. It features a rich **React.js Frontend** and a robust **Node.js/Express Web API Backend**. 

The system provides a complete user experience including registration with image uploads, JWT-based authentication, role-based access control (Customers vs. Restaurant Owners), a dynamic global search engine, and a fully functional restaurant management system. The backend also maintains an optional connection to a background C++ TCP server (`RecommendationTcpClient`) to handle advanced product recommendations.

The project was developed using SCRUM Agile practices, Git version control (Feature Branches & PRs), and strict architectural design principles.

---

## Key Features (New in this Version)

* **React Frontend SPA:** Built using modern React hooks (`useState`, `useRef`, `useEffect`) and `react-router-dom` for seamless client-side routing without page reloads.

* **Wolt-Inspired UI/UX:** Features a dynamic Home Page with horizontal scrolling for "Promoted" restaurants, dynamic category filtering for "Nearby" restaurants, and a real-time Search grid.

* **JWT Authentication:** Secure user authentication. Users receive a JWT token upon login/registration, which is automatically attached to subsequent API requests to access protected routes.

* **Role-Based Workflows:** * **Customers:** Can browse restaurants, search for food, and view menus.

* **Restaurant Owners:** Have exclusive access to dedicated screens to create new restaurants and add products/menu items.

* **Image Uploading:** Full support for uploading Profile Pictures, Restaurant Banners, and Product Images (converted securely to Base64).

* **Dark/Light Mode:** A fully responsive theme toggle accessible from the top navigation bar.

* **Client & Server Validation:** Comprehensive form validation preventing submission of invalid data (e.g., password strength, missing roles) with visual feedback, backed by strict server-side validation.

* **Order list:** A list of all the order that the user has made.

---

## Backend Architecture & Design (SOLID)

The Node.js backend is built using a strict 3-Layer Architecture to ensure the code is open for extension but closed for modification:

* **Controllers:** Responsible only for handling HTTP requests, extracting parameters, and formatting HTTP responses (Status codes and JSON).

* **Services:** Contain all the business logic. For example, `UserService` handles the logic of preventing duplicate usernames, hashing, and validating credentials.

* **Repositories:** Manage data storage using `GenericInMemoryRepository`, meaning the storage mechanism can be easily swapped to a real database in the future without changing any Service or Controller code.

* **Models:** Entities (`User`, `Restaurant`, `Product`) encapsulate their own initialization (like auto-generating a UUID upon creation).

---

## API Endpoints Summary

### Users & Authentication (Protected with JWT where applicable)
* **POST /api/users** - Registers a new user (with Base64 profile picture support).
* **POST /api/tokens** - Logs in a user and returns a JWT.
* **GET /api/users/:id** - Returns user profile details.

### Restaurants & Menus
* **GET /api/restaurants** - Retrieves all restaurants.
* **GET /api/search/:query** - Global case-insensitive search for restaurants and products.
* **POST /api/restaurants** - *(Protected: Owners Only)* Creates a new restaurant with image upload.
* **POST /api/restaurants/:id/products** - *(Protected: Owners Only)* Adds a new product to a menu.
* **POST /api/restaurants/:id/products** - *(Protected: Owners Only)* Adds a new product to a menu.
* **DELETE /api/restaurants/:id** - *(Protected: Owners Only)* Deletes a restaurant.
* **DELETE /api/restaurants/:id/products/:pId** - *(Protected: Owners Only)* Deletes a product.



---

## Git & Agile Workflow

* Development is strictly done on **feature branches**.
* All changes are merged into the main branch via **Pull Requests (PRs)**.
* Every PR must be reviewed and approved by all other team members before merging.
* **JIRA** was used for task tracking, sprint planning, and managing Epics/User Stories throughout the development lifecycle.

---

### Prerequisites
* **Docker Desktop** installed and running.
* Use a Linux terminal (like WSL or Git Bash) from the root folder of the project.

### Build and Run

1. Open your terminal in the root directory of the project (where the `docker-compose.yml` file is located).
2. Run the following command to build the images and start the containers:

```bash
docker-compose up --build -d
```

if there is already a containor running than do:
```bash
docker-compose down
docker-compose up --build -d
```

And then open http://localhost:3001/

### Screenshots

**1. running in terminal**
![Nearby Restaurants](./ScreenShots/terminal.png)

**2. Home Page**
![Home Page](./ScreenShots/homepage.png)

**3. User Registration & Image Upload**
![Registration](./ScreenShots/register.png)

**4. User Login**
![Login](./ScreenShots/login.png)

**5. Search Engine**
![Search Results](./ScreenShots/searchbar.png)

**6. Restaurant Menu View**
![Menu](./ScreenShots/.png)

**7. Add New Restaurant (Owner Only)**
![Add Restaurant](./ScreenShots/addRestaurant.png)

**8. Add New Product (Owner Only)**
![Add Product](./ScreenShots/addProduct.png)

**9. Order**
![My Orders](./ScreenShots/order.png)

**10. Order History & Tracking**
![My Orders](./ScreenShots/orderlist.png)


**11. Dark Mode / Light Mode Toggle**
![Theme Toggle](./ScreenShots/lightmode.png)

