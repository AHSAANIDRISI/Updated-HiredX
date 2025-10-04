import dotenv from "dotenv";
import path from "path";

// Load environment variables from root .env
dotenv.config({ path: path.join(process.cwd(), '.env') });
import express from "express";
import cors from "cors";
import { handleDemo } from "./routes/demo";
import { handleAI } from "./routes/ai";

import { generateNextQuestion, evaluateResponse, generateInterviewSummary } from "./routes/interview";
import { saveSession, loadSession, listSessions, deleteSession, updateSessionStatus } from "./routes/sessions";
import youtubeRouter from "./routes/youtube";

export function createServer() {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Example API routes
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  app.get("/api/demo", handleDemo);
  app.post("/api/ai", handleAI);
  
  // Interview routes
  app.post("/api/interview/next-question", generateNextQuestion);
  app.post("/api/interview/evaluate", evaluateResponse);
  app.post("/api/interview/summary", generateInterviewSummary);
  
  // Session management routes
  app.post("/api/sessions", saveSession);
  app.get("/api/sessions/:sessionId", loadSession);
  app.get("/api/sessions", listSessions);
  app.delete("/api/sessions/:sessionId", deleteSession);
  app.patch("/api/sessions/:sessionId/status", updateSessionStatus);
  

  
  // YouTube API routes
  app.use("/api/youtube", youtubeRouter);

  return app;
}
