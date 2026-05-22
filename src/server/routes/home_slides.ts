import express from "express";
import { v4 as uuidv4 } from "uuid";
import db from "../db.ts";
import { authenticateToken, authorizeRole } from "../auth.ts";

const router = express.Router();

// Public route to get slides for home page
router.get("/", (req, res) => {
  try {
    const slides = db.prepare("SELECT * FROM home_slides ORDER BY display_order ASC, created_at DESC").all();
    res.json(slides);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch slides" });
  }
});

// Admin-only: Add a new slide
router.post("/", authenticateToken, authorizeRole(["admin", "super_admin"]), (req, res) => {
  const { title, description, image_url, link_url, display_order } = req.body;
  if (!image_url) return res.status(400).json({ error: "Image URL is required" });

  try {
    const id = uuidv4();
    db.prepare(`
      INSERT INTO home_slides (id, title, description, image_url, link_url, display_order) 
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(id, title || null, description || null, image_url, link_url || null, display_order || 0);
    
    res.status(201).json({ id, title, image_url });
  } catch (error) {
    res.status(500).json({ error: "Failed to create slide" });
  }
});

// Admin-only: Delete a slide
router.delete("/:id", authenticateToken, authorizeRole(["admin", "super_admin"]), (req, res) => {
  try {
    db.prepare("DELETE FROM home_slides WHERE id = ?").run(req.params.id);
    res.json({ message: "Slide deleted" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete slide" });
  }
});

export default router;
