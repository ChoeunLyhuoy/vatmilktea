import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';

import sequelize from './config/db.js';
import { auth, adminOnly } from './middleware/auth.js';
import * as authController from './controllers/authController.js';
import * as projectController from './controllers/projectController.js';
import * as orderController from './controllers/orderController.js';
import * as dashboardController from './controllers/dashboardController.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
  origin: '*', // Allow all origins in dev, or specify frontend port e.g. http://localhost:4200
  credentials: true
}));
app.use(express.json());
app.use(morgan('dev'));

// Test connection endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Vat\' Milktea Backend API is healthy' });
});

// Authentication Routes
app.post('/api/auth/register', authController.register);
app.post('/api/auth/login', authController.login);
app.get('/api/auth/profile', auth, authController.getProfile);
app.put('/api/auth/profile', auth, authController.updateProfile);
app.put('/api/auth/password', auth, authController.updatePassword);

// Projects (Products) Routes
app.get('/api/projects', (req, res, next) => {
  // Optional auth: if auth header is present, try to authenticate to load full dashboard list
  const authHeader = req.header('Authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return auth(req, res, next);
  }
  next();
}, projectController.getProjects);

app.post('/api/projects', auth, projectController.createProject);
app.put('/api/projects/:id', auth, projectController.updateProject);
app.delete('/api/projects/:id', auth, projectController.deleteProject);
app.post('/api/projects/:id/status', auth, adminOnly, projectController.updateProjectStatus);

// Order Checkout Route
app.post('/api/checkout', auth, orderController.checkout);

// Dashboard Statistics Route
app.get('/api/dashboard/stats', auth, adminOnly, dashboardController.getDashboardStats);

// Error Handling Middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Internal Server Error', error: err.message });
});

// Start DB and Express Server
const startServer = async () => {
  try {
    await sequelize.authenticate();
    console.log('Database connected successfully.');
    
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Unable to connect to the database:', error);
    process.exit(1);
  }
};

startServer();
