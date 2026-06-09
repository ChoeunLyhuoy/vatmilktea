import { User } from '../models/index.js';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET || 'vat_milktea_super_secret_jwt_key_2026',
    { expiresIn: '7d' }
  );
};

export const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: 'Email address is already in use.' });
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password, // hashed in beforeSave hook
      role: role || 'user',
    });

    const token = generateToken(user);

    res.status(201).json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Error registering user.', error: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    // Verify password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = generateToken(user);

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Error logging in.', error: error.message });
  }
};

export const getProfile = async (req, res) => {
  res.json({
    user: {
      id: req.user.id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
    },
  });
};

export const updateProfile = async (req, res) => {
  try {
    const { name, email } = req.body;

    if (email && email !== req.user.email) {
      // Check if email already in use
      const existingUser = await User.findOne({ where: { email } });
      if (existingUser) {
        return res.status(400).json({ message: 'Email address is already in use.' });
      }
      req.user.email = email;
    }

    if (name) {
      req.user.name = name;
    }

    await req.user.save();

    res.json({
      message: 'Profile updated successfully.',
      user: {
        id: req.user.id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Error updating profile.', error: error.message });
  }
};

export const updatePassword = async (req, res) => {
  try {
    const { current_password, password } = req.body;

    if (!current_password || !password) {
      return res.status(400).json({ message: 'Current password and new password are required.' });
    }

    const isMatch = await req.user.comparePassword(current_password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Incorrect current password.' });
    }

    req.user.password = password; // Will be hashed by beforeSave hook
    await req.user.save();

    res.json({ message: 'Password updated successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Error updating password.', error: error.message });
  }
};
