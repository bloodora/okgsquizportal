import express from "express";
import { v4 as uuidv4 } from "uuid";
import bcrypt from "bcryptjs";
import db from "../db.ts";
import { authenticateToken } from "../auth.ts";

const router = express.Router();

// Middleware to check role hierarchy
const authorizeUserManagement = (req: any, res: any, next: any) => {
  const { role } = req.user;
  if (['super_admin', 'admin', 'teacher'].includes(role)) {
    next();
  } else {
    res.status(403).json({ error: "Access denied" });
  }
};

// Helper for audit logs
const logAction = (userId: string, action: string, details: string) => {
  db.prepare("INSERT INTO audit_logs (id, user_id, action, details) VALUES (?, ?, ?, ?)")
    .run(uuidv4(), userId, action, details);
};

router.get("/", authenticateToken, authorizeUserManagement, (req, res) => {
  const { role: requesterRole, school_id: requesterSchoolId, id: requesterId } = (req as any).user;
  let query = "SELECT * FROM users";
  const params: any[] = [];
  let usersList;

  try {
    if (requesterRole === 'super_admin') {
      // Super admin sees absolutely everyone
      usersList = db.prepare(query).all();
    } else if (requesterRole === 'admin') {
      // Admin sees everyone in their school (if restricted) or everyone
      if (requesterSchoolId) {
        query += " WHERE school_id = ? OR school_id IS NULL";
        params.push(requesterSchoolId);
      }
      usersList = db.prepare(query).all(...params);
    } else if (requesterRole === 'teacher') {
      // Teachers see students in their assigned classes
      const teacherData = db.prepare("SELECT assigned_classes FROM users WHERE id = ?").get(requesterId) as any;
      const assignedClasses = teacherData?.assigned_classes ? JSON.parse(teacherData.assigned_classes) : [];
      
      query += " WHERE role = 'student'";
      
      if (assignedClasses.length > 0) {
        const placeholders = assignedClasses.map(() => '?').join(',');
        query += ` AND class_id IN (${placeholders})`;
        params.push(...assignedClasses);
      } else {
        // If no classes assigned, they see no students by default or maybe all if unrestricted? 
        // User says "They should not have access to any other classes."
        // So no assigned classes = no access.
        query += " AND 1=0"; 
      }

      if (requesterSchoolId) {
        query += " AND (school_id = ? OR school_id IS NULL)";
        params.push(requesterSchoolId);
      }
      usersList = db.prepare(query).all(...params);
    } else {
      usersList = [];
    }
    res.json(usersList);
  } catch (error) {
    console.error("Fetch Users Error:", error);
    res.status(500).json({ error: "Failed to fetch users" });
  }
});

router.post("/", authenticateToken, authorizeUserManagement, (req, res) => {
  const { 
    full_name, email, password, role: newUserRole, phone,
    student_id, roll_number, registration_number, class: className, section, class_id, section_id, group_name, shift,
    gender, dob, blood_group, religion, nationality, parent_name, parent_phone, address
  } = req.body;
  const { id: requesterId, role: requesterRole } = (req as any).user;

  // Validation: Hierarchy check
  if (requesterRole === 'admin' && newUserRole === 'super_admin') {
    return res.status(403).json({ error: "Admins cannot create Super Admins" });
  }
  if (requesterRole === 'teacher' && (newUserRole === 'admin' || newUserRole === 'super_admin' || newUserRole === 'teacher')) {
    return res.status(403).json({ error: "Teachers can only create students" });
  }

  try {
    const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
    if (existing) return res.status(400).json({ error: "Email already exists" });

    const id = uuidv4();
    const hashedPassword = bcrypt.hashSync(password || "123456", 10);
    
    db.prepare(`
      INSERT INTO users (
        id, full_name, email, password_hash, role, phone, avatar, created_by,
        student_id, roll_number, registration_number, class, section, class_id, section_id, group_name, shift,
        gender, dob, blood_group, religion, nationality, parent_name, parent_phone, address,
        assigned_classes, assigned_subjects
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id, full_name, email, hashedPassword, newUserRole, phone || null, req.body.avatar || null, requesterId,
      student_id || null, roll_number || null, registration_number || null, className || null, section || null, class_id || null, section_id || null, group_name || null, shift || null,
      gender || null, dob || null, blood_group || null, religion || null, nationality || "Bangladeshi", parent_name || null, parent_phone || null, address || null,
      JSON.stringify(req.body.assigned_classes || []), JSON.stringify(req.body.assigned_subjects || [])
    );

    logAction(requesterId, "CREATE_USER", `Created ${newUserRole}: ${email}`);
    res.status(201).json({ message: "User created successfully", id });
  } catch (error) {
    console.error("Create User Error:", error);
    res.status(500).json({ error: "Failed to create user" });
  }
});

router.patch("/:id", authenticateToken, authorizeUserManagement, (req, res) => {
  const { id } = req.params;
  const updates = req.body;
  const { id: requesterId, role: requesterRole } = (req as any).user;

  try {
    const target = db.prepare("SELECT role FROM users WHERE id = ?").get(id) as any;
    if (!target) return res.status(404).json({ error: "User not found" });

    // Validate permission to edit
    if (requesterRole === 'admin' && target.role === 'super_admin') {
      return res.status(403).json({ error: "Insufficient permissions to edit a Super Admin" });
    }
    if (requesterRole === 'teacher' && target.role !== 'student') {
      return res.status(403).json({ error: "Teachers can only edit students" });
    }

    const allowedFields = [
      'full_name', 'email', 'role', 'phone', 'avatar', 'is_active',
      'student_id', 'roll_number', 'registration_number', 'class', 'section', 'class_id', 'section_id', 'group_name', 'shift',
      'gender', 'dob', 'blood_group', 'religion', 'nationality', 'parent_name', 'parent_phone', 'address',
      'assigned_classes', 'assigned_subjects'
    ];
    
    const fields = Object.keys(updates).filter(k => allowedFields.includes(k));
    const finalUpdates: any = { ...updates };

    // Sanitize foreign keys: empty strings should be null
    if (finalUpdates.class_id === "") finalUpdates.class_id = null;
    if (finalUpdates.section_id === "") finalUpdates.section_id = null;
    if (finalUpdates.school_id === "") finalUpdates.school_id = null;

    // Robust JSON handling for teacher assignments
    if (updates.assigned_classes !== undefined) {
      finalUpdates.assigned_classes = Array.isArray(updates.assigned_classes) 
        ? JSON.stringify(updates.assigned_classes) 
        : updates.assigned_classes;
    }
    if (updates.assigned_subjects !== undefined) {
      finalUpdates.assigned_subjects = Array.isArray(updates.assigned_subjects)
        ? JSON.stringify(updates.assigned_subjects)
        : updates.assigned_subjects;
    }

    // Secure password update
    if (updates.password && updates.password.trim() !== "") {
      finalUpdates.password_hash = bcrypt.hashSync(updates.password, 10);
      if (!fields.includes('password_hash')) {
        fields.push('password_hash');
      }
    }

    const setClause = fields.map(f => `${f} = ?`).join(', ');
    const values = fields.map(f => finalUpdates[f]);
    
    if (fields.length > 0) {
      const result = db.prepare(`UPDATE users SET ${setClause}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`).run(...values, id);
      if (result.changes === 0) {
        return res.status(500).json({ error: "No changes made to user" });
      }
      logAction(requesterId, "UPDATE_USER", `Updated user ${id}: ${fields.join(', ')}`);
    }

    res.json({ message: "User updated successfully" });
  } catch (error: any) {
    console.error("Update User Error:", error);
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(400).json({ error: "Email or Identity already exists in the system" });
    }
    res.status(500).json({ error: error.message || "Failed to update user" });
  }
});

router.delete("/:id", authenticateToken, authorizeUserManagement, (req, res) => {
  const { id } = req.params;
  const { id: requesterId, role: requesterRole } = (req as any).user;

  try {
    const target = db.prepare("SELECT role FROM users WHERE id = ?").get(id) as any;
    if (!target) return res.status(404).json({ error: "User not found" });

    if (requesterRole === 'admin' && target.role === 'super_admin') {
      return res.status(403).json({ error: "Insufficient permissions" });
    }
    if (requesterRole === 'teacher' && target.role !== 'student') {
      return res.status(403).json({ error: "Insufficient permissions" });
    }

    db.prepare("DELETE FROM users WHERE id = ?").run(id);
    logAction(requesterId, "DELETE_USER", `Deleted user: ${id}`);
    res.json({ message: "User deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete user" });
  }
});

export default router;
