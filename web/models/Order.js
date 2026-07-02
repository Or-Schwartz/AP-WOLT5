const mongoose = require('mongoose');

const ORDER_STATUSES = ['pending', 'confirmed', 'delivered', 'cancelled'];

const orderSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  restaurantId: { type: String, required: true },
  items: [{
    productId: { type: String, required: true },
    quantity: { type: Number, required: true },
    price: { type: Number, required: true }
  }],
  totalAmount: { type: Number, required: true },
  status: { type: String, enum: ORDER_STATUSES, default: 'pending' }
});

orderSchema.set('toJSON', {
  virtuals: true,
  transform: (doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
  }
});

const Order = mongoose.model('Order', orderSchema);

module.exports = { Order, ORDER_STATUSES };