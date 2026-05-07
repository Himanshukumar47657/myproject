const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  username: String,
  phone: String,
  items: [
    {
      id: Number,
      name: String,
      price: Number,
      qty: Number,
      category: String,
      gender: String,
      style: String
    }
  ],
  shippingDetails: {
    fullName: String,
    phone: String,
    address: String,
    city: String,
    pin: String
  },
  totalAmount: Number,
  status: {
    type: String,
    default: 'Placed'
  },
  placedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Order', orderSchema);
