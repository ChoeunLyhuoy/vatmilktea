import User from './User.js';
import Project from './Project.js';
import Order from './Order.js';
import OrderItem from './OrderItem.js';

// User <-> Project
User.hasMany(Project, { foreignKey: 'user_id', as: 'projects' });
Project.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// User <-> Order
User.hasMany(Order, { foreignKey: 'user_id', as: 'orders' });
Order.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// Order <-> OrderItem
Order.hasMany(OrderItem, { foreignKey: 'order_id', as: 'items' });
OrderItem.belongsTo(Order, { foreignKey: 'order_id', as: 'order' });

// Project <-> OrderItem
Project.hasMany(OrderItem, { foreignKey: 'project_id', as: 'orderItems' });
OrderItem.belongsTo(Project, { foreignKey: 'project_id', as: 'project' });

export {
  User,
  Project,
  Order,
  OrderItem
};
