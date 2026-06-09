import { EventEmitter } from 'events';
import { Order, OrderItem, Project } from '../models/index.js';
import dotenv from 'dotenv';

dotenv.config();

const orderEmitter = new EventEmitter();

orderEmitter.on('order.created', async (orderId) => {
  try {
    const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
    const chatId = process.env.TELEGRAM_CHAT_ID?.trim();

    if (!token || !chatId) {
      console.log('Telegram Bot Token or Chat ID not configured. Skipping Telegram notification.');
      return;
    }

    console.log(`Sending Telegram notification: chat_id="${chatId}" token="${token.substring(0, 10)}..."`);

    // Retrieve order details with items and projects
    const order = await Order.findByPk(orderId, {
      include: [
        {
          model: OrderItem,
          as: 'items',
          include: [{ model: Project, as: 'project' }]
        }
      ]
    });

    if (!order) {
      console.error(`Order with ID ${orderId} not found for Telegram notification.`);
      return;
    }

    // Construct detailed Telegram message
    let message = `🔔 *New Order Placed!*\n`;
    message += `━━━━━━━━━━━━━━━━━━━━\n`;
    message += `📌 *Order Ref:* \`${order.ref_number}\`\n`;
    message += `👤 *Customer:* ${order.customer_name || 'Walk-in'}\n`;
    message += `💳 *Payment:* ${order.payment_method}\n`;
    message += `📦 *Type:* ${order.order_type}\n`;
    message += `━━━━━━━━━━━━━━━━━━━━\n`;
    message += `📝 *Items:*\n`;

    order.items.forEach((item) => {
      const title = item.project ? item.project.title : 'Unknown Drink';
      message += `• ${title}  x${item.quantity}  -  $${(parseFloat(item.price) * item.quantity).toFixed(2)}\n`;
    });

    message += `━━━━━━━━━━━━━━━━━━━━\n`;
    message += `💵 *Subtotal:* $${parseFloat(order.subtotal).toFixed(2)}\n`;
    message += `📊 *Tax (10%):* $${parseFloat(order.tax).toFixed(2)}\n`;
    message += `💰 *Total Payable:* *$${parseFloat(order.total).toFixed(2)}*\n`;
    const orderDate = order.createdAt ? new Date(order.createdAt) : new Date();
    const formattedDate = orderDate.toLocaleString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });

    message += `📅 *Date:* ${formattedDate}\n`;

    // Send request to Telegram Bot API (using native fetch in Node 24)
    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
        parse_mode: 'Markdown',
      }),
    });

    const result = await response.json();
    if (!result.ok) {
      console.error('Failed to send Telegram message:', result.description);
    } else {
      console.log('Telegram order notification sent successfully!');
    }
  } catch (error) {
    console.error('Error sending Telegram notification:', error);
  }
});

export default orderEmitter;
