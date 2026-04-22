const db = require('../config/db');

exports.getAllProjects = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 5;
    const offset = (page - 1) * limit;
    const search = req.query.search || '';

    const [projects] = await db.query(
      `SELECT p.*, u.nom as createur_nom 
       FROM projects p JOIN users u ON p.createur_id = u.id
       WHERE p.titre LIKE ? ORDER BY p.date_creation DESC LIMIT ? OFFSET ?`,
      [`%${search}%`, limit, offset]
    );
    const [[{ total }]] = await db.query(
      'SELECT COUNT(*) as total FROM projects WHERE titre LIKE ?',
      [`%${search}%`]
    );
    res.json({ projects, total, page, totalPages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.getProjectById = async (req, res) => {
  try {
    const [projects] = await db.query(
      'SELECT p.*, u.nom as createur_nom FROM projects p JOIN users u ON p.createur_id = u.id WHERE p.id = ?',
      [req.params.id]
    );
    if (projects.length === 0)
      return res.status(404).json({ message: 'Project not found' });
    res.json(projects[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.createProject = async (req, res) => {
  const { titre, description } = req.body;
  if (!titre) return res.status(400).json({ message: 'Title required' });
  try {
    const [result] = await db.query(
      'INSERT INTO projects (titre, description, createur_id) VALUES (?, ?, ?)',
      [titre, description, req.user.id]
    );
    res.status(201).json({ message: 'Project created', id: result.insertId });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.updateProject = async (req, res) => {
  const { titre, description } = req.body;
  try {
    const [projects] = await db.query('SELECT * FROM projects WHERE id = ?', [req.params.id]);
    if (projects.length === 0)
      return res.status(404).json({ message: 'Project not found' });
    if (projects[0].createur_id !== req.user.id && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Not authorized' });

    await db.query('UPDATE projects SET titre = ?, description = ? WHERE id = ?',
      [titre, description, req.params.id]);
    res.json({ message: 'Project updated' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.deleteProject = async (req, res) => {
  try {
    const [projects] = await db.query('SELECT * FROM projects WHERE id = ?', [req.params.id]);
    if (projects.length === 0)
      return res.status(404).json({ message: 'Project not found' });
    if (projects[0].createur_id !== req.user.id && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Not authorized' });

    await db.query('DELETE FROM projects WHERE id = ?', [req.params.id]);
    res.json({ message: 'Project deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};