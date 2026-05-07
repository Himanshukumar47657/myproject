const Order = require('../models/Order');

// Place order (requires login)
exports.placeOrder = async (req, res) => {
  try {
    if (!req.session.user) {
      return res.status(401).json({ success: false, message: 'Please login to place an order' });
    }

    const { items, shippingDetails, totalAmount } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Cart is empty' });
    }

    const order = await Order.create({
      userId: req.session.user._id,
      username: req.session.user.username,
      phone: req.session.user.phone,
      items,
      shippingDetails,
      totalAmount
    });

    return res.json({ success: true, orderId: order._id, message: 'Order placed successfully!' });
  } catch (err) {
    console.error('Order error:', err);
    return res.status(500).json({ success: false, message: 'Could not place order' });
  }
};
