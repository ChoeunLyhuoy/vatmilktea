import { Order, OrderItem, Project } from '../models/index.js';
import sequelize from '../config/db.js';
import orderEmitter from '../events/orderEvents.js';

export const checkout = async (req, res) => {
  const transaction = await sequelize.transaction();
  try {
    const { cart, payment_method, customer_name } = req.body;

    if (!cart || !Array.isArray(cart) || cart.length === 0) {
      return res.status(400).json({ message: 'Cart items are required.' });
    }

    if (!payment_method) {
      return res.status(400).json({ message: 'Payment method is required.' });
    }

    // Calculate total from cart prices and quantities
    const total = cart.reduce((sum, item) => sum + (parseFloat(item.price) * (item.quantity || 1)), 0);
    const subtotal = total * 0.9;
    const tax = total * 0.1;

    // Generate unique reference number (MM-XXXXXXX)
    const ref_chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let ref_number = 'MM-';
    for (let i = 0; i < 8; i++) {
      ref_number += ref_chars.charAt(Math.floor(Math.random() * ref_chars.length));
    }

    // Create Order
    const order = await Order.create(
      {
        user_id: req.user.id,
        ref_number,
        subtotal,
        tax,
        total: total * 1.1, // matches welcome.jsx: (total * 1.1).toFixed(2)
        payment_method,
        payment_status: 'Paid',
        order_type: 'Online',
        customer_name: customer_name || req.user.name,
      },
      { transaction }
    );

    // Create Order Items
    for (const item of cart) {
      // Validate that project (product) exists
      const project = await Project.findByPk(item.id);
      if (!project) {
        throw new Error(`Product with ID ${item.id} not found.`);
      }

      await OrderItem.create(
        {
          order_id: order.id,
          project_id: item.id,
          quantity: item.quantity || 1,
          price: parseFloat(item.price),
        },
        { transaction }
      );
    }

    await transaction.commit();

    // Trigger Telegram notification asynchronously
    orderEmitter.emit('order.created', order.id);

    res.status(201).json({
      message: 'Order placed successfully!',
      order,
    });
  } catch (error) {
    await transaction.rollback();
    res.status(500).json({ message: 'Error placing order.', error: error.message });
  }
};
