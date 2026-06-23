const { v4: uuidv4 } = require('uuid');

const ORDER_STATUSES = ['pending', 'confirmed', 'delivered', 'cancelled'];

class Order {
  constructor(userId, restaurantId, productIds, status = 'pending') {
    this.id           = uuidv4();
    this.userId       = userId;
    this.restaurantId = restaurantId;
    this.productIds   = productIds;
    this.status       = status;
  }
}

module.exports = { Order, ORDER_STATUSES };