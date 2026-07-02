const authMiddleware = require('../middlewares/authMiddleware');

class OrderController {
    constructor(orderService) {
        this.orderService = orderService;
    }

    registerRoutes(router) {
        router.post('/orders', authMiddleware, this.create.bind(this));
        router.get('/orders', authMiddleware, this.getAllForUser.bind(this));
        router.get('/orders/:id', authMiddleware, this.getById.bind(this));
        router.patch('/orders/:id', authMiddleware, this.update.bind(this));
        router.delete('/orders/:id', authMiddleware, this.delete.bind(this));
        router.get('/orders/owner/all', authMiddleware, this.getAllForOwner.bind(this));
    }

    async create(req, res) {
        try {
            const userId = req.user.id;
            const orderDto = req.body;

            if (!orderDto || !Array.isArray(orderDto.items) || orderDto.items.length === 0) {
                return res.status(400).json({ error: "Order must contain at least one item" });
            }

            const newOrder = await this.orderService.create(userId, orderDto);
            if (!newOrder) {
                return res.status(400).json({ error: "Failed to create order" });
            }

            res.setHeader('Location', `/api/orders/${newOrder.id}`);
            return res.status(201).send();
        } catch (error) {
            return res.status(500).json({ error: 'Server error' });
        }
    }

    async getAllForOwner(req, res) {
        try {
            const ownerId = req.user.id;
            const ownerOrders = await this.orderService.getByOwnerId(ownerId);
            return res.status(200).json(ownerOrders);
        } catch (error) {
            return res.status(500).json({ error: 'Server error' });
        }
    }

    async getByRestaurantId(req, res) {
    try {
        const restaurantId = req.params.id;
        const orders = await this.orderService.getByRestaurantId(restaurantId);
        return res.status(200).json(orders);
    } catch (error) {
        return res.status(500).json({ error: 'Server error' });
    }
}

    async getAllForUser(req, res) {
        try {
            const userId = req.user.id;
            const userOrders = await this.orderService.getByUserId(userId);
            return res.status(200).json(userOrders);
        } catch (error) {
            return res.status(500).json({ error: 'Server error' });
        }
    }

    async getById(req, res) {
        try {
            const id = req.params.id;
            const order = await this.orderService.getById(id);
            if (!order) {
                return res.status(404).json({ error: "Order not found" });
            }
            return res.status(200).json(order);
        } catch (error) {
            return res.status(500).json({ error: 'Server error' });
        }
    }

    async update(req, res) {
        try {
            const id = req.params.id;
            const orderDto = req.body;

            if (!orderDto || Object.keys(orderDto).length === 0) {
                return res.status(400).json({ error: 'Request body is required' });
            }

            const updatedOrder = await this.orderService.update(id, orderDto);
            if (!updatedOrder) {
                return res.status(404).json({ error: "Order not found" });
            }
            return res.status(204).send();
        } catch (error) {
            return res.status(500).json({ error: 'Server error' });
        }
    }

    async delete(req, res) {
        try {
            const id = req.params.id;
            const isDeleted = await this.orderService.delete(id);
            if (!isDeleted) {
                return res.status(404).json({ error: "Order not found" });
            }
            return res.status(204).send();
        } catch (error) {
            return res.status(500).json({ error: 'Server error' });
        }
    }
}

module.exports = OrderController;