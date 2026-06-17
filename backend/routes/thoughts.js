const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

router.get('/', authenticateToken, async (req, res) => {
  const { doctorId, category, query } = req.query;
  try {
    let sql = `
      SELECT t.id, t.doctor_id, t.title, t.category, t.tags, t.created_at, 
             d.name as doctor_name, u.real_name as creator_name
      FROM thoughts t
      JOIN doctors d ON t.doctor_id = d.id
      LEFT JOIN users u ON t.created_by = u.id
      WHERE 1=1
    `;
    const params = [];

    if (doctorId) {
      sql += ' AND t.doctor_id = ?';
      params.push(doctorId);
    }

    if (category) {
      sql += ' AND t.category = ?';
      params.push(category);
    }

    if (query) {
      sql += ' AND (t.title LIKE ? OR t.content LIKE ? OR t.tags LIKE ?)';
      const wildcard = `%${query}%`;
      params.push(wildcard, wildcard, wildcard);
    }

    sql += ' ORDER BY t.id DESC';
    const [rows] = await pool.execute(sql, params);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving academic thoughts articles', error: error.message });
  }
});

router.get('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await pool.execute(`
      SELECT t.*, d.name as doctor_name, u.real_name as creator_name
      FROM thoughts t
      JOIN doctors d ON t.doctor_id = d.id
      LEFT JOIN users u ON t.created_by = u.id
      WHERE t.id = ?
    `, [id]);

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Thought article not found' });
    }

    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving academic thought details', error: error.message });
  }
});

router.post('/', authenticateToken, async (req, res) => {
  const { doctorId, title, category, content, tags } = req.body;

  if (!doctorId || !title || !content) {
    return res.status(400).json({ message: 'Doctor ID, title, and content are required parameters' });
  }

  try {
    const [result] = await pool.execute(
      'INSERT INTO thoughts (doctor_id, title, category, content, tags, created_by) VALUES (?, ?, ?, ?, ?, ?)',
      [doctorId, title, category || null, content, tags || null, req.user.id]
    );

    res.status(201).json({ id: result.insertId, title, message: 'Academic article published successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error publishing academic article', error: error.message });
  }
});

router.put('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { doctorId, title, category, content, tags } = req.body;

  if (!doctorId || !title || !content) {
    return res.status(400).json({ message: 'Doctor ID, title, and content are required parameters' });
  }

  try {
    const [check] = await pool.execute('SELECT id FROM thoughts WHERE id = ?', [id]);
    if (check.length === 0) {
      return res.status(404).json({ message: 'Thought article not found' });
    }

    await pool.execute(
      'UPDATE thoughts SET doctor_id = ?, title = ?, category = ?, content = ?, tags = ? WHERE id = ?',
      [doctorId, title, category || null, content, tags || null, id]
    );

    res.json({ message: 'Academic article updated successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error updating academic article details', error: error.message });
  }
});

router.delete('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const [check] = await pool.execute('SELECT id FROM thoughts WHERE id = ?', [id]);
    if (check.length === 0) {
      return res.status(404).json({ message: 'Thought article not found' });
    }

    await pool.execute('DELETE FROM thoughts WHERE id = ?', [id]);
    res.json({ message: 'Academic article deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting academic article', error: error.message });
  }
});

module.exports = router;
