# NCERT AI Tutor - Implementation Guide

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    NCERT AI Tutor                            │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐  │
│  │   PDF        │───▶│   Concept    │───▶│   Vector     │  │
│  │   Processor  │    │   Chunker    │    │   Store      │  │
│  └──────────────┘    └──────────────┘    └──────────────┘  │
│         │                   │                  │            │
│         ▼                   ▼                  ▼            │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐  │
│  │  Questions   │    │   Review     │    │  Socratic    │  │
│  │  Generator   │    │   Material   │    │  Tutor       │  │
│  └──────────────┘    └──────────────┘    └──────────────┘  │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

## Components

### 1. DocumentProcessor
- Loads PDF and extracts text
- Preserves page metadata
- Reports processing metrics

### 2. ConceptChunker
- Splits text intelligently
- Tags chunks by type (definition, example, exercise)
- Extracts key concepts
- Calculates difficulty

### 3. QuestionGenerator
- Generates MCQ, numerical, short, long questions
- Applies Bloom's taxonomy
- Includes graduated hints
- Balances difficulty distribution

### 4. SocraticTutor
- Manages tutoring sessions
- Analyzes student attempts
- Provides graduated hints (L1, L2, L3)
- Tracks progress and struggle areas
- Never gives direct answers

### 5. NCERTPipeline (Orchestrator)
- Coordinates all components
- Manages vector store
- Routes questions
- Handles context switching

## Usage

### Process a Chapter

```javascript
import NCERTPipeline from "./src/orchestrator/Pipeline.js";

const pipeline = new NCERTPipeline();

// Process PDF
const result = await pipeline.processPDF(
  "./ncert/physics-ch8.pdf",
  "Physics",
  "Chapter-8"
);

console.log(`Processed ${result.processing.pages} pages`);
console.log(`Created ${result.processing.chunks} chunks`);
console.log(`Generated ${result.questions.length} questions`);
```

### Ask Questions

```javascript
// Simple QA
const response = await pipeline.ask("What is Newton's second law?", {
  topK: 3
});

console.log(response.context); // Retrieved chunks
console.log(response.sources); // Source pages
```

### Socratic Tutoring

```javascript
// Start session
const { sessionId } = await pipeline.startTutoring({
  question: "Calculate the force...",
  type: "numerical"
});

// Student attempts
const result = await pipeline.tutor.processAttempt(
  sessionId, 
  "student answer here"
);

// Get hint
console.log(result.hint);        // Graduated hint
console.log(result.followUp);    // Socratic question

// Check stats
const stats = pipeline.tutor.getSessionStats(sessionId);
console.log(stats.attempts);       // Number of tries
console.log(stats.struggleAreas);  // What they struggled with
```

## API Endpoints

```
POST /api/ingest          - Process PDF
POST /api/ask            - Simple QA
POST /api/tutor/start    - Start tutoring
POST /api/tutor/attempt  - Submit answer
GET  /api/tutor/session  - Get session stats
```

## Configuration

```javascript
const pipeline = new NCERTPipeline({
  chromaUrl: "http://localhost:8000",
  ollamaUrl: "http://localhost:11434",
  embeddingModel: "nomic-embed-text:latest",
  llmModel: "kimi-k2.5:cloud",
  chunkSize: 1500
});
```

## File Structure

```
PROJECT_NCERT_TUTOR/
├── src/
│   ├── api/
│   │   └── server.js           # REST API
│   ├── pipeline/
│   │   ├── DocumentProcessor.js
│   │   └── ConceptChunker.js
│   ├── tutoring/
│   │   ├── QuestionGenerator.js
│   │   └── SocraticTutor.js
│   ├── orchestrator/
│   │   └── Pipeline.js
│   └── utils/
│       └── logger.js
├── tests/
│   └── test-pipeline.js
└── docs/
    └── IMPLEMENTATION_GUIDE.md
```

## Next Steps

1. Install dependencies
2. Start Chroma server
3. Pull Ollama models
4. Run test-pipeline.js
5. Start API server
6. Connect React Native app

## Production Checklist

- [ ] Add authentication
- [ ] Add rate limiting
- [ ] Add caching layer
- [ ] Add error recovery
- [ ] Add monitoring
- [ ] Add logging
- [ ] Test with all 10 PDFs
- [ ] Load testing
- [ ] Security audit