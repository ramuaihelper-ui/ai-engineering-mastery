# Question Generation Architecture

## The Short Answer

**NO - You chunk ONCE, use MULTIPLE times:**

```
PDF → CHUNK ONCE → Vector Store
                         ↓
            ┌───────────┼───────────┐
            ↓           ↓           ↓
      Question      Student      Summary
      Generation      Q&A        Generation
```

**Same chunks, different purposes.**

---

## Architecture: Chunk Once, Query Many Ways

### 1. Ingestion Phase (One-Time)

```javascript
// Step 1: Load PDF
const loader = new PDFLoader("ncert-biology-chapter3.pdf");
const docs = await loader.load();

// Step 2: Chunk once, store once
const splitter = new RecursiveCharacterTextSplitter({
  chunkSize: 1000,
  chunkOverlap: 200
});

const chunks = await splitter.splitDocuments(docs);

// Step 3: Store in vector DB
const vectorStore = await Chroma.fromDocuments(
  chunks,
  embeddings,
  { collectionName: "ncert-biology-ch3" }
);

// ✅ DONE - Never chunk this PDF again
```

### 2. Usage Phase (Query Vector Store)

#### A. Student Asks Question

```javascript
// Find relevant chunks
const relevantChunks = await vectorStore.similaritySearch(
  "Explain photosynthesis", 
  3  // Top 3 chunks
);

// Answer question
const answer = await llm.answer(question, relevantChunks);
```

#### B. Generate Chapter Questions (Your Use Case)

```javascript
// Option 1: Sample chunks for question generation
const sampleChunks = await vectorStore.similaritySearch(
  "important concepts", 
  10  // Get 10 diverse chunks
);

const questions = await generateQuestions(sampleChunks);
```

#### C. Generate Questions Per Topic

```javascript
// Option 2: Search for specific topic, then generate
const topicChunks = await vectorStore.similaritySearch(
  "cell structure",
  5
);

const topicQuestions = await generateCellStructureQuestions(topicChunks);
```

---

## Code: Question Generation System

### 1. Simple Question Generator

```javascript
import { ChatOllama } from "@langchain/ollama";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { z } from "zod";

class QuestionGenerator {
  constructor(options = {}) {
    this.llm = new ChatOllama({
      model: options.model || "kimi-k2.5:cloud",
      baseUrl: options.baseUrl || "http://localhost:11434",
      temperature: 0.8  // Higher for creativity
    });
    
    this.parser = new StringOutputParser();
  }

  // Generate questions from chunks
  async generateFromChunks(chunks, options = {}) {
    const numQuestions = options.numQuestions || 5;
    const difficulty = options.difficulty || "medium"; // easy, medium, hard
    const questionType = options.type || "mixed"; // mcq, short, long, mixed
    
    // Combine chunks into context
    const context = chunks.map((c, i) => 
      `[Passage ${i + 1}]\n${c.pageContent}`
    ).join("\n\n");

    const prompt = ChatPromptTemplate.fromTemplate(`
You are an expert NCERT question paper creator for Indian students.

Based on the following passages from an NCERT textbook chapter, generate {numQuestions} questions.

Context from Chapter:
{context}

Requirements:
- Difficulty: {difficulty}
- Question Types: {questionType}
- Language: Simple English (Hinglish style - natural Indian conversational)
- Focus: Concepts, understanding, not rote memorization
- Include: Application-based and analytical questions

Generate questions in this format:

**Question {n}**:
[Question text]

**Answer Key**:
[Detailed answer]

**Explanation**:
[Why this answer is correct, common mistakes]

**Difficulty**: Easy/Medium/Hard
**Bloom's Level**: Remember/Understand/Apply/Analyze/Evaluate/Create

Make questions engaging and test real understanding. Avoid simple factual recall unless foundational.
`);

    const chain = prompt.pipe(this.llm).pipe(this.parser);
    
    const result = await chain.invoke({
      context,
      numQuestions,
      difficulty,
      questionType
    });

    return this.parseQuestions(result);
  }

  parseQuestions(text) {
    // Simple parsing - split by "Question "
    const questions = [];
    const parts = text.split(/\*\*Question \d+\*\*:/);
    
    for (let i = 1; i < parts.length; i++) {
      const section = parts[i].trim();
      questions.push({
        number: i,
        text: section.split("**Answer Key**:")[0].trim(),
        answer: section.match(/\*\*Answer Key\*\*:([^*]+)/)?.[1]?.trim(),
        explanation: section.match(/\*\*Explanation\*\*:([^*]+)/)?.[1]?.trim(),
        difficulty: section.match(/\*\*Difficulty\*\*: ([^\n]+)/)?.[1]?.trim(),
        bloomsLevel: section.match(/\*\*Bloom's Level\*\*: ([^\n]+)/)?.[1]?.trim()
      });
    }

    return questions;
  }
}

export { QuestionGenerator };
```

### 2. Structured Output Version

```javascript
import { StructuredOutputParser } from "@langchain/core/output_parsers";

class StructuredQuestionGenerator {
  constructor() {
    this.llm = new ChatOllama({
      model: "kimi-k2.5:cloud",
      temperature: 0.7
    });

    // Define schema for questions
    this.questionSchema = z.object({
      questions: z.array(z.object({
        question: z.string().describe("The actual question text"),
        type: z.enum(["mcq", "short", "long", "true_false", "fill_blank"]).describe("Question type"),
        options: z.array(z.string()).optional().describe("For MCQ: 4 options"),
        correctAnswer: z.string().describe("The correct answer"),
        explanation: z.string().describe("Why this is the answer"),
        difficulty: z.enum(["easy", "medium", "hard"]).describe("Difficulty level"),
        bloomsLevel: z.enum(["remember", "understand", "apply", "analyze", "evaluate", "create"]).describe("Bloom's taxonomy level"),
        relatedConcept: z.string().describe("Main concept tested"),
        hint: z.string().optional().describe("Hint for stuck students (don't give away answer)")
      }))
    });

    this.parser = StructuredOutputParser.fromZodSchema(this.questionSchema);
  }

  async generate(chunks, options = {}) {
    const context = chunks.map(c => c.pageContent).join("\n\n");
    
    const prompt = ChatPromptTemplate.fromTemplate(`
Generate educational questions based on the following NCERT textbook content.

Content:
{context}

Requirements:
- Generate {numQuestions} questions
- Difficulty: {difficulty}
- Mix of question types
- Use Bloom's taxonomy
- Natural, conversational tone for Indian students

{format_instructions}

Generate thoughtful questions that test understanding, not memorization.
`);

    const chain = prompt.pipe(this.llm).pipe(this.parser);

    return await chain.invoke({
      context: context.substring(0, 8000),  // Limit context
      numQuestions: options.numQuestions || 5,
      difficulty: options.difficulty || "mixed",
      format_instructions: this.parser.getFormatInstructions()
    });
  }
}

export { StructuredQuestionGenerator };
```

### 3. Full Integration with NCERT App

```javascript
import { LocalPDFRAG } from "./local-pdf-rag.js";
import { StructuredQuestionGenerator } from "./question-generator.js";

class NCERTChapterQuiz {
  constructor() {
    this.rag = new LocalPDFRAG();
    this.questionGen = new StructuredQuestionGenerator();
  }

  async loadChapter(pdfPath) {
    // 1. Load and chunk ONCE
    const docs = await this.rag.loadPDF(pdfPath);
    await this.rag.processDocuments(docs);
    console.log(`✅ Chapter loaded: ${pdfPath}`);
    
    return docs.length;
  }

  async generateEndOfChapterQuestions(options = {}) {
    // 2. Get representative chunks from entire chapter
    // Use "important concepts" to get diverse coverage
    const diverseChunks = await this.rag.vectorStore.similaritySearch(
      "key concepts important topics",
      15  // Sample from chapter
    );

    // 3. Generate questions
    const questions = await this.questionGen.generate(diverseChunks, {
      numQuestions: options.count || 10,
      difficulty: options.difficulty || "mixed"
    });

    return questions;
  }

  async generateTopicQuestions(topic, options = {}) {
    // 4. Or generate focused questions on a specific topic
    const topicChunks = await this.rag.vectorStore.similaritySearch(topic, 5);
    
    const questions = await this.questionGen.generate(topicChunks, {
      numQuestions: options.count || 5,
      difficulty: options.difficulty || "medium"
    });

    return {
      topic,
      questions: questions.questions,
      sourceChunks: topicChunks.length
    };
  }

  async generateHinglishQuestions(options = {}) {
    // 5. Generate questions in Hinglish
    const chunks = await this.rag.vectorStore.similaritySearch("concepts", 10);
    
    // Generate in English first
    const englishQuestions = await this.questionGen.generate(chunks, options);
    
    // Translate to Hinglish
    const hinglishQuestions = [];
    for (const q of englishQuestions.questions) {
      const hinglish = await this.translateToHinglish(q);
      hinglishQuestions.push(hinglish);
    }

    return hinglishQuestions;
  }

  async translateToHinglish(question) {
    const prompt = `Translate this educational question into conversational Hinglish.
Use Roman Hindi script. Make it natural for Indian students.

Original Question: ${question.question}
Original Answer: ${question.correctAnswer}

Respond in JSON:
{
  "hinglish_question": "the question in hinglish",
  "hinglish_answer": "the answer in hinglish",
  "hint": "hint in hinglish"
}`;

    const response = await this.rag.llm.invoke(prompt);
    return JSON.parse(response.content);
  }
}

// USAGE EXAMPLE
async function main() {
  const quiz = new NCERTChapterQuiz();
  
  // Step 1: Load chapter (chunk once)
  await quiz.loadChapter("./ncert-biology-chapter3.pdf");
  
  // Step 2: Generate end-of-chapter questions
  const chapterQuestions = await quiz.generateEndOfChapterQuestions({
    count: 15,
    difficulty: "mixed"  // easy, medium, hard, mixed
  });
  
  console.log("📚 End of Chapter Questions:");
  chapterQuestions.questions.forEach((q, i) => {
    console.log(`\nQ${i + 1}: ${q.question}`);
    console.log(`Type: ${q.type}, Difficulty: ${q.difficulty}`);
  });

  // Step 3: Topic-specific questions
  const cellQuestions = await quiz.generateTopicQuestions("cell structure", {
    count: 5,
    difficulty: "medium"
  });
  
  console.log(`\n🔬 Cell Structure Questions (${cellQuestions.sourceChunks} chunks used)`);
}
```

---

## Why This Works

### Chunking Strategy

```
PDF Chapter (40 pages)
    ↓
[Chunk 1] Pages 1-2: Introduction
[Chunk 2] Pages 2-3: What is Photosynthesis
[Chunk 3] Pages 3-4: Chloroplast Structure
[Chunk 4] Pages 4-5: Light Reaction
...
[Chunk 20] Pages 39-40: Summary
    ↓
Vector Store (768-dimension embeddings)
```

### Question Generation Flow

```
User: "Generate end-of-chapter questions"
    ↓
App: vectorStore.similaritySearch("concepts", 15)
    ↓
Returns: 15 diverse chunks from chapter
    ↓
LLM: Generate questions based on these chunks
    ↓
Output: 10-15 questions covering chapter
```

### Student Q&A Flow (Same Chunks!)

```
Student: "What is photosynthesis?"
    ↓
App: vectorStore.similaritySearch("photosynthesis", 3)
    ↓
Returns: Chunks 2, 3, 8 (about photosynthesis)
    ↓
LLM: Answer based on these chunks
    ↓
Output: Explained answer
```

---

## Optimization Tips

### 1. Question Distribution

```javascript
async function generateBalancedQuestions(quiz, chapterId) {
  const topics = [
    "introduction",
    "key concepts", 
    "examples",
    "applications",
    "diagrams"
  ];
  
  const allQuestions = {
    easy: [],
    medium: [],
    hard: []
  };

  // Generate questions from different topic areas
  for (const topic of topics) {
    const chunks = await quiz.rag.vectorStore.similaritySearch(topic, 3);
    const questions = await quiz.questionGen.generate(chunks, {
      numQuestions: 3,
      difficulty: "mixed"
    });

    questions.questions.forEach(q => {
      allQuestions[q.difficulty].push(q);
    });
  }

  // Mix them: 4 easy, 6 medium, 3 hard = 13 questions
  return [
    ...allQuestions.easy.slice(0, 4),
    ...allQuestions.medium.slice(0, 6),
    ...allQuestions.hard.slice(0, 3)
  ];
}
```

### 2. Caching Questions

```javascript
// Don't regenerate every time - store and reuse
class CachedQuestionBank {
  constructor() {
    this.questions = new Map(); // chapterId -> questions
  }

  async getQuestions(chapterId, generator) {
    if (this.questions.has(chapterId)) {
      console.log("📦 Using cached questions");
      return this.questions.get(chapterId);
    }

    const questions = await generator();
    this.questions.set(chapterId, questions);
    return questions;
  }
}
```

### 3. Adaptive Difficulty

```javascript
// Generate questions based on student's level
async function generateAdaptiveQuestions(studentLevel, quiz) {
  const difficultyMap = {
    beginner: { easy: 7, medium: 3, hard: 0 },
    intermediate: { easy: 3, medium: 6, hard: 1 },
    advanced: { easy: 1, medium: 4, hard: 5 }
  };

  const dist = difficultyMap[studentLevel];
  const questions = [];

  for (const [level, count] of Object.entries(dist)) {
    const levelQs = await quiz.generateEndOfChapterQuestions({
      count,
      difficulty: level
    });
    questions.push(...levelQs.questions);
  }

  return this.shuffle(questions);
}
```

---

## Summary

| Task | Chunk Once? | How Many Times? |
|------|-------------|-----------------|
| Load PDF | ✅ YES | 1 time |
| Split into chunks | ✅ YES | 1 time |
| Store in Vector DB | ✅ YES | 1 time |
| Student asks question | ❌ NO | Query Vector DB |
| Generate questions | ❌ NO | Query Vector DB (+ LLM) |
| Create summary | ❌ NO | Query Vector DB (+ LLM) |
| Student chat | ❌ NO | Query Vector DB repeatedly |

**You chunk ONCE, query MANY times.**

The vector store is your knowledge base. Different queries for:
- Answering student questions (semantic search)
- Generating questions (sample diverse chunks)
- Creating summaries (retrieve all chunks, condense)
- Practice tests (filter by difficulty/topic)

---

**Questions for Session 2:**
1. How to handle image-based questions?
2. Should we generate questions in real-time or pre-generate?
3. How to ensure questions map to NCERT curriculum marks distribution?

See you Saturday! 🦋