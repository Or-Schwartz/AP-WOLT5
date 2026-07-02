const mongoose = require('mongoose');

const ORDER_STATUSES = ['pending', 'confirmed', 'delivered', 'cancelled'];

const orderSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  restaurantId: { type: String, required: true },
  productIds: [{ type: String, required: true }], // מערך של מזהי מנות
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