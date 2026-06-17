const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

router.get('/stats', authenticateToken, async (req, res) => {
  try {
    const [[{ count: docs }]] = await pool.execute('SELECT COUNT(*) as count FROM doctors');
    const [[{ count: cases }]] = await pool.execute('SELECT COUNT(*) as count FROM medical_cases');
    const [[{ count: rx }]] = await pool.execute('SELECT COUNT(*) as count FROM prescriptions');
    const [[{ count: thoughts }]] = await pool.execute('SELECT COUNT(*) as count FROM thoughts');

    // Get count of cases per doctor
    const [caseDistribution] = await pool.execute(`
      SELECT d.name, COUNT(c.id) as case_count 
      FROM doctors d
      LEFT JOIN medical_cases c ON d.id = c.doctor_id
      GROUP BY d.id
      ORDER BY case_count DESC
      LIMIT 10
    `);

    res.json({
      totals: { doctors: docs, cases, prescriptions: rx, thoughts },
      distribution: caseDistribution
    });
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving aggregate stats', error: error.message });
  }
});

router.get('/herb-frequency', authenticateToken, async (req, res) => {
  const { doctorId } = req.query;
  try {
    let sql = 'SELECT prescription_herbs FROM medical_cases WHERE prescription_herbs IS NOT NULL';
    const params = [];

    if (doctorId) {
      sql += ' AND doctor_id = ?';
      params.push(doctorId);
    }

    const [rows] = await pool.execute(sql, params);
    const counts = {};

    rows.forEach(row => {
      try {
        const herbs = JSON.parse(row.prescription_herbs);
        if (Array.isArray(herbs)) {
          herbs.forEach(h => {
            if (h && h.name) {
              const name = h.name.trim();
              if (name) {
                counts[name] = (counts[name] || 0) + 1;
              }
            }
          });
        }
      } catch (err) {
        // Fallback for comma separated string
        if (row.prescription_herbs && typeof row.prescription_herbs === 'string') {
          const list = row.prescription_herbs.split(/[,，、\s]+/);
          list.forEach(name => {
            const cleanName = name.replace(/\d+g|\d+克|\d+/g, '').trim();
            if (cleanName) {
              counts[cleanName] = (counts[cleanName] || 0) + 1;
            }
          });
        }
      }
    });

    const frequencyList = Object.keys(counts)
      .map(name => ({ name, value: counts[name] }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 30);

    res.json(frequencyList);
  } catch (error) {
    res.status(500).json({ message: 'Error calculating herb frequencies', error: error.message });
  }
});

router.get('/co-occurrence', authenticateToken, async (req, res) => {
  const { doctorId } = req.query;
  try {
    let sql = 'SELECT prescription_herbs FROM medical_cases WHERE prescription_herbs IS NOT NULL';
    const params = [];

    if (doctorId) {
      sql += ' AND doctor_id = ?';
      params.push(doctorId);
    }

    const [rows] = await pool.execute(sql, params);
    const coMap = {};

    rows.forEach(row => {
      let herbs = [];
      try {
        const parsed = JSON.parse(row.prescription_herbs);
        if (Array.isArray(parsed)) {
          herbs = parsed.map(h => h && h.name ? h.name.trim() : '').filter(Boolean);
        }
      } catch (err) {
        if (row.prescription_herbs && typeof row.prescription_herbs === 'string') {
          herbs = row.prescription_herbs.split(/[,，、\s]+/)
            .map(name => name.replace(/\d+g|\d+克|\d+/g, '').trim())
            .filter(Boolean);
        }
      }

      // Unique herbs per prescription
      const uniqueHerbs = [...new Set(herbs)];
      for (let i = 0; i < uniqueHerbs.length; i++) {
        for (let j = i + 1; j < uniqueHerbs.length; j++) {
          const [h1, h2] = [uniqueHerbs[i], uniqueHerbs[j]].sort();
          const pairKey = `${h1}-${h2}`;
          coMap[pairKey] = (coMap[pairKey] || 0) + 1;
        }
      }
    });

    const links = Object.keys(coMap)
      .map(key => {
        const [source, target] = key.split('-');
        return { source, target, weight: coMap[key] };
      })
      .sort((a, b) => b.weight - a.weight)
      .slice(0, 50);

    // Collect all nodes mentioned in links
    const nodeNames = new Set();
    links.forEach(l => {
      nodeNames.add(l.source);
      nodeNames.add(l.target);
    });

    const nodes = Array.from(nodeNames).map(name => ({ name }));

    res.json({ nodes, links });
  } catch (error) {
    res.status(500).json({ message: 'Error calculating herb co-occurrences', error: error.message });
  }
});

router.get('/recommend', authenticateToken, async (req, res) => {
  const { symptoms } = req.query;
  if (!symptoms) {
    return res.status(400).json({ message: 'Symptoms query parameter is required' });
  }

  try {
    const keywords = symptoms.split(/[,，、\s]+/).filter(Boolean);
    if (keywords.length === 0) {
      return res.json([]);
    }

    // Retrieve cases
    const [rows] = await pool.execute(`
      SELECT c.id, c.case_number, c.patient_gender, c.patient_age, 
             c.chief_complaint, c.diagnosis_tcm, c.therapeutic_principle,
             c.prescription_name, c.prescription_herbs, c.usage_method,
             d.name as doctor_name
      FROM medical_cases c
      JOIN doctors d ON c.doctor_id = d.id
    `);

    const recommendations = rows.map(item => {
      let score = 0;
      keywords.forEach(kw => {
        if (item.chief_complaint && item.chief_complaint.includes(kw)) score += 3;
        if (item.diagnosis_tcm && item.diagnosis_tcm.includes(kw)) score += 5;
        if (item.therapeutic_principle && item.therapeutic_principle.includes(kw)) score += 2;
        if (item.prescription_name && item.prescription_name.includes(kw)) score += 2;
        if (item.prescription_herbs && item.prescription_herbs.includes(kw)) score += 1;
      });

      return { ...item, score };
    })
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

    res.json(recommendations);
  } catch (error) {
    res.status(500).json({ message: 'Error performing recommendations query', error: error.message });
  }
});

module.exports = router;
