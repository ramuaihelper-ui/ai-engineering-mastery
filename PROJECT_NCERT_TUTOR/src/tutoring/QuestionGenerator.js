// Production-grade Question Generator
// Purpose: Generate physics questions with Bloom's taxonomy levels

import { ChatOllama } from "@langchain/ollama";
import logger from "../utils/logger.js";

class QuestionGenerator {
  constructor(options = {}) {
    this.llm = new ChatOllama({
      model: options.model || "kimi-k2.5:cloud",
      baseUrl: options.baseUrl || "http://localhost:11434",
      temperature: options.llmOptions?.temperature ?? 0.7,
      // Better generation parameters
      top_p: 0.95,
      repeat_penalty: 1.1,
      ...options.llmOptions
    });
    
    this.defaultConfig = {
      numQuestions: 5,
      difficulty: "mixed", // easy, medium, hard, mixed
      types: ["mcq", "numerical", "short", "long"], // question types
      bloomsLevels: ["understand", "apply", "analyze"],
      includeHints: true,
      includeSolutions: true,
      language: "english" // english, hinglish
    };
  }

  /**
   * Generate questions from document chunks - PARALLEL BATCH MODE
   */
  async generateFromChunks(chunks, options = {}) {
    const config = { ...this.defaultConfig, ...options };
    logger.info(`Generating ${config.numQuestions} questions in PARALLEL BATCH...`);

    // Group chunks by concept for diverse questions
    const groupedByConcept = this.groupByConcept(chunks);
    
    const questions = [];
    const generatedConcepts = [];

    // Build all question requests first (don't call LLM yet)
    const questionRequests = [];
    
    for (const conceptType of config.types) {
      const count = Math.ceil(config.numQuestions / config.types.length);
      
      for (let i = 0; i < count && questionRequests.length < config.numQuestions; i++) {
        // Select relevant chunks
        const relevantChunks = this.selectRelevantChunks(
          groupedByConcept, 
          generatedConcepts,
          conceptType
        );
        
        if (relevantChunks.length === 0) break;

        // Queue the question generation
        questionRequests.push({
          chunks: relevantChunks,
          type: conceptType,
          config,
          index: questionRequests.length + 1
        });
      }
    }

    // FIRE ALL LLM CALLS IN PARALLEL
    logger.info(`Firing ${questionRequests.length} LLM calls in parallel...`);
    const startTime = Date.now();
    
    const questionPromises = questionRequests.map(req => 
      this.generateQuestion(req.chunks, req.type, req.config)
        .then(q => {
          logger.info(`Generated question ${req.index}/${questionRequests.length} [${req.type.toUpperCase()}]`);
          return q;
        })
        .catch(err => {
          logger.error(`Failed question ${req.index}: ${err.message}`);
          return null;
        })
    );

    // Wait for ALL to complete
    const results = await Promise.all(questionPromises);
    const elapsed = Date.now() - startTime;
    
    // Filter out failures and add to questions
    for (let i = 0; i < results.length; i++) {
      const question = results[i];
      if (question) {
        questions.push(question);
        // Track concepts from the request that generated this
        const req = questionRequests[i];
        if (req && req.chunks[0]) {
          generatedConcepts.push(...(req.chunks[0].metadata.concepts || []));
        }
      }
    }

    logger.success(`Generated ${questions.length} questions in ${elapsed}ms (parallel batch)`);
    return {
      questions,
      summary: {
        total: questions.length,
        byType: this.countByType(questions),
        byDifficulty: this.countByDifficulty(questions),
        byBlooms: this.countByBlooms(questions)
      }
    };
  }

  /**
   * Generate single question
   */
  async generateQuestion(chunks, type, config) {
    const context = chunks.map(c => c.pageContent).join("\n\n").slice(0, 4000);
    
    const prompts = {
      mcq: this.getMCQPrompt(context, config),
      numerical: this.getNumericalPrompt(context, config),
      short: this.getShortAnswerPrompt(context, config),
      long: this.getLongAnswerPrompt(context, config)
    };

    const prompt = prompts[type] || prompts.mcq;
    
    try {
      const response = await this.llm.invoke(prompt);
      return this.parseQuestion(response.content, type, config);
    } catch (error) {
      logger.error(`Failed to generate ${type} question: ${error.message}`);
      return null;
    }
  }

  getMCQPrompt(context, config) {
    return `
You are an expert physics teacher creating high-quality exam questions for Class 11 NCERT students.

Content: ${context}

Create ONE sophisticated multiple choice question that:
- Tests DEEP conceptual understanding, not just recall
- Requires application of physics principles
- Has 4 options with subtle distractors based on common misconceptions
- Is challenging but fair for Class 11 level
- Uses real-world context where possible

Difficulty: ${this.getRandomElement(["easy", "medium", "hard"])}

IMPORTANT - Create JSON in this EXACT format:
{
  "question": "Clear, contextualized question text?",
  "options": ["Option A - distractor based on common error", "Option B - subtle distractor", "Option C - correct answer", "Option D - plausible distractor"],
  "correctAnswer": 2,
  "explanation": "Detailed explanation of why correct answer is right and why others are wrong, referencing specific physics principles",
  "difficulty": "medium",
  "bloomsLevel": "analyze",
  "conceptTested": "Specific concept name",
  "commonMisconceptions": ["misconception option A addresses", "misconception option B addresses"],
  "hintLevel1": "Vague hint pointing to the principle",
  "hintLevel2": "More specific - identifies the approach",
  "hintLevel3": "Nearly gives it away - mentions the specific formula or step"
}

Make this an EXAM-QUALITY question that NCERT students would see in JEE/NEET prep. Be sophisticated. Avoid generic questions.`;
  }

  getNumericalPrompt(context, config) {
    return `
Content: ${context}

Create ONE numerical problem with:
- Real-world context
- Given values clearly stated
- Unknown to find
- Step-by-step solution
- Final answer with units

Format as JSON:
{
  "question": "Problem statement...",
  "given": ["value 1", "value 2"],
  "toFind": "what to calculate",
  "solution": "step by step...",
  "answer": "final value with units",
  "difficulty": "medium|hard",
  "formulasUsed": ["formula 1", "formula 2"]
${config.includeHints ? ',"hintLevel1": "...", "hintLevel2": "...", "hintLevel3": "formula almost full answer"' : ''}
}`;
  }

  getShortAnswerPrompt(context, config) {
    return `
Content: ${context}

Create ONE short answer question (2-3 lines expected):
- Tests understanding, not memorization
- Can be answered in 50-100 words
- Focus on "why" or "how"

JSON format:
{
  "question": "...",
  "expectedAnswer": "key points...",
  "keyConcepts": ["..."],
  "bloomsLevel": "understand|apply",
${config.includeHints ? '"hint": "guiding question..."' : ''}
}`;
  }

  getLongAnswerPrompt(context, config) {
    return `
Content: ${context}

Create ONE long answer question:
- Requires explanation, diagrams, examples
- Expected 200-300 words
- Tests deep understanding

JSON format:
{
  "question": "...",
  "expectedStructure": ["point 1", "point 2", "point 3"],
  "modelAnswer": "detailed answer...",
  "diagrams": ["diagram description if needed"],
  "bloomsLevel": "analyze|evaluate"
}`;
  }

  // Helper methods
  groupByConcept(chunks) {
    return chunks.reduce((acc, chunk) => {
      const concept = chunk.metadata.concepts?.[0] || "general";
      acc[concept] = acc[concept] || [];
      acc[concept].push(chunk);
      return acc;
    }, {});
  }

  selectRelevantChunks(grouped, excludeConcepts, type) {
    // Filter out already used concepts
    const available = Object.keys(grouped).filter(c => !excludeConcepts.includes(c));
    
    if (available.length === 0) {
      // Reuse if no new concepts
      return Object.values(grouped).flat().slice(0, 2);
    }

    const selected = this.getRandomElement(available);
    return grouped[selected] || [];
  }

  parseQuestion(content, type, config) {
    try {
      // Extract JSON from response
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      return null;
    } catch (e) {
      logger.error("Failed to parse question JSON");
      return null;
    }
  }

  getRandomElement(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  countByType(questions) {
    return questions.reduce((acc, q) => {
      acc[q.type || "unknown"] = (acc[q.type || "unknown"] || 0) + 1;
      return acc;
    }, {});
  }

  countByDifficulty(questions) {
    return questions.reduce((acc, q) => {
      acc[q.difficulty || "unknown"] = (acc[q.difficulty || "unknown"] || 0) + 1;
      return acc;
    }, {});
  }

  countByBlooms(questions) {
    return questions.reduce((acc, q) => {
      acc[q.bloomsLevel || "unknown"] = (acc[q.bloomsLevel || "unknown"] || 0) + 1;
      return acc;
    }, {});
  }
}

export default QuestionGenerator;
