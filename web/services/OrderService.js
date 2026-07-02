class OrderService {
    constructor(orderRepository, userRepository, productRepository, restaurantRepository) {
        this.orderRepo = orderRepository;
        this.userRepo = userRepository;
        this.productRepo = productRepository;
        this.restaurantRepo = restaurantRepository;
    }

    async create(userId, orderDto) {
        const user = await this.userRepo.findById(userId);
        if (!user) {
            return null; 
        }
        
        return await this.orderRepo.save({
            userId: userId,
            restaurantId: orderDto.restaurantId,
            items: orderDto.items,
            totalAmount: orderDto.totalAmount,
            status: 'pending'
        });
    }

    async getByUserId(userId) {
        return await this.orderRepo.filterBy('userId', userId);
    }

    async getByOwnerId(ownerId) {
        const allOrders = await this.orderRepo.findAll();
        const ownerOrders = [];

        for (const order of allOrders) {
            if (!order.productIds || order.productIds.length === 0) continue;

            const firstProduct = await this.productRepo.findById(order.productIds[0]);
            if (!firstProduct) continue;

            const restaurant = await this.restaurantRepo.findById(firstProduct.restaurantId);
            if (restaurant && restaurant.ownerId === ownerId) {
                ownerOrders.push(order);
            }
        }
        return ownerOrders;
    }

    async getById(id) {
        return await this.orderRepo.findById(id);
    }

    async update(id, orderDto) {
        return await this.orderRepo.update(id, orderDto);
    }

    async getByRestaurantId(restaurantId) {
        return await this.orderRepo.filterBy('restaurantId', restaurantId);
    }

    async delete(id) {
        return await this.orderRepo.delete(id);
    }
}

module.exports = OrderService;