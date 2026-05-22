import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  const PORT = Number(process.env.PORT) || 3000;

  // Trust proxy for express-rate-limit to work correctly behind Nginx/Cloud Run
  app.set("trust proxy", 1);

  // Security Middlewares
  app.use(helmet({
    contentSecurityPolicy: false,
  }));
  app.use(express.json({ limit: "10mb" }));
  app.use(express.urlencoded({ extended: true, limit: "10mb" }));
  
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 1000, // Increased for dashboard metrics calls
    standardHeaders: true,
    legacyHeaders: false,
  });
  app.use("/api/", limiter);

  // Database Initialization
  const { initDB } = await import("./src/server/db.ts");
  initDB();

  // Socket.IO logic
  io.on("connection", (socket) => {
    socket.on("join-exam", (examId) => {
      socket.join(`exam-${examId}`);
    });

    socket.on("disconnect", () => {
    });
  });

  // API Routes
  const { default: authRoutes } = await import("./src/server/routes/auth.ts");
  const { default: examRoutes } = await import("./src/server/routes/exams.ts");
  const { default: submissionRoutes } = await import("./src/server/routes/submissions.ts");
  const { default: userRoutes } = await import("./src/server/routes/users.ts");
  const { default: subjectRoutes } = await import("./src/server/routes/subjects.ts");
  const { default: schoolRoutes } = await import("./src/server/routes/schools.ts");
  const { default: aiRoutes } = await import("./src/server/routes/ai.ts");
  const { default: analyticsRoutes } = await import("./src/server/routes/analytics.ts");
  const { default: reportRoutes } = await import("./src/server/routes/reports.ts");
  const { default: classRoutes } = await import("./src/server/routes/classes.ts");
  const { default: homeSlideRoutes } = await import("./src/server/routes/home_slides.ts");
  const { default: settingsRoutes } = await import("./src/server/routes/settings.ts");
  
  app.use("/api/auth", authRoutes);
  app.use("/api/exams", examRoutes);
  app.use("/api/submissions", submissionRoutes);
  app.use("/api/users", userRoutes);
  app.use("/api/subjects", subjectRoutes);
  app.use("/api/schools", schoolRoutes);
  app.use("/api/ai", aiRoutes);
  app.use("/api/analytics", analyticsRoutes);
  app.use("/api/reports", reportRoutes);
  app.use("/api/classes", classRoutes);
  app.use("/api/home-slides", homeSlideRoutes);
  app.use("/api/settings", settingsRoutes);

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", version: "1.2.0" });
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    
    app.get("*", async (req, res, next) => {
      if (req.originalUrl.startsWith("/api")) return next();
      try {
        const template = await fs.readFile(path.join(process.cwd(), "index.html"), "utf-8");
        const transformedHtml = await vite.transformIndexHtml(req.originalUrl, template);
        res.status(200).set({ "Content-Type": "text/html" }).end(transformedHtml);
      } catch (e) {
        vite.ssrFixStacktrace(e as Error);
        next(e);
      }
    });
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath, { index: false }));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server ready on port ${PORT}`);
  });
}

startServer().catch(err => {
  console.error("Critical server failure:", err);
  process.exit(1);
});
