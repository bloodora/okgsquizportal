import express from "express";
import bcrypt from "bcryptjs";
import { v4 as uuidv4 } from "uuid";
import db from "../db.ts";
import { generateToken, authenticateToken } from "../auth.ts";
import { sendOTPEmail } from "../utils/email.ts";

const router = express.Router();

const validatePassword = (password: string) => {
  const minLength = 8;
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumbers = /\d/.test(password);
  const hasNonalphas = /\W/.test(password);
  
  return password.length >= minLength && hasUpperCase && hasLowerCase && hasNumbers && hasNonalphas;
};

router.post("/login", (req, res) => {
  const { email, password } = req.body;
  
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  try {
    const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email) as any;
    
    if (!user || user.is_active === 0 || !bcrypt.compareSync(password, user.password_hash)) {
      return res.status(401).json({ error: "Invalid email or password" });
    }
    
    // Update last login
    db.prepare("UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = ?").run(user.id);

    const token = generateToken({ id: user.id, role: user.role, email: user.email });
    
    res.json({
      token,
      user: {
        id: user.id,
        name: user.full_name,
        full_name: user.full_name,
        email: user.email,
        role: user.role,
        school_id: user.school_id,
        force_password_change: user.force_password_change === 1,
        profile_completed: user.profile_completed === 1,
        student_id: user.student_id,
        roll_number: user.roll_number,
        registration_number: user.registration_number,
        className: user.class,
        section: user.section,
        class_id: user.class_id,
        section_id: user.section_id,
        group_name: user.group_name,
        shift: user.shift,
        gender: user.gender,
        dob: user.dob,
        blood_group: user.blood_group,
        religion: user.religion,
        nationality: user.nationality,
        parent_name: user.parent_name,
        parent_phone: user.parent_phone,
        address: user.address,
        avatar: user.avatar,
        phone: user.phone,
        assigned_subjects: user.assigned_subjects ? JSON.parse(user.assigned_subjects) : [],
        assigned_classes: user.assigned_classes ? JSON.parse(user.assigned_classes) : []
      }
    });
  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/change-password", authenticateToken, (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const userId = (req as any).user.id;

  if (!currentPassword || !newPassword) {
    return res.status(400).json({ error: "Current and new password are required" });
  }

  if (!validatePassword(newPassword)) {
    return res.status(400).json({ error: "Password must be at least 8 characters long and include uppercase, lowercase, numbers, and symbols." });
  }

  try {
    const user = db.prepare("SELECT * FROM users WHERE id = ?").get(userId) as any;
    if (!bcrypt.compareSync(currentPassword, user.password_hash)) {
      return res.status(400).json({ error: "Incorrect current password" });
    }

    const hashedPassword = bcrypt.hashSync(newPassword, 10);
    db.prepare("UPDATE users SET password_hash = ?, force_password_change = 0 WHERE id = ?").run(hashedPassword, userId);
    
    res.json({ message: "Password updated successfully" });
  } catch (error) {
    console.error("Change Password Error:", error);
    res.status(500).json({ error: "Failed to update password" });
  }
});

router.post("/forgot-password", async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: "Email is required" });

  try {
    const user = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
    if (!user) {
      // Don't reveal if user exists or not for security, but user requested "If the email exists in the system..."
      // So I'll probably return error if doesn't exist as implied by instruction.
      return res.status(404).json({ error: "Email not found" });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString(); // 10 mins

    db.prepare(`
      INSERT OR REPLACE INTO password_resets (email, otp, expires_at)
      VALUES (?, ?, ?)
    `).run(email, otp, expiresAt);

    await sendOTPEmail(email, otp);
    res.json({ message: "OTP sent to your email" });
  } catch (error) {
    console.error("Forgot Password Error:", error);
    res.status(500).json({ error: "Failed to process request" });
  }
});

router.post("/verify-otp", (req, res) => {
  const { email, otp } = req.body;
  if (!email || !otp) return res.status(400).json({ error: "Email and OTP are required" });

  try {
    const record = db.prepare("SELECT * FROM password_resets WHERE email = ? AND otp = ?").get(email, otp) as any;
    if (!record) return res.status(400).json({ error: "Invalid OTP" });

    if (new Date(record.expires_at) < new Date()) {
      return res.status(400).json({ error: "OTP expired" });
    }

    res.json({ message: "OTP verified", token: Buffer.from(`${email}:${otp}`).toString('base64') });
  } catch (error) {
    res.status(500).json({ error: "Failed to verify OTP" });
  }
});

router.post("/reset-password", (req, res) => {
  const { email, otp, newPassword, resetToken } = req.body;
  if (!email || !otp || !newPassword || !resetToken) return res.status(400).json({ error: "All fields are required" });

  const expectedToken = Buffer.from(`${email}:${otp}`).toString('base64');
  if (resetToken !== expectedToken) return res.status(400).json({ error: "Invalid reset token" });

  if (!validatePassword(newPassword)) {
    return res.status(400).json({ error: "Password must be at least 8 characters long and include uppercase, lowercase, numbers, and symbols." });
  }

  try {
    const record = db.prepare("SELECT * FROM password_resets WHERE email = ? AND otp = ?").get(email, otp) as any;
    if (!record || new Date(record.expires_at) < new Date()) {
      return res.status(400).json({ error: "Invalid or expired OTP" });
    }

    const hashedPassword = bcrypt.hashSync(newPassword, 10);
    db.prepare("UPDATE users SET password_hash = ?, force_password_change = 0 WHERE email = ?").run(hashedPassword, email);
    db.prepare("DELETE FROM password_resets WHERE email = ?").run(email);

    res.json({ message: "Password reset successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to reset password" });
  }
});

// Registration removed for security as requested
// Account creation is now handled by authorized users in /api/users
router.get("/me", authenticateToken, (req, res) => {
  const userId = (req as any).user.id;
  try {
    const user = db.prepare(`
      SELECT id, full_name, full_name as name, email, role, school_id, profile_completed,
      student_id, roll_number, registration_number, class, section, class_id, section_id, group_name, shift,
      gender, dob, blood_group, religion, nationality, parent_name, parent_phone, address, avatar, phone 
      FROM users WHERE id = ?
    `).get(userId);
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch user data" });
  }
});

router.post("/update-profile", authenticateToken, (req, res) => {
  const userId = (req as any).user.id;
  const { 
    full_name, phone, avatar,
    student_id, roll_number, registration_number, class: className, section, class_id, section_id, group_name, shift,
    gender, dob, blood_group, religion, nationality, parent_name, parent_phone, address
  } = req.body;
  
  try {
    db.prepare(`
      UPDATE users 
      SET full_name = ?, phone = ?, avatar = ?, profile_completed = 1,
      student_id = ?, roll_number = ?, registration_number = ?, class = ?, section = ?, class_id = ?, section_id = ?, group_name = ?, shift = ?,
      gender = ?, dob = ?, blood_group = ?, religion = ?, nationality = ?, parent_name = ?, parent_phone = ?, address = ?
      WHERE id = ?
    `).run(
      full_name, phone || null, avatar || null,
      student_id || null, roll_number || null, registration_number || null, className || null, section || null, class_id || null, section_id || null, group_name || null, shift || null,
      gender || null, dob || null, blood_group || null, religion || null, nationality || null, parent_name || null, parent_phone || null, address || null,
      userId
    );
    
    res.json({ message: "Profile updated successfully" });
  } catch (error) {
    console.error("Update Profile Error:", error);
    res.status(500).json({ error: "Failed to update profile" });
  }
});

export default router;
