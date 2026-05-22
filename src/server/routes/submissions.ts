import express from "express";
import { v4 as uuidv4 } from "uuid";
import db from "../db.ts";
import { authenticateToken } from "../auth.ts";

const router = express.Router();

router.post("/:examId/submit", authenticateToken, (req, res) => {
  const { examId } = req.params;
  const { answers } = req.body; // { questionId: optionId }
  const userId = (req as any).user.id;

  try {
    const exam = db.prepare("SELECT * FROM exams WHERE id = ?").get(examId) as any;
    if (!exam) return res.status(404).json({ error: "Exam not found" });

    // Check if player already submitted
    const submission = db.prepare("SELECT * FROM submissions WHERE user_id = ? AND exam_id = ?").get(userId, examId) as any;
    
    if (submission && submission.status === 'submitted') {
      return res.status(400).json({ error: "Exam already submitted" });
    }

    if (submission && submission.status === 'cancelled') {
        return res.status(403).json({ error: "Exam was cancelled due to violation" });
    }

    if (!submission || !submission.question_order) {
        return res.status(400).json({ error: "No active session found" });
    }

    const questionIds = JSON.parse(submission.question_order);
    const placeholders = questionIds.map(() => '?').join(',');
    const questions = db.prepare(`SELECT id, points FROM questions WHERE id IN (${placeholders})`).all(...questionIds) as any[];
    
    // Pre-fetch correct options for these specific questions
    let correctOptions: any[] = [];
    if (questionIds.length > 0) {
      correctOptions = db.prepare(`SELECT id, question_id FROM options WHERE question_id IN (${placeholders}) AND is_correct = 1`).all(...questionIds);
    }

    let score = 0;

    const transaction = db.transaction(() => {
      db.prepare(`
        UPDATE submissions 
        SET status = 'submitted', submitted_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(submission.id);

      for (const question of questions) {
        const correctOption = correctOptions.find(o => o.question_id === question.id);
        const selectedOptionId = answers[question.id];
        
        if (selectedOptionId) {
          db.prepare(`
            INSERT INTO answers (submission_id, question_id, selected_option_id)
            VALUES (?, ?, ?)
          `).run(submission.id, question.id, selectedOptionId);

          if (correctOption && selectedOptionId === correctOption.id) {
            score += question.points;
          } else {
            score -= (exam.negative_marking || 0);
          }
        }
      }

      db.prepare("UPDATE submissions SET score = ? WHERE id = ?").run(Math.max(0, score), submission.id);
    });

    transaction();
    res.json({ message: "Exam submitted successfully", score: Math.max(0, score) });
  } catch (error) {
    console.error("Submission Error:", error);
    res.status(500).json({ error: "Failed to submit exam" });
  }
});

router.post("/:examId/cancel", authenticateToken, (req, res) => {
  const { examId } = req.params;
  const userId = (req as any).user.id;

  try {
    const result = db.prepare(`
      UPDATE submissions 
      SET status = 'cancelled', submitted_at = CURRENT_TIMESTAMP 
      WHERE user_id = ? AND exam_id = ? AND status = 'ongoing'
    `).run(userId, examId);

    if (result.changes === 0) {
      return res.status(404).json({ error: "Active exam session not found" });
    }

    res.json({ message: "Exam cancelled successfully" });
  } catch (error) {
    console.error("Cancel Exam Error:", error);
    res.status(500).json({ error: "Failed to cancel exam" });
  }
});

router.get("/student/:userId", authenticateToken, (req, res) => {
    const { userId } = req.params;
    try {
        const results = db.prepare(`
            SELECT s.*, e.title as exam_title, e.total_marks, sub.name as subject_name
            FROM submissions s
            JOIN exams e ON s.exam_id = e.id
            JOIN subjects sub ON e.subject_id = sub.id
            WHERE s.user_id = ? AND s.status = 'submitted'
        `).all(userId);
        res.json(results);
    } catch (err) {
        console.error("Error fetching student submissions:", err);
        res.status(500).json({ error: "Failed to fetch student submissions" });
    }
});

// Get user performance / results
router.get("/my-results", authenticateToken, (req, res) => {
  const userId = (req as any).user.id;
  try {
    const results = db.prepare(`
      SELECT s.*, e.title as exam_title, e.total_marks 
      FROM submissions s 
      JOIN exams e ON s.exam_id = e.id 
      WHERE s.user_id = ? 
      ORDER BY s.submitted_at DESC
    `).all(userId);
    res.json(results);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch results" });
  }
});

router.get("/recent-activity", authenticateToken, (req, res) => {
  const { role, id, school_id } = (req as any).user;
  try {
    let query = `
      SELECT s.*, e.title as exam_title, e.total_marks, e.passing_marks, u.full_name as user_name, u.avatar, sub.name as subject_name
      FROM submissions s 
      JOIN exams e ON s.exam_id = e.id 
      JOIN users u ON s.user_id = u.id
      LEFT JOIN subjects sub ON e.subject_id = sub.id
    `;
    const params: any[] = [];
    const conditions: string[] = [];

    if (role === 'teacher') {
      // Teachers see exams they created OR exams in their school
      if (school_id) {
        conditions.push("(e.teacher_id = ? OR u.school_id = ?)");
        params.push(id, school_id);
      } else {
        conditions.push("e.teacher_id = ?");
        params.push(id);
      }
    } else if (role === 'admin') {
      // Admins see everything in their school (if restricted) or everything
      if (school_id) {
        conditions.push("(u.school_id = ? OR u.school_id IS NULL)");
        params.push(school_id);
      }
    } else if (role === 'student') {
      conditions.push("s.user_id = ?");
      params.push(id);
    }
    // super_admin sees all

    if (conditions.length > 0) {
      query += " WHERE " + conditions.join(" AND ");
    }

    query += " ORDER BY s.submitted_at DESC LIMIT 50";
    
    const results = db.prepare(query).all(...params);
    res.json(results);
  } catch (error) {
    console.error("Fetch Recent Activity Error:", error);
    res.status(500).json({ error: "Failed to fetch recent activity" });
  }
});

router.get("/:examId/result", authenticateToken, (req, res) => {
  const { examId } = req.params;
  const userId = (req as any).user.id;
  
  try {
    const submission = db.prepare(`
      SELECT * FROM submissions WHERE exam_id = ? AND user_id = ? AND status = 'submitted'
      ORDER BY submitted_at DESC LIMIT 1
    `).get(examId, userId) as any;

    if (!submission) return res.status(404).json({ error: "No submission found" });
    
    const questionIds = submission.question_order ? JSON.parse(submission.question_order) : [];
    const placeholders = questionIds.map(() => '?').join(',');

    const questions = questionIds.length > 0 
      ? db.prepare(`
          SELECT q.id, q.question_text, q.explanation, q.points, a.selected_option_id
          FROM questions q
          LEFT JOIN answers a ON q.id = a.question_id AND a.submission_id = ?
          WHERE q.id IN (${placeholders})
        `).all(submission.id, ...questionIds) as any[]
      : [];

    // Sort by locked question order
    if (questionIds.length > 0) {
      questions.sort((a, b) => questionIds.indexOf(a.id) - questionIds.indexOf(b.id));
    }

    const options = questionIds.length > 0 
      ? db.prepare(`
          SELECT id, question_id, option_text, is_correct
          FROM options
          WHERE question_id IN (${placeholders})
        `).all(...questionIds) as any[]
      : [];

    const optionOrder = submission.option_order ? JSON.parse(submission.option_order) : {};

    const result = {
      ...submission,
      questions: questions.map(q => {
        const qOptions = options.filter(o => o.question_id === q.id);
        const lockedOpts = optionOrder[q.id];
        if (lockedOpts) {
          qOptions.sort((a, b) => lockedOpts.indexOf(a.id) - lockedOpts.indexOf(b.id));
        }
        return {
          ...q,
          options: qOptions
        };
      })
    };

    res.json(result);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch submission result" });
  }
});

export default router;
