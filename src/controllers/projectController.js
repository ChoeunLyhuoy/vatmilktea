import { Project, User } from '../models/index.js';

export const getProjects = async (req, res) => {
  try {
    // If the request includes Authorization header, and is authenticated as admin, return all.
    // Otherwise, return only 'approved' projects (standard POS items).
    const status = req.query.status;
    let whereClause = { status: 'approved' };
    
    if (req.user && req.user.role === 'admin') {
      if (status) {
        whereClause = { status };
      } else {
        whereClause = {}; // return all projects
      }
    }

    const projects = await Project.findAll({
      where: whereClause,
      order: [['id', 'DESC']],
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'email'],
        },
      ],
    });

    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving products.', error: error.message });
  }
};

export const createProject = async (req, res) => {
  try {
    const { title, price, category, image, description } = req.body;

    if (!title || !price || !category) {
      return res.status(400).json({ message: 'Title, price, and category are required.' });
    }

    const project = await Project.create({
      title,
      price: parseFloat(price),
      category,
      image: image || 'https://images.unsplash.com/photo-1541658016709-82535e94bc69?w=500',
      description: description || 'A delicious new addition to our menu.',
      status: 'approved', // Auto-approved on POS admin action
      user_id: req.user.id,
    });

    res.status(201).json({
      message: 'Product added successfully!',
      project,
    });
  } catch (error) {
    res.status(500).json({ message: 'Error creating product.', error: error.message });
  }
};

export const updateProject = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, price, category, image, description } = req.body;

    const project = await Project.findByPk(id);
    if (!project) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    await project.update({
      title: title || project.title,
      price: price !== undefined ? parseFloat(price) : project.price,
      category: category || project.category,
      image: image !== undefined ? image : project.image,
      description: description !== undefined ? description : project.description,
    });

    res.json({
      message: 'Product updated successfully!',
      project,
    });
  } catch (error) {
    res.status(500).json({ message: 'Error updating product.', error: error.message });
  }
};

export const deleteProject = async (req, res) => {
  try {
    const { id } = req.params;

    const project = await Project.findByPk(id);
    if (!project) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    await project.destroy();

    res.json({ message: 'Product deleted successfully!' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting product.', error: error.message });
  }
};

export const updateProjectStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['pending', 'approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status. Must be pending, approved, or rejected.' });
    }

    const project = await Project.findByPk(id);
    if (!project) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    await project.update({ status });

    res.json({
      message: 'Product status updated successfully!',
      project,
    });
  } catch (error) {
    res.status(500).json({ message: 'Error updating product status.', error: error.message });
  }
};
