const express = require('express');
const path = require('path');
const multer = require('multer');
const mongoose = require('mongoose');

// Repositories
const GenericMongoRepository = require('./repositories/GenericMongoRepository');

// Models (Mongoose)
const User = require('./models/User');
const Restaurant = require('./models/Restaurant');
const Product = require('./models/Product');
const { Order } = require('./models/Order');

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/wolt-app')    .then(() => console.log('[MongoDB] Connected to database successfully!'))
    .catch(err => console.error('[MongoDB] Connection failed:', err));

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname)),
});
const upload = multer({ storage });

// TCP Client
const RecommendationTcpClient = require('./tcp/RecommendationTcpClient');

// Services
const ProductService = require('./services/ProductService');
const RestaurantService = require('./services/RestaurantService');
const OrderService = require('./services/OrderService');
const UserService = require('./services/UserService');

// Controllers
const ProductController = require('./controllers/ProductController');
const SearchController = require('./controllers/SearchController');
const RestaurantController = require('./controllers/RestaurantController');
const OrderController = require('./controllers/OrderController');
const AuthController = require('./controllers/AuthController');

const authMiddleware = require('./middlewares/authMiddleware');

const app = express();

app.use((req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', 'http://localhost:3001');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization, access-control-request-private-network');
    res.setHeader('Access-Control-Allow-Credentials', 'true');

    if (req.headers['access-control-request-private-network']) {
        res.setHeader('Access-Control-Allow-Private-Network', 'true');
    }

    if (req.method === 'OPTIONS') {
        return res.sendStatus(200);
    }
    next();
});

// Skip json parsing only for multipart requests (multer handles those)
app.use((req, res, next) => {
    const contentType = req.headers['content-type'] || '';
    if (contentType.includes('multipart/form-data')) return next();
    express.json({ limit: '10mb' })(req, res, next);
});

app.use((req, res, next) => {
    res.json = function(data) {
        res.setHeader('Content-Type', 'application/json');
        return res.send(JSON.stringify(data, null, 2) + '\n');
    };
    next();
});

// Serve uploaded images
app.use('/uploads', express.static('uploads'));

// ---------------------------------------------------------
// Initialize Repositories (With Mongoose Models!)
// ---------------------------------------------------------
const productRepo = new GenericMongoRepository(Product);
const restaurantRepo = new GenericMongoRepository(Restaurant);
const userRepo = new GenericMongoRepository(User);
const orderRepo = new GenericMongoRepository(Order);

// Initialize Services
const tcpClient = new RecommendationTcpClient('127.0.0.1', 8080);
const productService = new ProductService(productRepo, tcpClient);
const restaurantService = new RestaurantService(restaurantRepo);
const userService = new UserService(userRepo);
const orderService = new OrderService(orderRepo, userRepo, productRepo, restaurantRepo);

// Initialize Controllers
const productController = new ProductController(productService, restaurantService);
const restaurantController = new RestaurantController(restaurantService);
const searchController = new SearchController(restaurantService, productService);
const orderController = new OrderController(orderService);
const authController = new AuthController(userService);

// Routes

// Search
app.get('/api/search/:query', (req, res) => searchController.searchRestaurantsAndProducts(req, res));

// Products
app.get('/api/restaurants/:id/products', (req, res) => productController.getAllByRestaurant(req, res));
app.get('/api/restaurants/:id/menu', (req, res) => productController.getAllByRestaurant(req, res));
app.get('/api/restaurants/:id/products/:pId', (req, res) => productController.getById(req, res));
app.post('/api/restaurants/:id/products', authMiddleware, upload.single('image'), (req, res) => productController.create(req, res));
app.patch('/api/restaurants/:id/products/:pId', authMiddleware, (req, res) => productController.update(req, res));
app.delete('/api/restaurants/:id/products/:pId', authMiddleware, (req, res) => productController.delete(req, res));

// Restaurants
app.get('/api/restaurants', (req, res) => restaurantController.getAll(req, res));
app.get('/api/restaurants/:id', (req, res) => restaurantController.getById(req, res));
app.get('/api/restaurants/owner/my-restaurants', authMiddleware, (req, res) => restaurantController.getMyRestaurants(req, res));
app.post('/api/restaurants', authMiddleware, upload.single('image'), (req, res) => restaurantController.create(req, res));
app.patch('/api/restaurants/:id', authMiddleware, (req, res) => restaurantController.update(req, res));
app.delete('/api/restaurants/:id', authMiddleware, (req, res) => restaurantController.delete(req, res));

// Orders
app.post('/api/orders', authMiddleware, (req, res) => orderController.create(req, res));
app.get('/api/orders', authMiddleware, (req, res) => orderController.getAllForUser(req, res));
app.get('/api/orders/:id', authMiddleware, (req, res) => orderController.getById(req, res));
app.patch('/api/orders/:id', authMiddleware, (req, res) => orderController.update(req, res));
app.delete('/api/orders/:id', authMiddleware, (req, res) => orderController.delete(req, res));
app.get('/api/restaurants/:id/orders', authMiddleware, (req, res) => orderController.getByRestaurantId(req, res));

// Users & Auth
app.post('/api/users', (req, res) => authController.register(req, res));
app.get('/api/users/me', authMiddleware, async (req, res) => {
    try {
        const user = await userService.getById(req.user.id);
        if (!user) return res.status(404).json({ error: 'User not found' });
        return res.status(200).json(user);
    } catch (error) {
        return res.status(500).json({ error: 'Server error' });
    }
});
app.get('/api/users/:id', (req, res) => authController.getUser(req, res));
app.post('/api/tokens', (req, res) => authController.login(req, res));

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`[Express] Web Server is running on port ${PORT}...`);
    console.log(`[System] Initialized with MongoDB repositories.`);
});