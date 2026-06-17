const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

router.get('/', authenticateToken, async (req, res) => {
  const { doctorId, diagnosisTcm, query } = req.query;
  try {
    let sql = `
      SELECT c.id, c.case_number, c.patient_gender, c.patient_age, 
             c.diagnosis_tcm, c.diagnosis_western, c.chief_complaint, 
             c.created_at, d.name as doctor_name, u.real_name as creator_name
      FROM medical_cases c
      JOIN doctors d ON c.doctor_id = d.id
      LEFT JOIN users u ON c.created_by = u.id
      WHERE 1=1
    `;
    const params = [];

    if (doctorId) {
      sql += ' AND c.doctor_id = ?';
      params.push(doctorId);
    }

    if (diagnosisTcm) {
      sql += ' AND c.diagnosis_tcm LIKE ?';
      params.push(`%${diagnosisTcm}%`);
    }

    if (query) {
      sql += ' AND (c.case_number LIKE ? OR c.chief_complaint LIKE ? OR c.diagnosis_tcm LIKE ? OR c.diagnosis_western LIKE ?)';
      const wildcard = `%${query}%`;
      params.push(wildcard, wildcard, wildcard, wildcard);
    }

    sql += ' ORDER BY c.id DESC';
    const [rows] = await pool.execute(sql, params);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving medical cases', error: error.message });
  }
});

router.get('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await pool.execute(`
      SELECT c.*, d.name as doctor_name, d.title as doctor_title, d.school as doctor_school, u.real_name as creator_name
      FROM medical_cases c
      JOIN doctors d ON c.doctor_id = d.id
      LEFT JOIN users u ON c.created_by = u.id
      WHERE c.id = ?
    `, [id]);

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Medical case not found' });
    }

    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving medical case details', error: error.message });
  }
});

router.post('/', authenticateToken, async (req, res) => {
  const {
    doctorId,
    caseNumber,
    patientGender,
    patientAge,
    patientOccupation,
    chiefComplaint,
    diagnosticInspect,
    diagnosticListen,
    diagnosticInquire,
    diagnosticPalpate,
    syndromeDifferentiation,
    diagnosisTcm,
    diagnosisWestern,
    therapeuticPrinciple,
    prescriptionName,
    prescriptionHerbs,
    usageMethod,
    followUpRecords,
    appreciation
  } = req.body;

  if (!doctorId || !chiefComplaint) {
    return res.status(400).json({ message: 'Doctor ID and chief complaint are required parameters' });
  }

  const generatedCaseNo = caseNumber || `MC-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;

  try {
    const [result] = await pool.execute(
      `INSERT INTO medical_cases (
        doctor_id, case_number, patient_gender, patient_age, patient_occupation, 
        chief_complaint, diagnostic_inspect, diagnostic_listen, diagnostic_inquire, 
        diagnostic_palpate, syndrome_differentiation, diagnosis_tcm, diagnosis_western, 
        therapeutic_principle, prescription_name, prescription_herbs, usage_method, 
        follow_up_records, appreciation, created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        doctorId,
        generatedCaseNo,
        patientGender || null,
        patientAge || null,
        patientOccupation || null,
        chiefComplaint,
        diagnosticInspect || null,
        diagnosticListen || null,
        diagnosticInquire || null,
        diagnosticPalpate || null,
        syndromeDifferentiation || null,
        diagnosisTcm || null,
        diagnosisWestern || null,
        therapeuticPrinciple || null,
        prescriptionName || null,
        prescriptionHerbs || null,
        usageMethod || null,
        followUpRecords || null,
        appreciation || null,
        req.user.id
      ]
    );

    res.status(201).json({ id: result.insertId, caseNumber: generatedCaseNo, message: 'Medical case registered successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error registering medical case', error: error.message });
  }
});

router.put('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const {
    doctorId,
    caseNumber,
    patientGender,
    patientAge,
    patientOccupation,
    chiefComplaint,
    diagnosticInspect,
    diagnosticListen,
    diagnosticInquire,
    diagnosticPalpate,
    syndromeDifferentiation,
    diagnosisTcm,
    diagnosisWestern,
    therapeuticPrinciple,
    prescriptionName,
    prescriptionHerbs,
    usageMethod,
    followUpRecords,
    appreciation
  } = req.body;

  if (!doctorId || !chiefComplaint) {
    return res.status(400).json({ message: 'Doctor ID and chief complaint are required parameters' });
  }

  try {
    const [check] = await pool.execute('SELECT id FROM medical_cases WHERE id = ?', [id]);
    if (check.length === 0) {
      return res.status(404).json({ message: 'Medical case not found' });
    }

    await pool.execute(
      `UPDATE medical_cases SET 
        doctor_id = ?, case_number = ?, patient_gender = ?, patient_age = ?, 
        patient_occupation = ?, chief_complaint = ?, diagnostic_inspect = ?, 
        diagnostic_listen = ?, diagnostic_inquire = ?, diagnostic_palpate = ?, 
        syndrome_differentiation = ?, diagnosis_tcm = ?, diagnosis_western = ?, 
        therapeutic_principle = ?, prescription_name = ?, prescription_herbs = ?, 
        usage_method = ?, follow_up_records = ?, appreciation = ? 
      WHERE id = ?`,
      [
        doctorId,
        caseNumber,
        patientGender || null,
        patientAge || null,
        patientOccupation || null,
        chiefComplaint,
        diagnosticInspect || null,
        diagnosticListen || null,
        diagnosticInquire || null,
        diagnosticPalpate || null,
        syndromeDifferentiation || null,
        diagnosisTcm || null,
        diagnosisWestern || null,
        therapeuticPrinciple || null,
        prescriptionName || null,
        prescriptionHerbs || null,
        usageMethod || null,
        followUpRecords || null,
        appreciation || null,
        id
      ]
    );

    res.json({ message: 'Medical case updated successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error updating medical case details', error: error.message });
  }
});

router.delete('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const [check] = await pool.execute('SELECT id FROM medical_cases WHERE id = ?', [id]);
    if (check.length === 0) {
      return res.status(404).json({ message: 'Medical case not found' });
    }

    await pool.execute('DELETE FROM medical_cases WHERE id = ?', [id]);
    res.json({ message: 'Medical case deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting medical case record', error: error.message });
  }
});

module.exports = router;
