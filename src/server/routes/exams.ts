import express from "express";
import { v4 as uuidv4 } from "uuid";
import db from "../db.ts";
import { authenticateToken, authorizeRole } from "../auth.ts";

const router = express.Router();

// Get all exams for a subject/class (Student/Teacher)
router.get("/", authenticateToken, (req, res) => {
  const { class_id, subject_id } = req.query;
  const user = (req as any).user;
  const params: any[] = [];
  let query = `
    SELECT e.*, s.name as subject_name, c.name as class_name, sec.name as section_name
    FROM exams e 
    LEFT JOIN subjects s ON e.subject_id = s.id 
    LEFT JOIN classes c ON e.target_class_id = c.id
    LEFT JOIN sections sec ON e.target_section_id = sec.id
    WHERE 1=1
  `;
  
  if (user.role === 'student') {
    // Ensure we have current class_id and section_id even if missing from token
    const student = db.prepare("SELECT class_id, section_id FROM users WHERE id = ?").get(user.id) as any;
    const studentClassId = student?.class_id || null;
    const studentSectionId = student?.section_id || null;

    query += " AND e.status = 'published'";
    
    // Class-based access control for students - allow quizzes for their class OR all classes (NULL)
    if (studentClassId) {
      query += " AND (e.target_class_id IS NULL OR e.target_class_id = ?)";
      params.push(studentClassId);
    } else {
      // If student has no class, let them see all published quizzes that are NOT restricted to a specific class
      query += " AND e.target_class_id IS NULL";
    }
    
    // Section-based filtering should be inclusive - allow if no section is targeted OR if it matches
    if (studentSectionId) {
       query += " AND (e.target_section_id IS NULL OR e.target_section_id = ?)";
       params.push(studentSectionId);
    } else {
       // If student has no section, they see quizzes for their class that aren't section-restricted
       query += " AND e.target_section_id IS NULL";
    }
  } else if (user.role === 'teacher') {
    const teacherData = db.prepare("SELECT assigned_classes FROM users WHERE id = ?").get(user.id) as any;
    const assignedClasses = teacherData?.assigned_classes ? JSON.parse(teacherData.assigned_classes) : [];
    
    if (assignedClasses.length > 0) {
      const placeholders = assignedClasses.map(() => '?').join(',');
      query += ` AND (e.teacher_id = ? OR (e.target_class_id IN (${placeholders})))`;
      params.push(user.id, ...assignedClasses);
    } else {
      query += " AND e.teacher_id = ?";
      params.push(user.id);
    }
  }
  // super_admin and admin see all
  
  if (class_id && user.role !== 'student') { // If student, we already filtered by their class
    query += " AND (e.target_class_id = ? OR e.subject_id IN (SELECT id FROM subjects WHERE class_id = ?))";
    params.push(class_id, class_id);
  }
  
  if (subject_id) {
    query += " AND e.subject_id = ?";
    params.push(subject_id);
  }

  try {
    const exams = db.prepare(query).all(...params);
    res.json(exams);
  } catch (error) {
    console.error("Fetch Exams Error:", error);
    res.status(500).json({ error: "Failed to fetch exams" });
  }
});

// Create exam (Teacher/Admin/SuperAdmin)
router.post("/", authenticateToken, authorizeRole(["teacher", "admin", "super_admin"]), (req, res) => {
  const { title, description, subject_id, target_class_id, target_section_id, start_time, end_time, duration, total_marks, passing_marks, negative_marking, random_questions, questions_to_attempt, questions } = req.body;
  const teacher_id = (req as any).user.id;
  const exam_id = uuidv4();

  if (!title || !subject_id || !duration || !passing_marks) {
    return res.status(400).json({ error: "Missing required fields: title, subject_id, duration, and passing_marks are required." });
  }

  const transaction = db.transaction(() => {
    // 1. Insert Exam
    db.prepare(`
      INSERT INTO exams (id, title, description, subject_id, teacher_id, target_class_id, target_section_id, start_time, end_time, duration, total_marks, passing_marks, negative_marking, random_questions, questions_to_attempt, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      exam_id, 
      title, 
      description, 
      subject_id, 
      teacher_id, 
      target_class_id || null,
      target_section_id || null,
      start_time, 
      end_time, 
      duration, 
      total_marks, 
      passing_marks, 
      negative_marking || 0, 
      random_questions || 1,
      questions_to_attempt || (questions ? questions.length : null),
      req.body.status || 'published'
    );

    // 2. Insert Questions & Options if provided
    if (questions && Array.isArray(questions)) {
      for (const q of questions) {
        const question_id = uuidv4();
        db.prepare(`
          INSERT INTO questions (id, exam_id, question_text, question_type, points, explanation)
          VALUES (?, ?, ?, ?, ?, ?)
        `).run(question_id, exam_id, q.text, q.type || 'mcq', q.points || 1, q.explanation || "");

        if (q.options && Array.isArray(q.options)) {
          for (const opt of q.options) {
            db.prepare(`
              INSERT INTO options (id, question_id, option_text, is_correct)
              VALUES (?, ?, ?, ?)
            `).run(uuidv4(), question_id, opt.text, opt.is_correct ? 1 : 0);
          }
        }
      }
    }
    return exam_id;
  });

  try {
    const id = transaction();
    res.status(201).json({ id, title, message: "Exam created successfully with questions" });
  } catch (error) {
    console.error("Create Exam Error:", error);
    res.status(500).json({ error: "Failed to create exam" });
  }
});

// Update GET /:id to ensure it returns correct data for the taker
router.get("/:id", authenticateToken, (req, res) => {
  const { id } = req.params;
  try {
    const exam = db.prepare(`
      SELECT e.*, s.name as subject_name, c.name as class_name, sec.name as section_name
      FROM exams e 
      LEFT JOIN subjects s ON e.subject_id = s.id 
      LEFT JOIN classes c ON e.target_class_id = c.id
      LEFT JOIN sections sec ON e.target_section_id = sec.id
      WHERE e.id = ?
    `).get(id) as any;
    
    if (!exam) return res.status(404).json({ error: "Exam not found" });

    // Enforce schedule and status for students
    if ((req as any).user.role === 'student') {
      const studentId = (req as any).user.id;
      const student = db.prepare("SELECT class_id, section_id FROM users WHERE id = ?").get(studentId) as any;
      
      if (!student) return res.status(403).json({ error: "Student profile not found" });

      // 1. Validate Class Match (Allow if target_class_id is NULL, which means 'All Classes')
      if (exam.target_class_id && exam.target_class_id !== student.class_id) {
        return res.status(403).json({ error: "This exam is not assigned to your class." });
      }

      // 2. Validate Section Match (if target section is set)
      if (exam.target_section_id && exam.target_section_id !== student.section_id) {
        return res.status(403).json({ error: "This exam is not assigned to your section." });
      }

      if (exam.status !== 'published') {
        return res.status(403).json({ error: "Exam is not published" });
      }

      const userId = (req as any).user.id;
      
      // Check for existing submission
      let submission = db.prepare("SELECT * FROM submissions WHERE user_id = ? AND exam_id = ?").get(userId, id) as any;
      
      if (submission && submission.status === 'submitted') {
        return res.status(403).json({ error: "Exam already attempted", code: "ALREADY_ATTEMPTED" });
      }

      if (submission && submission.status === 'cancelled') {
        return res.status(403).json({ error: "Exam cancelled due to policy violation", code: "EXAM_CANCELLED" });
      }

      const now = new Date();
      if (exam.start_time && new Date(exam.start_time) > now) {
        return res.status(403).json({ error: `Exam hasn't started yet. Starts at ${new Date(exam.start_time).toLocaleString()}` });
      }
      if (exam.end_time && new Date(exam.end_time) < now) {
        return res.status(403).json({ error: "Exam has ended" });
      }

      // 1. If NO submission exists, create one with randomized set
      if (!submission) {
        const pool = db.prepare("SELECT id FROM questions WHERE exam_id = ?").all(id) as any[];
        
        // Shuffle pool
        const shuffledPool = pool.sort(() => Math.random() - 0.5);
        
        // Take subset if specified
        const toAttempt = exam.questions_to_attempt || shuffledPool.length;
        const selectedQuestions = shuffledPool.slice(0, toAttempt).map(q => q.id);
        
        // For each selected question, shuffle its options
        const optionMapping: Record<string, string[]> = {};
        for (const qId of selectedQuestions) {
          const opts = db.prepare("SELECT id FROM options WHERE question_id = ?").all(qId) as any[];
          optionMapping[qId] = opts.map(o => o.id).sort(() => Math.random() - 0.5);
        }

        const subId = uuidv4();
        db.prepare(`
          INSERT INTO submissions (id, user_id, exam_id, status, question_order, option_order, started_at)
          VALUES (?, ?, ?, 'ongoing', ?, ?, CURRENT_TIMESTAMP)
        `).run(subId, userId, id, JSON.stringify(selectedQuestions), JSON.stringify(optionMapping));
        
        submission = { id: subId, question_order: JSON.stringify(selectedQuestions), option_order: JSON.stringify(optionMapping) };
      }

      // 2. Fetch questions based on the LOCKED order in submission
      const questionOrder = JSON.parse(submission.question_order);
      const optionOrder = JSON.parse(submission.option_order);

      const placeholders = questionOrder.map(() => '?').join(',');
      let questions = db.prepare(`SELECT * FROM questions WHERE id IN (${placeholders})`).all(...questionOrder) as any[];

      // Sort questions based on the locked order
      questions.sort((a, b) => questionOrder.indexOf(a.id) - questionOrder.indexOf(b.id));

      if (questions.length > 0) {
        const questionIds = questions.map(q => q.id);
        const optPlaceholders = questionIds.map(() => '?').join(',');
        const allOptionsPool = db.prepare(`SELECT * FROM options WHERE question_id IN (${optPlaceholders})`).all(...questionIds) as any[];
        
        for (const q of questions) {
          const lockedOpts = optionOrder[q.id];
          const qOpts = allOptionsPool.filter(o => o.question_id === q.id);
          
          if (lockedOpts) {
            // Sort options based on locked order
            qOpts.sort((a: any, b: any) => lockedOpts.indexOf(a.id) - lockedOpts.indexOf(b.id));
          }
          
          q.options = qOpts.map(o => ({
            id: o.id,
            option_text: o.option_text
          }));
        }
      }

      return res.json({ ...exam, questions, submission_id: submission.id });
    }

    // Default path for teachers/admins (no randomization needed or different view)
    const questions = db.prepare("SELECT * FROM questions WHERE exam_id = ?").all(id) as any[];
    
    if (questions.length > 0) {
      const questionIds = questions.map(q => q.id);
      const placeholders = questionIds.map(() => '?').join(',');
      const allOptions = db.prepare(`SELECT * FROM options WHERE question_id IN (${placeholders})`).all(...questionIds) as any[];
      
      for (const q of questions) {
        q.options = allOptions
          .filter(o => o.question_id === q.id)
          .map(o => ({
            id: o.id,
            option_text: o.option_text,
            is_correct: o.is_correct // Include this but handle in taker (usually masked for students, but needed for review)
          }));
      }
    }

    res.json({ ...exam, questions });
  } catch (error) {
    console.error("Fetch Exam Details Error:", error);
    res.status(500).json({ error: "Failed to fetch exam details" });
  }
});

// Update exam status
router.patch("/:id/status", authenticateToken, authorizeRole(["teacher", "admin", "super_admin"]), (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  try {
    const result = db.prepare("UPDATE exams SET status = ? WHERE id = ?").run(status, id);
    if (result.changes === 0) return res.status(404).json({ error: "Exam not found" });
    res.json({ message: "Status updated successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to update status" });
  }
});

// Delete exam with cascading
router.delete("/:id", authenticateToken, authorizeRole(["teacher", "admin", "super_admin"]), (req, res) => {
  const { id } = req.params;
  const user = (req as any).user;

  try {
    // Check ownership for teachers
    if (user.role === 'teacher') {
      const exam = db.prepare("SELECT teacher_id FROM exams WHERE id = ?").get(id) as any;
      if (!exam) return res.status(404).json({ error: "Exam not found" });
      if (exam.teacher_id !== user.id) return res.status(403).json({ error: "You don't have permission to delete this exam" });
    }

    const transaction = db.transaction(() => {
      // Delete answers
      db.prepare("DELETE FROM answers WHERE submission_id IN (SELECT id FROM submissions WHERE exam_id = ?)").run(id);
      // Delete submissions
      db.prepare("DELETE FROM submissions WHERE exam_id = ?").run(id);
      // Delete options
      db.prepare("DELETE FROM options WHERE question_id IN (SELECT id FROM questions WHERE exam_id = ?)").run(id);
      // Delete questions
      db.prepare("DELETE FROM questions WHERE exam_id = ?").run(id);
      // Finally delete the exam
      db.prepare("DELETE FROM exams WHERE id = ?").run(id);
    });

    transaction();
    res.json({ message: "Exam and all related data deleted successfully" });
  } catch (error) {
    console.error("Delete Exam Error:", error);
    res.status(500).json({ error: "Failed to delete exam" });
  }
});

export default router;
