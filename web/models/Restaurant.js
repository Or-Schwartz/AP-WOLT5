const { v4: uuidv4 } = require('uuid');

class Restaurant {
  constructor(name, description, imageUrl, category, address, ownerId) {
    this.id          = uuidv4();
    this.name        = name;
    this.description = description || '';
    this.imageUrl    = imageUrl || null;
    this.category    = category || null;
    this.address     = address || null;
    this.ownerId     = ownerId || null;
  }
}

module.exports = Restaurant;