//the implemention of order model is a object.
const { Order } = require('../models/Order');
class OrderService {
    constructor(orderRepository, userRepository, productRepository) {
        this.orderRepo = orderRepository;
        this.userRepo = userRepository;
        this.productRepo = productRepository;
    }

    //creates a new order for a specific user.
    create(userId, orderDto) {
        //checks if the user actually exists before creating an order for him.
        const user = this.userRepo.findById(userId);
        if (!user) {
        return null; 
        }
        //creates the order.
        const newOrder = new Order(userId, orderDto.restaurantId, orderDto.productIds);
        //returns the new order.
        return this.orderRepo.save(newOrder);
    }

    //returns all orders belonging to a specific user.
    getByUserId(userId) {
        const allOrders = this.orderRepo.findAll();
        //filter the array to return only orders that belong to this userId.
        return allOrders.filter(order => order.userId === userId);
    }
    getByOwnerId(ownerId) {
    const allOrders = this.orderRepo.findAll();
    return allOrders.filter(order => {
        //Get product -> find restaurant -> check if restaurant.ownerId === ownerId
        const firstProduct = this.productRepo.findById(order.productIds[0]);
        if (!firstProduct) {return false;}
        const restaurant = this.restaurantRepo.findById(firstProduct.restaurantId);
        return restaurant && restaurant.ownerId === ownerId;
    });
}

    //returns a specific order by its id.
    getById(id) {
        return this.orderRepo.findById(id);
    }

    //updates an existing order.
    update(id, orderDto) {
        return this.orderRepo.update(id, orderDto);
    }

    //deletes an order.
    delete(id) {
        return this.orderRepo.delete(id);
    }
}

module.exports = OrderService;