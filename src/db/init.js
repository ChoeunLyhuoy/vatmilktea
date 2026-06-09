import sequelize from '../config/db.js';
import { User, Project } from '../models/index.js';

const initDb = async () => {
  try {
    console.log('Connecting to database...');
    await sequelize.authenticate();
    console.log('Database connection established successfully.');

    // Sync database schemas. 
    // force: true will drop existing tables and re-create them.
    // If the tables already exist and have data, force: false can be used.
    // We will use force: true to ensure a fresh, clean set of tables.
    console.log('Syncing database models...');
    await sequelize.sync({ force: true });
    console.log('All models synced successfully.');

    // Seed Admin
    console.log('Seeding default Admin...');
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@vatmilktea.com',
      password: 'password', // Hooks will auto-hash this
      role: 'admin',
      email_verified_at: new Date(),
    });

    // Seed Cashier (POS user)
    console.log('Seeding default Staff Cashier...');
    const cashier = await User.create({
      name: 'Staff Cashier',
      email: 'cashier@vatmilktea.com',
      password: 'password',
      role: 'user',
      email_verified_at: new Date(),
    });

    // Seed default drinks (Projects)
    console.log('Seeding default drinks (products)...');
    const drinks = [
      {
        title: 'Golden Boba Milktea',
        price: 2.50,
        category: 'Milktea',
        image: '/images/milktea.png',
        description: 'Classic milktea with golden boba pearls.'
      },
      {
        title: 'Black Milktea',
        price: 2.00,
        category: 'Milktea',
        image: '/images/milktea.png',
        description: 'Strong black tea with creamy milk.'
      },
      {
        title: 'Brown Sugar Boba',
        price: 3.50,
        category: 'Milktea',
        image: '/images/milktea.png',
        description: 'Sweet brown sugar syrup and milktea.'
      },
      {
        title: 'Ice Cream Black Tea',
        price: 3.00,
        category: 'Tea',
        image: '/images/tea.png',
        description: 'Refreshing black tea topped with vanilla ice cream.'
      },
      {
        title: 'Soda Lemond Tea',
        price: 2.50,
        category: 'Tea',
        image: '/images/tea.png',
        description: 'Soda Lemon Tea.'
      },
      {
        title: 'Caramel Macchiato',
        price: 4.00,
        category: 'Coffee',
        image: '/images/coffee.png',
        description: 'Rich coffee drink with caramel syrup.'
      },
      {
        title: 'Aloe Passion Green',
        price: 3.00,
        category: 'Tea',
        image: '/images/tea.png',
        description: 'Aloe Passion Green.'
      },
      {
        title: 'Coffee Caramel Latte',
        price: 3.50,
        category: 'Coffee',
        image: '/images/coffee.png',
        description: 'A delicious Coffee Caramel Latte.'
      },
      {
        title: 'Golden Oolong Tea',
        price: 2.50,
        category: 'Tea',
        image: '/images/tea.png',
        description: 'A refreshing golden oolong tea.'
      },
      {
        title: 'Americano',
        price: 2.00,
        category: 'Coffee',
        image: '/images/coffee.png',
        description: 'A rich espresso-based hot coffee.'
      },
    ];

    for (const drink of drinks) {
      await Project.create({
        ...drink,
        user_id: admin.id,
        status: 'approved',
      });
    }

    console.log('Seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error initializing database:', error);
    process.exit(1);
  }
};

initDb();
