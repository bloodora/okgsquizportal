import express from "express";
import { v4 as uuidv4 } from "uuid";
import db from "../db.ts";
import { authenticateToken, authorizeRole } from "../auth.ts";

const router = express.Router();

router.get("/", authenticateToken, (req, res) => {
  const { role, id: userId } = (req as any).user;
  try {
    let subjects;
    if (role === 'teacher') {
      const teacherData = db.prepare("SELECT assigned_subjects FROM users WHERE id = ?").get(userId) as any;
      const assignedSubjects = teacherData?.assigned_subjects ? JSON.parse(teacherData.assigned_subjects) : [];
      if (assignedSubjects.length > 0) {
        const placeholders = assignedSubjects.map(() => '?').join(',');
        subjects = db.prepare(`SELECT * FROM subjects WHERE id IN (${placeholders}) ORDER BY name ASC`).all(...assignedSubjects);
      } else {
        subjects = [];
      }
    } else {
      subjects = db.prepare("SELECT * FROM subjects ORDER BY name ASC").all();
    }
    res.json(subjects);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch subjects" });
  }
});

router.post("/", authenticateToken, authorizeRole(["admin", "super_admin"]), (req, res) => {
  const { name, class_id } = req.body;
  if (!name) return res.status(400).json({ error: "Name is required" });

  try {
    const id = uuidv4();
    db.prepare("INSERT INTO subjects (id, name, class_id) VALUES (?, ?, ?)").run(id, name, class_id || null);
    res.status(201).json({ id, name });
  } catch (error) {
    res.status(500).json({ error: "Failed to create subject" });
  }
});

router.put("/:id", authenticateToken, authorizeRole(["admin", "super_admin"]), (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: "Name is required" });

  try {
    db.prepare("UPDATE subjects SET name = ? WHERE id = ?").run(name, req.params.id);
    res.json({ message: "Subject updated successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to update subject" });
  }
});

router.delete("/:id", authenticateToken, authorizeRole(["admin", "super_admin"]), (req, res) => {
  const { id } = req.params;
  try {
    const transaction = db.transaction(() => {
      // Find all exams for this subject
      const exams = db.prepare("SELECT id FROM exams WHERE subject_id = ?").all(id) as { id: string }[];
      
      for (const exam of exams) {
        // Cascading delete for each exam
        db.prepare("DELETE FROM answers WHERE submission_id IN (SELECT id FROM submissions WHERE exam_id = ?)").run(exam.id);
        db.prepare("DELETE FROM submissions WHERE exam_id = ?").run(exam.id);
        db.prepare("DELETE FROM options WHERE question_id IN (SELECT id FROM questions WHERE exam_id = ?)").run(exam.id);
        db.prepare("DELETE FROM questions WHERE exam_id = ?").run(exam.id);
        db.prepare("DELETE FROM exams WHERE id = ?").run(exam.id);
      }
      
      // Finally delete the subject
      db.prepare("DELETE FROM subjects WHERE id = ?").run(id);
    });

    transaction();
    res.json({ message: "Subject and all related quizzes deleted successfully" });
  } catch (error) {
    console.error("Delete Subject Error:", error);
    res.status(500).json({ error: "Failed to delete subject" });
  }
});

export default router;
