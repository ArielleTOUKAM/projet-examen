const db = require('../config/db');

exports.getTasksByProject = async (req, res) => {
  try {
    const { statut, assigne_a } = req.query;
    let query = `SELECT t.*, u.nom as assigne_nom 
                 FROM tasks t LEFT JOIN users u ON t.assigne_a = u.id 
                 WHERE t.projet_id = ?`;
    const params = [req.params.projectId];

    if (statut) { query += ' AND t.statut = ?'; params.push(statut); }
    if (assigne_a) { query += ' AND t.assigne_a = ?'; params.push(assigne_a); }

    const [tasks] = await db.query(query, params);
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.createTask = async (req, res) => {
  const { titre, description, assigne_a, echeance } = req.body;
  if (!titre) return res.status(400).json({ message: 'Title required' });
  try {
    const [result] = await db.query(
      'INSERT INTO tasks (projet_id, titre, description, assigne_a, echeance) VALUES (?, ?, ?, ?, ?)',
      [req.params.projectId, titre, description, assigne_a || null, echeance || null]
    );
    res.status(201).json({ message: 'Task created', id: result.insertId });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.updateTask = async (req, res) => {
  const { titre, description, assigne_a, statut, echeance } = req.body;
  try {
    const formattedEcheance = echeance ? echeance.split('T')[0] : null;
    const [result] = await db.query(
      'UPDATE tasks SET titre = ?, description = ?, assigne_a = ?, statut = ?, echeance = ? WHERE id = ?',
      [titre, description, assigne_a || null, statut, formattedEcheance, req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Task not found' });
    }
    res.json({ message: 'Task updated' });
  } catch (err) {
    console.error('Update task error:', err.message);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.deleteTask = async (req, res) => {
  try {
    await db.query('DELETE FROM tasks WHERE id = ?', [req.params.id]);
    res.json({ message: 'Task deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};