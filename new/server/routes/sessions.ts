import type { Request, Response } from "express";
import { writeFileSync, readFileSync, existsSync, mkdirSync, readdirSync, unlinkSync } from "fs";
import { join } from "path";

interface InterviewSession {
  id: string;
  name: string;
  jobDescription: string;
  resumeHighlights: string;
  conversations: Array<{
    q: string;
    a: string;
    eval: any;
  }>;
  currentQuestion: string;
  qaIndex: number;
  maxQuestions: number;
  startTime: string;
  endTime?: string;
  status: 'active' | 'completed' | 'paused';
  eyeContactScore: number;
}

const SESSIONS_DIR = join(process.cwd(), 'data', 'sessions');

// Ensure sessions directory exists
if (!existsSync(SESSIONS_DIR)) {
  mkdirSync(SESSIONS_DIR, { recursive: true });
}

// Save interview session
export async function saveSession(req: Request, res: Response) {
  try {
    const session: InterviewSession = req.body;
    
    if (!session.id || !session.name) {
      return res.status(400).json({ error: "Session ID and name are required" });
    }

    const sessionPath = join(SESSIONS_DIR, `${session.id}.json`);
    writeFileSync(sessionPath, JSON.stringify(session, null, 2));
    
    res.json({ success: true, message: "Session saved successfully" });
  } catch (error: any) {
    console.error('Error saving session:', error);
    res.status(500).json({ error: "Failed to save session", detail: String(error?.message || error) });
  }
}

// Load interview session
export async function loadSession(req: Request, res: Response) {
  try {
    const { sessionId } = req.params;
    
    if (!sessionId) {
      return res.status(400).json({ error: "Session ID is required" });
    }

    const sessionPath = join(SESSIONS_DIR, `${sessionId}.json`);
    
    if (!existsSync(sessionPath)) {
      return res.status(404).json({ error: "Session not found" });
    }

    const sessionData = readFileSync(sessionPath, 'utf-8');
    const session: InterviewSession = JSON.parse(sessionData);
    
    res.json({ session });
  } catch (error: any) {
    console.error('Error loading session:', error);
    res.status(500).json({ error: "Failed to load session", detail: String(error?.message || error) });
  }
}

// List all sessions for a user
export async function listSessions(req: Request, res: Response) {
  try {
    const { userName } = req.query;
    
    if (!existsSync(SESSIONS_DIR)) {
      return res.json({ sessions: [] });
    }

    const files = readdirSync(SESSIONS_DIR).filter((file: string) => file.endsWith('.json'));
    
    const sessions = files.map((file: string) => {
      try {
        const sessionData = readFileSync(join(SESSIONS_DIR, file), 'utf-8');
        const session: InterviewSession = JSON.parse(sessionData);
        
        // Filter by user name if provided
        if (userName && session.name.toLowerCase() !== userName.toString().toLowerCase()) {
          return null;
        }
        
        // Return summary info only
        return {
          id: session.id,
          name: session.name,
          jobDescription: session.jobDescription.substring(0, 100) + '...',
          status: session.status,
          startTime: session.startTime,
          endTime: session.endTime,
          qaIndex: session.qaIndex,
          maxQuestions: session.maxQuestions,
          eyeContactScore: session.eyeContactScore
        };
      } catch (error) {
        console.error(`Error reading session file ${file}:`, error);
        return null;
      }
    }).filter(Boolean);
    
    res.json({ sessions });
  } catch (error: any) {
    console.error('Error listing sessions:', error);
    res.status(500).json({ error: "Failed to list sessions", detail: String(error?.message || error) });
  }
}

// Delete interview session
export async function deleteSession(req: Request, res: Response) {
  try {
    const { sessionId } = req.params;
    
    if (!sessionId) {
      return res.status(400).json({ error: "Session ID is required" });
    }

    const sessionPath = join(SESSIONS_DIR, `${sessionId}.json`);
    
    if (!existsSync(sessionPath)) {
      return res.status(404).json({ error: "Session not found" });
    }

    unlinkSync(sessionPath);
    
    res.json({ success: true, message: "Session deleted successfully" });
  } catch (error: any) {
    console.error('Error deleting session:', error);
    res.status(500).json({ error: "Failed to delete session", detail: String(error?.message || error) });
  }
}

// Update session status
export async function updateSessionStatus(req: Request, res: Response) {
  try {
    const { sessionId } = req.params;
    const { status, endTime } = req.body;
    
    if (!sessionId) {
      return res.status(400).json({ error: "Session ID is required" });
    }

    if (!['active', 'completed', 'paused'].includes(status)) {
      return res.status(400).json({ error: "Invalid status. Must be 'active', 'completed', or 'paused'" });
    }

    const sessionPath = join(SESSIONS_DIR, `${sessionId}.json`);
    
    if (!existsSync(sessionPath)) {
      return res.status(404).json({ error: "Session not found" });
    }

    const sessionData = readFileSync(sessionPath, 'utf-8');
    const session: InterviewSession = JSON.parse(sessionData);
    
    session.status = status;
    if (endTime) {
      session.endTime = endTime;
    }
    
    writeFileSync(sessionPath, JSON.stringify(session, null, 2));
    
    res.json({ success: true, message: "Session status updated successfully", session });
  } catch (error: any) {
    console.error('Error updating session status:', error);
    res.status(500).json({ error: "Failed to update session status", detail: String(error?.message || error) });
  }
}