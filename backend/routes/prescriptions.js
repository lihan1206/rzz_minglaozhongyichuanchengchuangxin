const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

router.get('/', authenticateToken, async (req, res) => {
  const { query, category } = req.query;
  try {
    let sql = 'SELECT * FROM prescriptions WHERE 1=1';
    const params = [];

    if (category) {
      sql += ' AND category = ?';
      params.push(category);
    }

    if (query) {
      sql += ' AND (name LIKE ? OR composition LIKE ? OR indications LIKE ? OR source LIKE ?)';
      const wildcard = `%${query}%`;
      params.push(wildcard, wildcard, wildcard, wildcard);
    }

    sql += ' ORDER BY id DESC';
    const [rows] = await pool.execute(sql, params);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving prescriptions list', error: error.message });
  }
});

router.get('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await pool.execute('SELECT * FROM prescriptions WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Prescription not found' });
    }
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving prescription details', error: error.message });
  }
});

router.post('/', authenticateToken, async (req, res) => {
  const {
    name,
    source,
    category,
    composition,
    indications,
    compatibilityAnalysis,
    usageInstructions
  } = req.body;

  if (!name || !composition) {
    return res.status(400).json({ message: 'Prescription name and composition are required parameters' });
  }

  try {
    const [result] = await pool.execute(
      `INSERT INTO prescriptions (
        name, source, category, composition, indications, compatibility_analysis, usage_instructions
      ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        name,
        source || null,
        category || null,
        composition,
        indications || null,
        compatibilityAnalysis || null,
        usageInstructions || null
      ]
    );

    res.status(201).json({ id: result.insertId, name, message: 'Prescription cataloged successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error cataloging prescription', error: error.message });
  }
});

router.put('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const {
    name,
    source,
    category,
    composition,
    indications,
    compatibilityAnalysis,
    usageInstructions
  } = req.body;

  if (!name || !composition) {
    return res.status(400).json({ message: 'Prescription name and composition are required parameters' });
  }

  try {
    const [check] = await pool.execute('SELECT id FROM prescriptions WHERE id = ?', [id]);
    if (check.length === 0) {
      return res.status(404).json({ message: 'Prescription not found' });
    }

    await pool.execute(
      `UPDATE prescriptions SET 
        name = ?, source = ?, category = ?, composition = ?, 
        indications = ?, compatibility_analysis = ?, usage_instructions = ? 
      WHERE id = ?`,
      [
        name,
        source || null,
        category || null,
        composition,
        indications || null,
        compatibilityAnalysis || null,
        usageInstructions || null,
        id
      ]
    );

    res.json({ message: 'Prescription updated successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error updating prescription details', error: error.message });
  }
});

router.delete('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const [check] = await pool.execute('SELECT id FROM prescriptions WHERE id = ?', [id]);
    if (check.length === 0) {
      return res.status(404).json({ message: 'Prescription not found' });
    }

    await pool.execute('DELETE FROM prescriptions WHERE id = ?', [id]);
    res.json({ message: 'Prescription deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting prescription record', error: error.message });
  }
});

module.exports = router;
