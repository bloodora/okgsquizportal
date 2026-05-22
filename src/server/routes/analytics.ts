import express from "express";
import db from "../db.ts";
import { authenticateToken, authorizeRole } from "../auth.ts";

const router = express.Router();

// Get analytics overview
router.get("/overview", authenticateToken, authorizeRole(["super_admin", "admin", "teacher"]), (req, res) => {
  const { school_id } = (req as any).user;
  try {
    let userQuery = "SELECT COUNT(*) as count FROM users WHERE role = 'student'";
    let subQuery = "SELECT AVG(score) as avg, COUNT(*) as count FROM submissions WHERE status = 'submitted'";
    let passRateQuery = `
      SELECT 
        (SUM(CASE WHEN s.score >= e.passing_marks THEN 1 ELSE 0 END) * 100.0 / COUNT(*)) as pass_rate
      FROM submissions s
      JOIN exams e ON s.exam_id = e.id
      JOIN users u ON s.user_id = u.id
      WHERE s.status = 'submitted'
    `;
    const userParams: any[] = [];
    const subParams: any[] = [];
    const prParams: any[] = [];

    if (school_id) {
      userQuery += " AND school_id = ?";
      userParams.push(school_id);
      
      subQuery = `
        SELECT AVG(s.score) as avg, COUNT(s.id) as count 
        FROM submissions s 
        JOIN users u ON s.user_id = u.id 
        WHERE s.status = 'submitted' AND u.school_id = ?
      `;
      subParams.push(school_id);

      passRateQuery += " AND u.school_id = ?";
      prParams.push(school_id);
    }

    const totalStudents = db.prepare(userQuery).get(...userParams) as any;
    const stats = db.prepare(subQuery).get(...subParams) as any;
    const passRateData = db.prepare(passRateQuery).get(...prParams) as any;

    res.json({
      totalStudents: totalStudents.count || 0,
      avgScore: Math.round((stats.avg || 0) * 10) / 10,
      totalQuizzes: stats.count || 0,
      passRate: Math.round(passRateData.pass_rate || 0)
    });
  } catch (error) {
    console.error("Analytics Overview Error:", error);
    res.status(500).json({ error: "Failed to fetch analytics overview" });
  }
});

// Get registration trends
router.get("/trends", authenticateToken, authorizeRole(["super_admin", "admin", "teacher"]), (req, res) => {
  const { school_id } = (req as any).user;
  try {
    let query = `
      SELECT date(created_at) as date, COUNT(*) as count
      FROM users
      WHERE role = 'student'
    `;
    const params: any[] = [];
    if (school_id) {
      query += " AND school_id = ?";
      params.push(school_id);
    }
    query += " GROUP BY date(created_at) ORDER BY date ASC LIMIT 30";
    
    const trends = db.prepare(query).all(...params);
    res.json(trends);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch trends" });
  }
});

// Get performance by subject
router.get("/subjects", authenticateToken, authorizeRole(["super_admin", "admin", "teacher"]), (req, res) => {
  const { school_id } = (req as any).user;
  try {
    let query = `
      SELECT s.name as subject, AVG(sub.score) as averageScore
      FROM subjects s
      JOIN exams e ON s.id = e.subject_id
      JOIN submissions sub ON e.id = sub.exam_id
      JOIN users u ON sub.user_id = u.id
      WHERE sub.status = 'submitted'
    `;
    const params: any[] = [];
    if (school_id) {
      query += " AND u.school_id = ?";
      params.push(school_id);
    }
    query += " GROUP BY s.id ORDER BY averageScore DESC";

    const subjectPerformance = db.prepare(query).all(...params);
    res.json(subjectPerformance);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch subject performance" });
  }
});

// Get leaderboard data
router.get("/leaderboard", authenticateToken, (req, res) => {
  const { school_id } = (req as any).user;
  try {
    let query = `
      SELECT 
        u.id, 
        u.full_name, 
        u.avatar,
        COUNT(s.id) as quizzes_taken,
        SUM(s.score) as total_score,
        AVG((s.score * 100.0) / e.total_marks) as avg_score
      FROM users u
      LEFT JOIN submissions s ON u.id = s.user_id AND s.status = 'submitted'
      LEFT JOIN exams e ON s.exam_id = e.id
      WHERE u.role = 'student'
    `;
    const params: any[] = [];
    if (school_id) {
      query += " AND u.school_id = ?";
      params.push(school_id);
    }
    query += `
      GROUP BY u.id
      HAVING quizzes_taken > 0
      ORDER BY avg_score DESC, total_score DESC
    `;
    
    const leaderboard = db.prepare(query).all(...params);
    res.json(leaderboard);
  } catch (error) {
    console.error("Leaderboard Error:", error);
    res.status(500).json({ error: "Failed to fetch leaderboard" });
  }
});

export default router;
