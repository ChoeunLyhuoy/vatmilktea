import { User, Project, Order, OrderItem } from '../models/index.js';

export const getDashboardStats = async (req, res) => {
  try {
    // 1. Calculate stats
    const total_users = await User.count();
    const total_projects = await Project.count();
    const pending_projects = await Project.count({ where: { status: 'pending' } });
    
    // Calculate total revenue
    const totalRevenueResult = await Order.sum('total');
    const total_revenue = totalRevenueResult ? parseFloat(totalRevenueResult) : 0.0;

    // 2. Recent orders (latest 5)
    const recentOrders = await Order.findAll({
      limit: 5,
      order: [['id', 'DESC']],
    });

    // 3. Pending projects
    const pendingProjects = await Project.findAll({
      where: { status: 'pending' },
      order: [['id', 'DESC']],
    });

    // 4. All products (projects)
    const allProducts = await Project.findAll({
      order: [['id', 'DESC']],
    });

    // 5. All orders
    const allOrders = await Order.findAll({
      order: [['id', 'DESC']],
    });

    // 6. Cashiers (users where role = 'user')
    const cashiers = await User.findAll({
      where: { role: 'user' },
      order: [['id', 'DESC']],
      attributes: ['id', 'name', 'email', 'role', 'created_at'],
    });

    res.json({
      stats: {
        total_users,
        total_revenue,
        total_projects,
        pending_projects,
      },
      recentOrders,
      pendingProjects,
      allProducts,
      allOrders,
      cashiers,
    });
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving dashboard stats.', error: error.message });
  }
};
