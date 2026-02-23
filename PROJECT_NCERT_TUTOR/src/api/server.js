// API Server for NCERT Tutor
// Express.js REST API for production deployment

import express from "express";
import cors from "cors";
import NCERTPipeline from "../orchestrator/Pipeline.js";
import logger from "../utils/logger.js";

const app = express();
app.use(cors());
app.use(express.json());

// Initialize pipeline
const pipeline = new NCERTPipeline();

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    status: "healthy",
    ...pipeline.getStatus(),
    timestamp: new Date().toISOString()
  });
});

// Ingest PDF
app.post("/api/ingest", async (req, res) => {
  try {
    const { pdfPath, subject, chapter } = req.body;

    if (!pdfPath || !subject || !chapter) {
      return res.status(400).json({
        error: "Missing required: pdfPath, subject, chapter"
      });
    }

    logger.info(`API: Ingest request for ${subject} ${chapter}`);
    
    const result = await pipeline.processPDF(pdfPath, subject, chapter);
    res.json({ success: true, data: result });

  } catch (error) {
    logger.error(`API: Ingest failed - ${error.message}`);
    res.status(500).json({ error: error.message });
  }
});

// QA endpoint
app.post("/api/ask", async (req, res) => {
  try {
    const { question } = req.body;

    if (!question) {
      return res.status(400).json({ error: "Missing required: question" });
    }

    logger.info(`API: Question - ${question.substring(0, 50)}...`);
    
    const result = await pipeline.ask(question, req.body);
    res.json(result);

  } catch (error) {
    logger.error(`API: Ask failed - ${error.message}`);
    res.status(500).json({ error: error.message });
  }
});

// Start tutoring session
app.post("/api/tutor/start", async (req, res) => {
  try {
    const { question, studentId } = req.body;

    const result = await pipeline.startTutoring(question, { studentId });
    res.json(result);

  } catch (error) {
    logger.error(`API: Tutor start failed - ${error.message}`);
    res.status(500).json({ error: error.message });
  }
});

// Submit attempt
app.post("/api/tutor/attempt", async (req, res) => {
  try {
    const { sessionId, answer } = req.body;

    const result = await pipeline.tutor.processAttempt(sessionId, answer);
    res.json(result);

  } catch (error) {
    logger.error(`API: Tutor attempt failed - ${error.message}`);
    res.status(500).json({ error: error.message });
  }
});

// Get session stats
app.get("/api/tutor/session/:sessionId", (req, res) => {
  const stats = pipeline.tutor.getSessionStats(req.params.sessionId);
  if (stats) {
    res.json(stats);
  } else {
    res.status(404).json({ error: "Session not found" });
  }
});

// Export for use
export default app;

// Start server if run directly
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  logger.info(`NCERT Tutor API running on port ${PORT}`);
});
