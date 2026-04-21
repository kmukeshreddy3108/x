import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import mongoose from "mongoose";
import dotenv from "dotenv";
import "./src/models/schemas.ts";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // MongoDB Connection
  const MONGODB_URI = process.env.MONGODB_URI;
  if (MONGODB_URI) {
    mongoose.connect(MONGODB_URI)
      .then(() => console.log("Connected to MongoDB"))
      .catch((err) => console.error("MongoDB connection error:", err));
  } else {
    console.warn("MONGODB_URI not found in environment variables. Database features will be limited.");
  }

  app.use(express.json({ limit: '10mb' }));

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // Resume Endpoints
  app.post("/api/resume/save", async (req, res) => {
    const { uid, resumeData } = req.body;
    try {
      const user = await mongoose.model("User").findOneAndUpdate(
        { uid },
        { resumeData, skills: resumeData.skills },
        { upsert: true, new: true }
      );
      res.json(user);
    } catch (err) {
      res.status(500).json({ error: "Failed to save resume" });
    }
  });

  // Job Endpoints
  app.get("/api/jobs", async (req, res) => {
    try {
      const jobs = await mongoose.model("Job").find({ status: "active" });
      res.json(jobs);
    } catch (err) {
      res.status(500).json({ error: "Failed to fetch jobs" });
    }
  });

  app.post("/api/jobs", async (req, res) => {
    const jobData = req.body;
    try {
      const job = await mongoose.model("Job").create(jobData);
      res.json(job);
    } catch (err) {
      res.status(500).json({ error: "Failed to post job" });
    }
  });

  app.post("/api/applications", async (req, res) => {
    const appData = req.body;
    try {
      const application = await mongoose.model("Application").create(appData);
      res.json(application);
    } catch (err) {
      res.status(500).json({ error: "Failed to submit application" });
    }
  });

  app.get("/api/applications/:jobId", async (req, res) => {
    try {
      const applications = await mongoose.model("Application")
        .find({ jobId: req.params.jobId })
        .sort({ matchScore: -1 });
      res.json(applications);
    } catch (err) {
      res.status(500).json({ error: "Failed to fetch applications" });
    }
  });

  // Vite integration
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running at http://localhost:${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  });
}

startServer().catch((err) => {
  console.error("Server failed to start:", err);
});
