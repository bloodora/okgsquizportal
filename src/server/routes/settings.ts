import { Router } from "express";
import { v4 as uuidv4 } from "uuid";
import db from "../db.ts";
import { authenticateToken, authorizeRole } from "../auth.ts";

const router = Router();

// Publicly accessible settings
router.get("/", (req, res) => {
  try {
    const settings = db.prepare("SELECT * FROM site_settings").all();
    const config: Record<string, string> = {};
    settings.forEach((s: any) => {
      config[s.key] = s.value;
    });
    res.json(config);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch settings" });
  }
});

// Update settings (Staff only)
router.patch("/", authenticateToken, authorizeRole(["super_admin", "admin"]), (req, res) => {
  const updates = req.body;
  try {
    const updateStmt = db.prepare("INSERT OR REPLACE INTO site_settings (key, value) VALUES (?, ?)");
    const transaction = db.transaction((items: any) => {
      for (const [key, value] of Object.entries(items)) {
        updateStmt.run(key, value);
      }
    });
    transaction(updates);
    res.json({ message: "Settings updated successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to update settings" });
  }
});

// Home Slides Management
router.get("/slides", (req, res) => {
  try {
    const slides = db.prepare("SELECT * FROM home_slides ORDER BY display_order ASC").all();
    res.json(slides);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch slides" });
  }
});

router.post("/slides", authenticateToken, authorizeRole(["super_admin", "admin"]), (req, res) => {
  const { title, description, image_url, display_order, link_url } = req.body;
  try {
    const id = uuidv4();
    db.prepare(`
      INSERT INTO home_slides (id, title, description, image_url, display_order, link_url)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(id, title, description, image_url, display_order || 0, link_url);
    res.json({ id, message: "Slide added successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to add slide" });
  }
});

router.delete("/slides/:id", authenticateToken, authorizeRole(["super_admin", "admin"]), (req, res) => {
  try {
    db.prepare("DELETE FROM home_slides WHERE id = ?").run(req.params.id);
    res.json({ message: "Slide deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete slide" });
  }
});

export default router;
