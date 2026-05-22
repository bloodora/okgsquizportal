import express from "express";
import { v4 as uuidv4 } from "uuid";
import db from "../db.ts";
import { authenticateToken, authorizeRole } from "../auth.ts";

const router = express.Router();

// Get all classes
router.get("/", authenticateToken, (req, res) => {
  const { role, id: userId } = (req as any).user;
  try {
    let classes;
    if (role === 'teacher') {
      const teacherData = db.prepare("SELECT assigned_classes FROM users WHERE id = ?").get(userId) as any;
      const assignedClasses = teacherData?.assigned_classes ? JSON.parse(teacherData.assigned_classes) : [];
      if (assignedClasses.length > 0) {
        const placeholders = assignedClasses.map(() => '?').join(',');
        classes = db.prepare(`SELECT * FROM classes WHERE id IN (${placeholders}) ORDER BY name ASC`).all(...assignedClasses);
      } else {
        classes = [];
      }
    } else {
      classes = db.prepare("SELECT * FROM classes ORDER BY name ASC").all();
    }
    res.json(classes);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch classes" });
  }
});

// Get sections for a class
router.get("/:classId/sections", authenticateToken, (req, res) => {
  const { classId } = req.params;
  try {
    const sections = db.prepare("SELECT * FROM sections WHERE class_id = ? ORDER BY name ASC").all(classId);
    res.json(sections);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch sections" });
  }
});

// Create class (Admin only)
router.post("/", authenticateToken, authorizeRole(["admin", "super_admin"]), (req, res) => {
  const { name, school_id } = req.body;
  if (!name) return res.status(400).json({ error: "Name is required" });

  try {
    const id = uuidv4();
    db.prepare("INSERT INTO classes (id, name, school_id) VALUES (?, ?, ?)").run(id, name, school_id || null);
    res.status(201).json({ id, name });
  } catch (error) {
    res.status(500).json({ error: "Failed to create class" });
  }
});

// Create section (Admin only)
router.post("/sections", authenticateToken, authorizeRole(["admin", "super_admin"]), (req, res) => {
  const { name, class_id } = req.body;
  if (!name || !class_id) return res.status(400).json({ error: "Name and class_id are required" });

  try {
    const id = uuidv4();
    db.prepare("INSERT INTO sections (id, name, class_id) VALUES (?, ?, ?)").run(id, name, class_id || null);
    res.status(201).json({ id, name });
  } catch (error) {
    res.status(500).json({ error: "Failed to create section" });
  }
});

export default router;
