import express from "express";
import db from "../db";
import { authenticateToken, authorizeRole } from "../auth";
import { v4 as uuidv4 } from "uuid";

const router = express.Router();

// Generate a report card for a student
router.post("/generate", authenticateToken, authorizeRole(["teacher", "admin", "super_admin"]), (req, res) => {
  const { user_id, period, year, items, comments } = req.body;

  try {
    const reportId = uuidv4();
    
    // Calculate totals
    const total_marks = items.reduce((acc: number, item: any) => acc + (item.full_marks || 0), 0);
    const obtained_marks = items.reduce((acc: number, item: any) => acc + (item.obtained_marks || 0), 0);
    
    // Simple GPA calculation (average GP)
    const avgGp = items.length > 0 ? items.reduce((acc: number, item: any) => acc + (item.gp || 0), 0) / items.length : 0;
    
    // Grade based on average percentage
    const percentage = total_marks > 0 ? (obtained_marks / total_marks) * 100 : 0;
    let grade = 'F';
    if (percentage >= 80) grade = 'A+';
    else if (percentage >= 70) grade = 'A';
    else if (percentage >= 60) grade = 'A-';
    else if (percentage >= 50) grade = 'B';
    else if (percentage >= 40) grade = 'C';

    const transaction = db.transaction(() => {
      db.prepare(`
        INSERT INTO report_cards (id, user_id, period, year, total_marks, obtained_marks, gpa, grade, comments)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(reportId, user_id, period, year, total_marks, obtained_marks, avgGp, grade, comments);

      const itemStmt = db.prepare(`
        INSERT INTO report_card_items (id, report_card_id, subject_name, full_marks, obtained_marks, gp, grade)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `);

      for (const item of items) {
        itemStmt.run(uuidv4(), reportId, item.subject_name, item.full_marks, item.obtained_marks, item.gp, item.grade);
      }
    });

    transaction();
    res.json({ id: reportId, message: "Report card generated successfully" });
  } catch (error) {
    console.error("Generate Report Error:", error);
    res.status(500).json({ error: "Failed to generate report card" });
  }
});

// Get reports for a student
router.get("/student/:userId", authenticateToken, (req, res) => {
  const { userId } = req.params;
  const currentUserId = (req as any).user.id;
  const role = (req as any).user.role;

  // Students can only see their own reports
  if (role === 'student' && currentUserId !== userId) {
    return res.status(403).json({ error: "Unauthorized" });
  }

  try {
    const reports = db.prepare(`
      SELECT r.*, u.full_name, u.student_id, u.parent_name, u.class, u.section, u.roll_number, u.shift
      FROM report_cards r
      JOIN users u ON r.user_id = u.id
      WHERE r.user_id = ?
      ORDER BY r.created_at DESC
    `).all(userId);
    res.json(reports);
  } catch (error) {
    console.error("Fetch Reports Error:", error);
    res.status(500).json({ error: "Failed to fetch reports" });
  }
});

// Get all reports (Teacher/Admin)
router.get("/all", authenticateToken, authorizeRole(["teacher", "admin", "super_admin"]), (req, res) => {
  const { role, school_id } = (req as any).user;
  try {
    let query = `
      SELECT r.*, u.full_name, u.student_id, u.class, u.section, u.roll_number, u.avatar
      FROM report_cards r
      JOIN users u ON r.user_id = u.id
    `;
    const params: any[] = [];
    
    if (role === 'admin' && school_id) {
      query += " WHERE u.school_id = ?";
      params.push(school_id);
    } else if (role === 'teacher') {
      // In this setup, teachers see all or just their school
      if (school_id) {
        query += " WHERE u.school_id = ?";
        params.push(school_id);
      }
    }

    query += " ORDER BY r.created_at DESC";
    
    const reports = db.prepare(query).all(...params);
    res.json(reports);
  } catch (error) {
    console.error("Fetch All Reports Error:", error);
    res.status(500).json({ error: "Failed to fetch all reports" });
  }
});

// Get single report details
router.get("/:id", authenticateToken, (req, res) => {
  const { id } = req.params;
  const userId = (req as any).user.id;
  const role = (req as any).user.role;

  try {
    const report = db.prepare(`
      SELECT r.*, u.full_name, u.student_id, u.parent_name, u.class, u.section, u.roll_number, u.shift, u.avatar
      FROM report_cards r
      JOIN users u ON r.user_id = u.id
      WHERE r.id = ?
    `).get(id) as any;

    if (!report) return res.status(404).json({ error: "Report not found" });

    // Access control
    if (role === 'student' && userId !== report.user_id) {
      return res.status(403).json({ error: "Unauthorized" });
    }

    const items = db.prepare(`
      SELECT * FROM report_card_items WHERE report_card_id = ?
    `).all(id);

    res.json({ ...report, items });
  } catch (error) {
    console.error("Fetch Report Details Error:", error);
    res.status(500).json({ error: "Failed to fetch report details" });
  }
});

export default router;
