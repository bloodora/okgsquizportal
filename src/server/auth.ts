import jwt from "jsonwebtoken";
import express from "express";
import db from "./db.ts";

const JWT_SECRET = process.env.JWT_SECRET || "acekg-premium-secret-key-2026";

export function generateToken(payload: any) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "24h" });
}

export function authenticateToken(req: express.Request, res: express.Response, next: express.NextFunction) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) return res.status(401).json({ error: "Unauthorized" });

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) return res.status(401).json({ error: "Invalid or expired token" });
    (req as any).user = user;
    next();
  });
}

export function authorizeRole(roles: string[]) {
  return (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const user = (req as any).user;
    if (!user || !roles.includes(user.role)) {
      return res.status(403).json({ error: "Permission denied" });
    }
    next();
  };
}
