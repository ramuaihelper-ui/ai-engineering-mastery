// Production-grade Socratic Tutoring Engine
// Purpose: Guide students with graduated hints, not direct answers

import { ChatOllama } from "@langchain/ollama";
import logger from "../utils/logger.js";

/**
 * SocraticTutor - Implements Socratic questioning with graduated hints
 * 
 * Core Philosophy:
 * 1. Never give the answer directly
 * 2. Guide through questions and hints
 * 3. Let student arrive at understanding
 * 4. Adapt hint level based on struggle
 */
class SocraticTutor {
  constructor(options = {}) {
    this.llm = new ChatOllama({
      model: options.model || "kimi-k2.5:cloud",
      baseUrl: options.baseUrl || "http://localhost:11434",
      temperature: 0.7,
      ...options.llmOptions
    });

    // Session state
    this.sessions = new Map(); // sessionId -> session data
    
    // Hint templates
    this.hintTemplates = {
      numerical: {
        l1: ["What quantities are given?", "What are we trying to find?", "What physics principle applies here?"],
        l2: ["Think about the relationship between...", "Which formula connects these variables?", "Draw a diagram first."],
        l3: ["Use F=ma", "Apply conservation of energy", "Use kinematic equation: v = u + at"]
      },
      conceptual: {
        l1: ["Think about the definition of...", "What happens when...?", "Why might this occur?"],
        l2: ["Consider the analogy of...", "Compare this to...", "What would happen if we changed...?"],
        l3: ["Remember that X happens because of Y", "The key principle here is Z"]
      },
      derivation: {
        l1: ["What do we know for certain?", "What can we assume?", "What are the constraints?"],
        l2: ["Start with basic definitions", "Apply the conservation law", "Use the chain rule"],
        l3: ["Step 1: Write the equation...", "Step 2: Substitute..."]
      }
    };
  }

  /**
   * Start new tutoring session
   */
  startSession(studentId, questionData, contextChunks) {
    const session = {
      id: `${studentId}-${Date.now()}`,
      studentId,
      question: questionData,
      context: contextChunks,
      attempts: [],
      currentHintLevel: 0,
      startTime: Date.now(),
      conceptsCovered: [],
      strugglePoints: []
    };
    
    this.sessions.set(session.id, session);
    logger.info(`Started tutoring session: ${session.id}`);
    
    return session.id;
  }

  /**
   * Process student attempt
   */
  async processAttempt(sessionId, studentAnswer) {
    const session = this.sessions.get(sessionId);
    if (!session) throw new Error("Session not found");

    // Analyze answer
    const analysis = await this.analyzeAnswer(
      session.question,
      studentAnswer,
      session.context
    );

    // Record attempt
    session.attempts.push({
      answer: studentAnswer,
      analysis,
      timestamp: Date.now()
    });

    // Determine response
    let response;
    
    if (analysis.isCorrect) {
      response = await this.generateSuccessResponse(session, analysis);
    } else if (analysis.isPartial) {
      response = await this.generatePartialResponse(session, analysis);
    } else {
      // Wrong - provide hint
      session.currentHintLevel = Math.min(session.currentHintLevel + 1, 3);
      response = await this.generateHint(session, analysis);
    }

    return {
      ...response,
      attemptNumber: session.attempts.length,
      hintLevel: session.currentHintLevel,
      sessionActive: !analysis.isCorrect || session.attempts.length < 5
    };
  }

  /**
   * Analyze student answer
   */
  async analyzeAnswer(question, answer, context) {
    const prompt = `
You are evaluating a physics student's answer.

QUESTION: ${question.question || question}
EXPECTED ANSWER: ${question.answer || question.correctAnswer || "N/A"}
CONTEXT FROM BOOK: ${context.map(c => c.pageContent).join("\n").slice(0, 2000)}

STUDENT'S ANSWER: ${answer}

Analyze this answer and respond with ONLY a JSON object:
{
  "isCorrect": true/false,
  "confidence": 0.0-1.0,
  "isPartial": true/false,
  "correctConcepts": ["concepts they got right"],
  "misconceptions": ["concepts they got wrong"],
  "missingSteps": ["steps they skipped"],
  "explanationQuality": "poor|fair|good|excellent",
  "struggleArea": "what they're struggling with",
  "suggestedApproach": "how to guide them"
}

Be strict but encouraging. Partial credit for partial understanding.`;

    try {
      const response = await this.llm.invoke(prompt);
      const jsonMatch = response.content.match(/\{[\s\S]*\}/);
      return JSON.parse(jsonMatch[0]);
    } catch (e) {
      logger.error("Failed to analyze answer");
      return {
        isCorrect: false,
        confidence: 0,
        isPartial: false,
        struggleArea: "unable to analyze"
      };
    }
  }

  /**
   * Generate graduated hint
   */
  async generateHint(session, analysis) {
    const level = session.currentHintLevel;
    const questionType = this.detectQuestionType(session.question);
    
    // Build prompt
    const prompt = `
Student is working on this physics problem:

PROBLEM: ${session.question.question || JSON.stringify(session.question)}

STRUGGLE AREA: ${analysis.struggleArea}

HINT LEVEL: ${level}/3
Hint Level Guide:
- Level 1: Vague, Socratic question that guides thinking
- Level 2: More specific, points to approach/method
- Level 3: Nearly gives the answer, specific formula/step

Previous attempts: ${session.attempts.length}

Generate a LEVEL ${level} hint that:
1. Does NOT give the answer
2. Guides them toward correct thinking
3. Is encouraging but specific to their struggle

Respond with JSON:
{
  "type": "hint",
  "level": ${level},
  "hint": "your hint here",
  "followUp": "Socratic question to ask next",
  "encouragement": "motivational message"
}`;

    try {
      const response = await this.llm.invoke(prompt);
      const jsonMatch = response.content.match(/\{[\s\S]*\}/);
      return JSON.parse(jsonMatch[0]);
    } catch (e) {
      // Fallback to template hint
      return this.getTemplateHint(questionType, level, analysis);
    }
  }

  /**
   * Generate success response
   */
  async generateSuccessResponse(session, analysis) {
    const prompt = `
Student just got this physics question correct!

Question: ${session.question.question || JSON.stringify(session.question)}
Student's approach: ${JSON.stringify(analysis.correctConcepts)}

Generate:
1. Congratulations message
2. Brief explanation of why their answer is correct
3. Connect to broader concept
4. Suggest related topic to explore next

JSON format:
{
  "type": "success",
  "message": "...",
  "explanation": "...",
  "broaderConcept": "...",
  "nextTopic": "..."
}`;

    try {
      const response = await this.llm.invoke(prompt);
      const jsonMatch = response.content.match(/\{[\s\S]*\}/);
      return JSON.parse(jsonMatch[0]);
    } catch (e) {
      return {
        type: "success",
        message: "Correct! Well done!",
        explanation: "You understood the concept well.",
        nextTopic: "Try another problem"
      };
    }
  }

  /**
   * Generate response for partial answer
   */
  async generatePartialResponse(session, analysis) {
    return {
      type: "partial",
      message: "You're on the right track!",
      correctParts: analysis.correctConcepts,
      needsWork: analysis.missingSteps,
      hintLevel: session.currentHintLevel + 1,
      suggestion: analysis.suggestedApproach
    };
  }

  /**
   * Detect question type
   */
  detectQuestionType(question) {
    const text = JSON.stringify(question).toLowerCase();
    
    if (text.includes("calculate") || text.includes("find") || /\d/.test(text)) {
      return "numerical";
    }
    if (text.includes("derive") || text.includes("prove") || text.includes("show that")) {
      return "derivation";
    }
    return "conceptual";
  }

  /**
   * Fallback template hints
   */
  getTemplateHint(type, level, analysis) {
    const templates = this.hintTemplates[type] || this.hintTemplates.conceptual;
    const levelHints = templates[`l${level}`] || templates.l1;
    
    return {
      type: "hint",
      level: level,
      hint: this.getRandomElement(levelHints) + ` (Hint ${level}/3)`,
      followUp: "What do you think about this?",
      encouragement: "Keep trying, you're getting closer!"
    };
  }

  getRandomElement(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  /**
   * Get session statistics
   */
  getSessionStats(sessionId) {
    const session = this.sessions.get(sessionId);
    if (!session) return null;

    return {
      attempts: session.attempts.length,
      hintLevelReached: session.currentHintLevel,
      duration: Date.now() - session.startTime,
      success: session.attempts.some(a => a.analysis.isCorrect),
      struggleAreas: [...new Set(session.attempts.map(a => a.analysis.struggleArea).filter(Boolean))]
    };
  }

  /**
   * End session
   */
  endSession(sessionId) {
    const session = this.sessions.get(sessionId);
    if (session) {
      const stats = this.getSessionStats(sessionId);
      this.sessions.delete(sessionId);
      logger.info(`Ended session ${sessionId}`);
      return stats;
    }
    return null;
  }
}

export default SocraticTutor;
