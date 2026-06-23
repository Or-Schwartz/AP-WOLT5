const { v4: uuidv4 } = require('uuid');

class Product {
  constructor(restaurantId, name, description, price, image, category) {
    this.id           = uuidv4();
    this.restaurantId = restaurantId;
    this.name         = name;
    this.description  = description || '';
    this.price        = price;
    this.image        = image || null;
    this.category     = category || null;
  }
}

module.exports = Product;