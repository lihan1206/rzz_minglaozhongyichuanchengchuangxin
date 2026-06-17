const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

router.get('/', authenticateToken, async (req, res) => {
  const { query } = req.query;
  try {
    let sql = 'SELECT * FROM doctors';
    let params = [];

    if (query) {
      sql += ' WHERE name LIKE ? OR school LIKE ? OR specialty LIKE ?';
      const wildcard = `%${query}%`;
      params = [wildcard, wildcard, wildcard];
    }

    sql += ' ORDER BY id DESC';
    const [rows] = await pool.execute(sql, params);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving doctor records', error: error.message });
  }
});

router.get('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const [docs] = await pool.execute('SELECT * FROM doctors WHERE id = ?', [id]);
    if (docs.length === 0) {
      return res.status(404).json({ message: 'Doctor record not found' });
    }

    const [cases] = await pool.execute(
      'SELECT id, case_number, patient_gender, patient_age, diagnosis_tcm, chief_complaint, created_at FROM medical_cases WHERE doctor_id = ? ORDER BY id DESC',
      [id]
    );

    const [thoughts] = await pool.execute(
      'SELECT id, title, category, created_at FROM thoughts WHERE doctor_id = ? ORDER BY id DESC',
      [id]
    );

    res.json({
      ...docs[0],
      cases,
      thoughts
    });
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving doctor detail', error: error.message });
  }
});

router.post('/', authenticateToken, async (req, res) => {
  const { name, title, school, specialty, disciples, biography, avatar } = req.body;

  if (!name || !title) {
    return res.status(400).json({ message: 'Name and professional title are required' });
  }

  try {
    const [result] = await pool.execute(
      'INSERT INTO doctors (name, title, school, specialty, disciples, biography, avatar) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [name, title, school || null, specialty || null, disciples || null, biography || null, avatar || null]
    );

    res.status(201).json({ id: result.insertId, name, message: 'Doctor record created successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error creating doctor record', error: error.message });
  }
});

router.put('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { name, title, school, specialty, disciples, biography, avatar } = req.body;

  if (!name || !title) {
    return res.status(400).json({ message: 'Name and professional title are required' });
  }

  try {
    const [check] = await pool.execute('SELECT id FROM doctors WHERE id = ?', [id]);
    if (check.length === 0) {
      return res.status(404).json({ message: 'Doctor record not found' });
    }

    await pool.execute(
      'UPDATE doctors SET name = ?, title = ?, school = ?, specialty = ?, disciples = ?, biography = ?, avatar = ? WHERE id = ?',
      [name, title, school || null, specialty || null, disciples || null, biography || null, avatar || null, id]
    );

    res.json({ message: 'Doctor record updated successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error updating doctor record', error: error.message });
  }
});

router.delete('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const [check] = await pool.execute('SELECT id FROM doctors WHERE id = ?', [id]);
    if (check.length === 0) {
      return res.status(404).json({ message: 'Doctor record not found' });
    }

    await pool.execute('DELETE FROM doctors WHERE id = ?', [id]);
    res.json({ message: 'Doctor record deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting doctor record', error: error.message });
  }
});

module.exports = router;
