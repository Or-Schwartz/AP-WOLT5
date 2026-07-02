const multer = require('multer');
const upload = multer({ dest: 'uploads/' });
const authMiddleware = require('../middlewares/authMiddleware');

class ProductController {
    constructor(productService, restaurantService) {
        this.productService = productService;
        this.restaurantService = restaurantService;
    }

    registerRoutes(router) {
        router.get('/restaurants/:id/products', this.getAllByRestaurant.bind(this));
        router.get('/restaurants/:id/products/:pId', this.getById.bind(this));
        router.post('/restaurants/:id/products', authMiddleware, upload.single('image'), this.create.bind(this));
        router.patch('/restaurants/:id/products/:pId', authMiddleware, this.update.bind(this));
        router.delete('/restaurants/:id/products/:pId', authMiddleware, this.delete.bind(this));
    }

    async getAllByRestaurant(req, res) {
        try {
            const products = await this.productService.getAllByRestaurant(req.params.id);
            return res.status(200).json(products);
        } catch (error) {
            return res.status(400).json({ error: 'Bad Request' });
        }
    }

    async getById(req, res) {
        try {
            const product = await this.productService.getProductDetails(req.headers['x-user-id'], req.params.pId);
            if (!product || product.restaurantId !== req.params.id) {
                return res.status(404).json({ error: 'Product not found' });
            }
            return res.status(200).json(product);
        } catch (error) {
            return res.status(400).json({ error: 'Bad Request' });
        }
    }

    async create(req, res) {
        try {
            const restaurant = await this.restaurantService.getById(req.params.id);
            if (!restaurant) {
                return res.status(404).json({ error: 'Restaurant not found' });
            }
            if (restaurant.ownerId !== req.user.id) {
                return res.status(403).json({ error: 'Only the restaurant owner can add products' });
            }

            const productData = {
                ...req.body,
                image: req.file ? `/uploads/${req.file.filename}` : (req.body.image || null)
            };

            if (!productData.name || productData.name.trim() === '') {
                return res.status(400).json({ error: 'Name is required' });
            }

            const newProduct = await this.productService.createProduct(req.params.id, productData);

            res.setHeader('Location', `/api/restaurants/${req.params.id}/products/${newProduct.id}`);
            return res.status(201).send();
        } catch (error) {
            console.error('[ProductController] Error creating product:', error);
            return res.status(400).json({ error: error.message || 'Bad Request' });
        }
    }

    async update(req, res) {
        try {
            const updatedProduct = await this.productService.updateProduct(req.params.id, req.params.pId, req.body);
            if (!updatedProduct) {
                return res.status(404).json({ error: 'Product not found' });
            }
            return res.status(204).send();
        } catch (error) {
            return res.status(400).json({ error: 'Bad Request' });
        }
    }

    async delete(req, res) {
        try {
            const isDeleted = await this.productService.deleteProduct(req.params.id, req.params.pId);
            if (!isDeleted) {
                return res.status(404).json({ error: 'Product not found' });
            }
            return res.status(204).send();
        } catch (error) {
            return res.status(400).json({ error: 'Bad Request' });
        }
    }
}

module.exports = ProductController;