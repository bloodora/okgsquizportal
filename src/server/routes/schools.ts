import express from "express";
import { v4 as uuidv4 } from "uuid";
import db from "../db.ts";
import { authenticateToken, authorizeRole } from "../auth.ts";

const router = express.Router();

router.get("/", authenticateToken, authorizeRole(["super_admin"]), (req, res) => {
  try {
    const schools = db.prepare("SELECT * FROM schools ORDER BY name ASC").all();
    res.json(schools);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch schools" });
  }
});

router.post("/", authenticateToken, authorizeRole(["super_admin"]), (req, res) => {
  const { name, address } = req.body;
  if (!name) return res.status(400).json({ error: "Name is required" });

  try {
    const id = uuidv4();
    db.prepare("INSERT INTO schools (id, name, address) VALUES (?, ?, ?)").run(id, name, address || null);
    res.status(201).json({ id, name });
  } catch (error) {
    res.status(500).json({ error: "Failed to create school" });
  }
});

export default router;
